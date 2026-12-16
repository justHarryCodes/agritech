import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { productName } from "@/lib/constants";
import { dateShort, naira, qty } from "@/lib/format";
import { Card, EmptyState, PageTitle, StatusBadge, btn, cx, Arrow } from "@/components/app/ui";

export const metadata = { title: "Orders · Agritech" };

export default async function OrdersPage({ searchParams }: { searchParams: Promise<{ view?: string }> }) {
  const user = await requireUser("/orders");
  const { view } = await searchParams;
  const active = view !== "closed";
  const closed = ["COMPLETED", "DECLINED", "CANCELLED", "REFUNDED"];
  const orders = await db.order.findMany({
    where: {
      OR: [{ buyerId: user.id }, { sellerId: user.id }],
      status: active ? { notIn: closed } : { in: closed },
    },
    orderBy: { updatedAt: "desc" },
    include: {
      listing: { select: { title: true, product: true } },
      buyer: { select: { name: true, businessName: true } },
      seller: { select: { name: true, businessName: true } },
    },
  });

  return (
    <div>
      <PageTitle eyebrow={user.accountType === "SELLER" ? "Incoming orders" : "Your purchases"} title="Orders.">
        <Link href="/orders" className={cx(btn.base, btn.sm, active ? btn.dark : btn.light)}>Active</Link>
        <Link href="/orders?view=closed" className={cx(btn.base, btn.sm, !active ? btn.dark : btn.light)}>Closed</Link>
      </PageTitle>
      {orders.length === 0 ? (
        <EmptyState
          title={active ? "No active orders" : "Nothing closed yet"}
          body={user.accountType === "BUYER" ? "Find palm oil or palm fruit on the market and request an order." : "Orders from buyers show up here."}
          action={user.accountType === "BUYER" ? <Link href="/market" className={cx(btn.base, btn.dark)}>Browse the market <Arrow /></Link> : undefined}
        />
      ) : (
        <div className="space-y-3">
          {orders.map((o) => {
            const other = o.buyerId === user.id ? o.seller : o.buyer;
            return (
              <Link key={o.id} href={`/orders/${o.id}`} className="block">
                <Card className="flex flex-col gap-3 !p-5 transition hover:border-ink/30 md:flex-row md:items-center md:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-semibold">{o.ref}</span>
                      <StatusBadge status={o.status} />
                      <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink/50">{o.buyerId === user.id ? "Buying" : "Selling"}</span>
                    </div>
                    <p className="mt-1.5 truncate font-semibold">{o.listing.title}</p>
                    <p className="text-sm text-ink/65">{productName(o.listing.product)} · {qty(o.quantity, o.unit)} · {o.buyerId === user.id ? "from" : "to"} {other.businessName ?? other.name} · {dateShort(o.createdAt)}</p>
                  </div>
                  <p className="font-display text-3xl">{naira(o.total)}</p>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
