import Link from "next/link";
import { db } from "@/lib/db";
import { ORDER_STATUS } from "@/lib/constants";
import { dateShort, naira, qty } from "@/lib/format";
import { btn, Card, cx, EmptyState, PageTitle, StatusBadge } from "@/components/app/ui";

export default async function AdminOrders({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status } = await searchParams;
  const orders = await db.order.findMany({
    where: status ? { status } : {},
    orderBy: { updatedAt: "desc" },
    take: 200,
    include: { listing: { select: { title: true } }, buyer: { select: { name: true, businessName: true } }, seller: { select: { name: true, businessName: true } } },
  });
  return (
    <div>
      <PageTitle eyebrow="Escrow & tracking" title="Orders.">
        {["", "DISPUTED", "FUNDED", "DISPATCHED", "COMPLETED"].map((s) => (
          <Link key={s} href={`/admin/orders${s ? `?status=${s}` : ""}`} className={cx(btn.base, btn.sm, (status ?? "") === s ? btn.dark : btn.light)}>{s ? ORDER_STATUS[s].label.split(" ·")[0] : "All"}</Link>
        ))}
      </PageTitle>
      {orders.length === 0 ? <EmptyState title="No orders" /> : (
        <div className="space-y-2">
          {orders.map((o) => (
            <Link key={o.id} href={`/admin/orders/${o.id}`} className="block">
              <Card className="flex flex-col gap-2 !p-4 transition hover:border-ink/30 md:flex-row md:items-center md:justify-between">
                <div className="min-w-0">
                  <div className="flex items-center gap-2"><span className="font-mono text-xs font-semibold">{o.ref}</span><StatusBadge status={o.status} /></div>
                  <p className="mt-1 truncate font-semibold">{o.listing.title}</p>
                  <p className="text-sm text-ink/65">{o.seller.businessName ?? o.seller.name} → {o.buyer.businessName ?? o.buyer.name} · {qty(o.quantity, o.unit)} · {dateShort(o.createdAt)}</p>
                </div>
                <div className="text-right"><p className="font-display text-2xl">{naira(o.total)}</p><p className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink/50">Escrow {o.escrowStatus.toLowerCase()}</p></div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
