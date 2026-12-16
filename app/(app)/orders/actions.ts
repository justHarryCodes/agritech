"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser, getUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { transition, type OrderAction } from "@/lib/orders";
import { startCheckout, verifyPayment, isMockPayments } from "@/lib/payments";
import { notify } from "@/lib/notify";
import { markFunded } from "@/lib/escrow";
import type { FormState } from "@/components/app/forms";

const USER_ACTIONS: OrderAction[] = ["accept", "decline", "cancel", "dispatch", "confirm", "dispute", "release", "refund"];

export async function orderAction(orderId: string, _prev: FormState, fd: FormData): Promise<FormState> {
  const user = await getUser();
  if (!user) redirect("/login");
  const action = String(fd.get("action")) as OrderAction;
  if (!USER_ACTIONS.includes(action)) return { error: "Unknown action." };
  const note = String(fd.get("note") ?? "").trim() || undefined;
  if (action === "dispute" && (!note || note.length < 10)) return { error: "Describe the problem in a sentence or two." };
  try {
    await transition(orderId, action, { id: user.id, isAdmin: user.isAdmin }, note);
  } catch (e) {
    return { error: (e as Error).message };
  }
  revalidatePath(`/orders/${orderId}`);
  revalidatePath(`/admin/orders/${orderId}`);
  return { ok: "Done." };
}

export async function payIntoEscrow(orderId: string) {
  const user = await requireUser();
  const order = await db.order.findUnique({ where: { id: orderId } });
  if (!order || order.buyerId !== user.id || order.status !== "ACCEPTED") redirect(`/orders/${orderId}`);
  const { url, reference } = await startCheckout({ id: order.id, ref: order.ref, total: order.total, buyerPhone: user.phone });
  await db.order.update({ where: { id: order.id }, data: { paymentRef: reference } });
  redirect(url);
}

/** Mock checkout only: simulates the provider confirming payment. */
export async function completeMockPayment(orderId: string, fd: FormData) {
  if (!isMockPayments()) redirect(`/orders/${orderId}`);
  const user = await requireUser();
  const order = await db.order.findUnique({ where: { id: orderId } });
  if (!order || order.buyerId !== user.id) redirect("/orders");
  if (order.status === "ACCEPTED" && order.paymentRef === String(fd.get("reference"))) {
    await markFunded(order.id, order.paymentRef!, order.total);
  }
  redirect(`/orders/${orderId}`);
}

export async function leaveReview(orderId: string, _prev: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser();
  const order = await db.order.findUnique({ where: { id: orderId } });
  if (!order || order.status !== "COMPLETED" || (order.buyerId !== user.id && order.sellerId !== user.id)) return { error: "You can review only completed trades you took part in." };
  const rating = Number(fd.get("rating"));
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) return { error: "Choose 1 to 5 stars." };
  const comment = String(fd.get("comment") ?? "").trim().slice(0, 1000) || null;
  const subjectId = order.buyerId === user.id ? order.sellerId : order.buyerId;
  try {
    await db.review.create({ data: { orderId, authorId: user.id, subjectId, rating, comment } });
  } catch {
    return { error: "You've already reviewed this trade." };
  }
  await notify(subjectId, { title: "New review", body: `${"★".repeat(rating)} for order ${order.ref}`, href: `/orders/${orderId}` });
  revalidatePath(`/orders/${orderId}`);
  return { ok: "Thanks for the review." };
}
