import Link from "next/link";
import { db } from "@/lib/db";
import { LISTING_STATUS, productName } from "@/lib/constants";
import { dateShort, perUnit, qty } from "@/lib/format";
import { Badge, btn, Card, cx, EmptyState, PageTitle } from "@/components/app/ui";
import { adminListingStatus } from "../actions";

export default async function AdminListings({ searchParams }: { searchParams: Promise<{ seller?: string; status?: string }> }) {
  const { seller, status } = await searchParams;
  const listings = await db.listing.findMany({
    where: { ...(seller && { sellerId: seller }), ...(status ? { status } : { status: { not: "REMOVED" } }) },
    orderBy: { createdAt: "desc" },
    take: 200,
    include: { seller: { select: { businessName: true, name: true } }, _count: { select: { orders: true } } },
  });
  return (
    <div>
      <PageTitle eyebrow="All sellers" title="Listings.">
        {["", "ACTIVE", "PAUSED", "SOLD", "REMOVED"].map((s) => (
          <Link key={s} href={`/admin/listings${s ? `?status=${s}` : ""}`} className={cx(btn.base, btn.sm, (status ?? "") === s ? btn.dark : btn.light)}>{s ? LISTING_STATUS[s] : "Current"}</Link>
        ))}
      </PageTitle>
      {listings.length === 0 ? <EmptyState title="No listings" /> : (
        <div className="space-y-2">
          {listings.map((l) => (
            <Card key={l.id} className="flex flex-col gap-3 !p-4 md:flex-row md:items-center md:justify-between">
              <div className="min-w-0">
                <div className="flex items-center gap-2"><Badge tone={l.status === "ACTIVE" ? "moss" : "muted"}>{LISTING_STATUS[l.status]}</Badge><span className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink/55">{productName(l.product)} · Grade {l.grade}</span></div>
                <Link href={`/listings/${l.id}`} className="mt-1 block truncate font-semibold hover:underline">{l.title}</Link>
                <p className="text-sm text-ink/65">{l.seller.businessName ?? l.seller.name} · {perUnit(l.pricePerUnit, l.unit)} · {qty(l.quantity, l.unit)} · {l.state} · {l._count.orders} orders · {dateShort(l.createdAt)}</p>
              </div>
              <div className="flex gap-2">
                {l.status === "ACTIVE" && <AdminBtn id={l.id} status="PAUSED" label="Pause" />}
                {l.status === "PAUSED" && <AdminBtn id={l.id} status="ACTIVE" label="Restore" />}
                {l.status !== "REMOVED" && <AdminBtn id={l.id} status="REMOVED" label="Remove" danger />}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

function AdminBtn({ id, status, label, danger }: { id: string; status: string; label: string; danger?: boolean }) {
  return (
    <form action={adminListingStatus}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="status" value={status} />
      <button className={cx(btn.base, btn.sm, danger ? btn.danger : btn.light)}>{label}</button>
    </form>
  );
}
