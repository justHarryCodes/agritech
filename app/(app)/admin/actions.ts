"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { notify } from "@/lib/notify";
import { transition } from "@/lib/orders";
import type { FormState } from "@/components/app/forms";

export async function reviewSeller(userId: string, _prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const decision = String(fd.get("decision"));
  const note = String(fd.get("note") ?? "").trim() || null;
  if (decision !== "APPROVED" && decision !== "REJECTED") return { error: "Choose approve or reject." };
  if (decision === "REJECTED" && !note) return { error: "Tell the seller what to fix." };
  const profile = await db.sellerProfile.findUnique({ where: { userId } });
  if (!profile) return { error: "No verification submitted." };

  await db.sellerProfile.update({ where: { userId }, data: { status: decision, reviewNote: note, reviewedAt: new Date() } });
  if (decision === "REJECTED") {
    await db.listing.updateMany({ where: { sellerId: userId, status: "ACTIVE" }, data: { status: "PAUSED" } });
  }
  await notify(userId, decision === "APPROVED"
    ? { title: "You're verified", body: "Your seller account is approved. You can now list palm oil and palm fruit.", href: "/sell/listings/new" }
    : { title: "Verification needs changes", body: note!, href: "/sell/verify" });
  revalidatePath("/admin/sellers");
  revalidatePath(`/admin/sellers/${userId}`);
  return { ok: decision === "APPROVED" ? "Seller approved." : "Seller asked to fix their details." };
}

export async function adminListingStatus(fd: FormData) {
  await requireAdmin();
  const id = String(fd.get("id"));
  const status = String(fd.get("status"));
  if (!["ACTIVE", "PAUSED", "REMOVED"].includes(status)) return;
  const l = await db.listing.update({ where: { id }, data: { status } });
  if (status === "REMOVED") await notify(l.sellerId, { title: "Listing removed", body: `“${l.title}” was removed by an admin. Contact support if this is a mistake.` });
  revalidatePath("/admin/listings");
  revalidatePath("/market");
}

export async function resolveOrder(orderId: string, _prev: FormState, fd: FormData): Promise<FormState> {
  const admin = await requireAdmin();
  const action = String(fd.get("action"));
  if (action !== "release" && action !== "refund") return { error: "Unknown action." };
  const note = String(fd.get("note") ?? "").trim();
  if (note.length < 5) return { error: "Add a short resolution note; both sides will see it." };
  try {
    await transition(orderId, action, { id: admin.id, isAdmin: true }, note);
  } catch (e) {
    return { error: (e as Error).message };
  }
  revalidatePath(`/admin/orders/${orderId}`);
  return { ok: action === "release" ? "Escrow released to seller." : "Buyer refunded." };
}

export async function markContactHandled(fd: FormData) {
  await requireAdmin();
  await db.contactMessage.update({ where: { id: String(fd.get("id")) }, data: { handled: true } });
  revalidatePath("/admin/waitlist");
}
