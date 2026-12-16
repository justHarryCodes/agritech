import Link from "next/link";
import { requireSeller } from "@/lib/auth";
import { db } from "@/lib/db";
import { LISTING_STATUS, productName } from "@/lib/constants";
import { perUnit, qty, dateShort } from "@/lib/format";
import { Arrow, Badge, btn, Card, cx, EmptyState, PageTitle } from "@/components/app/ui";
import { setListingStatus } from "./actions";

export const metadata = { title: "My listings · Agritech" };

export default async function MyListingsPage() {
  const user = await requireSeller();
  const approved = user.seller?.status === "APPROVED";
  const listings = await db.listing.findMany({
    where: { sellerId: user.id, status: { not: "REMOVED" } },
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { orders: true } } },
  });

  return (
    <div>
      <PageTitle eyebrow="Seller" title="My listings.">
        {approved ? (
          <Link href="/sell/listings/new" className={cx(btn.base, btn.dark)}>New listing <Arrow /></Link>
        ) : (
          <Link href="/sell/verify" className={cx(btn.base, btn.moss)}>Get verified to list <Arrow /></Link>
        )}
      </PageTitle>

      {!approved && (
        <Card chamfer className="mb-6">
          <p className="text-ink/80">{user.seller?.status === "PENDING" ? "Your verification is under review. You can create listings as soon as it's approved." : "Sellers are verified before they can list. It takes a few minutes: CAC number, an ID photo and your location."}</p>
        </Card>
      )}

      {listings.length === 0 ? (
        <EmptyState title="No listings yet" body="Your listings show up here. Buyers browse and compare them on the market." />
      ) : (
        <div className="space-y-3">
          {listings.map((l) => (
            <Card key={l.id} className="flex flex-col gap-4 !p-5 md:flex-row md:items-center md:justify-between">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone={l.status === "ACTIVE" ? "moss" : l.status === "SOLD" ? "dark" : "muted"}>{LISTING_STATUS[l.status]}</Badge>
                  <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink/55">{productName(l.product)} · Grade {l.grade}</span>
                </div>
                <Link href={`/listings/${l.id}`} className="mt-1.5 block truncate text-lg font-semibold hover:underline">{l.title}</Link>
                <p className="text-sm text-ink/65">{perUnit(l.pricePerUnit, l.unit)} · {qty(l.quantity, l.unit)} left · {l.state} · {l._count.orders} orders · listed {dateShort(l.createdAt)}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link href={`/sell/listings/${l.id}/edit`} className={cx(btn.base, btn.sm, btn.light)}>Edit</Link>
                {l.status === "ACTIVE" && <StatusButton id={l.id} status="PAUSED" label="Pause" />}
                {l.status === "PAUSED" && approved && <StatusButton id={l.id} status="ACTIVE" label="Resume" />}
                {l.status !== "SOLD" && <StatusButton id={l.id} status="SOLD" label="Mark sold" />}
                {l.status === "SOLD" && approved && <StatusButton id={l.id} status="ACTIVE" label="Relist" />}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

function StatusButton({ id, status, label }: { id: string; status: string; label: string }) {
  return (
    <form action={setListingStatus}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="status" value={status} />
      <button className={cx(btn.base, btn.sm, status === "SOLD" ? btn.dark : btn.light)}>{label}</button>
    </form>
  );
}
