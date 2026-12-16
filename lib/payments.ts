import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

// Escrow payments. The buyer pays the platform; money stays held until the
// buyer confirms delivery (released to the seller) or an admin resolves a
// dispute (released or refunded). PAYMENT_PROVIDER=mock simulates checkout
// for development; PAYMENT_PROVIDER=paystack charges through Paystack.

type OrderForPayment = { id: string; ref: string; total: number; buyerPhone: string };

function provider() {
  return process.env.PAYMENT_PROVIDER === "paystack" ? "paystack" : "mock";
}

function appUrl() {
  return (process.env.APP_URL ?? "http://localhost:3000").replace(/\/$/, "");
}

/** Returns the URL the buyer should be sent to in order to pay. */
export async function startCheckout(order: OrderForPayment): Promise<{ url: string; reference: string }> {
  const reference = `${order.ref}-${Date.now().toString(36)}`;

  if (provider() === "mock") {
    return { url: `/orders/${order.id}/pay?reference=${reference}`, reference };
  }

  const res = await fetch("https://api.paystack.co/transaction/initialize", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      // Paystack needs an email; buyers sign up by phone, so use a stable placeholder.
      email: `${order.buyerPhone.replace(/\D/g, "")}@buyers.agritech.ng`,
      amount: order.total,
      currency: "NGN",
      reference,
      callback_url: `${appUrl()}/api/payments/callback?order=${order.id}`,
      metadata: { orderId: order.id, orderRef: order.ref },
    }),
  });
  const json = await res.json().catch(() => null);
  if (!res.ok || !json?.status) throw new Error(json?.message ?? "Could not start payment.");
  return { url: json.data.authorization_url as string, reference };
}

/** Confirm with the provider that a reference was paid in full. */
export async function verifyPayment(reference: string, expectedKobo: number): Promise<boolean> {
  if (provider() === "mock") return true;
  const res = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`, {
    headers: { Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}` },
    cache: "no-store",
  });
  const json = await res.json().catch(() => null);
  return !!json?.status && json.data?.status === "success" && json.data?.amount >= expectedKobo && json.data?.currency === "NGN";
}

export function isMockPayments() {
  return provider() === "mock";
}

/** Paystack signs webhooks with HMAC-SHA512 of the raw body using the secret key. */
export function validPaystackSignature(rawBody: string, signature: string | null) {
  const key = process.env.PAYSTACK_SECRET_KEY;
  if (!key || !signature) return false;
  const expected = createHmac("sha512", key).update(rawBody).digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(signature);
  return a.length === b.length && timingSafeEqual(a, b);
}
