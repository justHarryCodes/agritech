import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { validPaystackSignature } from "@/lib/payments";
import { markFunded } from "@/lib/escrow";

// Server-to-server confirmation from Paystack. Set this URL in the Paystack dashboard:
// https://<your-domain>/api/payments/paystack/webhook
export async function POST(req: Request) {
  const raw = await req.text();
  if (!validPaystackSignature(raw, req.headers.get("x-paystack-signature"))) {
    return new NextResponse("Bad signature", { status: 401 });
  }
  const event = JSON.parse(raw);
  if (event?.event === "charge.success") {
    const reference: string = event.data?.reference ?? "";
    const order = await db.order.findFirst({ where: { paymentRef: reference } });
    if (order) await markFunded(order.id, reference, order.total).catch((e) => console.error("[payments] webhook", e));
  }
  return NextResponse.json({ received: true });
}
