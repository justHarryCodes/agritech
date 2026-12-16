import { NextResponse, type NextRequest } from "next/server";
import { db } from "@/lib/db";
import { markFunded } from "@/lib/escrow";

// Paystack redirects the buyer here after checkout: ?order=<id>&reference=<ref>
export async function GET(req: NextRequest) {
  const orderId = req.nextUrl.searchParams.get("order") ?? "";
  const reference = req.nextUrl.searchParams.get("reference") ?? "";
  const order = await db.order.findUnique({ where: { id: orderId } });
  if (order && reference) await markFunded(order.id, reference, order.total).catch((e) => console.error("[payments] callback", e));
  return NextResponse.redirect(new URL(order ? `/orders/${order.id}` : "/orders", req.url));
}
