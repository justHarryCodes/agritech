import "server-only";
import { db } from "./db";
import { transition } from "./orders";
import { verifyPayment } from "./payments";

/** Called after the provider confirms payment (callback, webhook or mock). Idempotent. */
export async function markFunded(orderId: string, reference: string, total: number) {
  const order = await db.order.findUnique({ where: { id: orderId } });
  if (!order || order.status !== "ACCEPTED" || order.paymentRef !== reference) return;
  if (!(await verifyPayment(reference, total))) return;
  await transition(orderId, "fund", "system");
}
