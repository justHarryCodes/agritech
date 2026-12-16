import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { ratingsFor } from "@/lib/queries";
import { businessTypeLabel } from "@/lib/constants";
import { naira, dateTime } from "@/lib/format";
import { Arrow, Badge, btn, Card, cx, PageTitle, Stat, Stars } from "@/components/app/ui";

export const metadata = { title: "Dashboard · Agritech" };

export default async function DashboardPage() {
  const user = await requireUser("/dashboard");
  const isSeller = user.accountType === "SELLER";
  const mine = isSeller ? { sellerId: user.id } : { buyerId: user.id };

  const [open, needsMe, escrowHeld, completed, listings, notes, ratings] = await Promise.all([
    db.order.count({ where: { ...mine, status: { in: ["REQUESTED", "ACCEPTED", "FUNDED", "DISPATCHED", "DISPUTED"] } } }),
    db.order.findMany({
      where: isSeller ? { sellerId: user.id, status: { in: ["REQUESTED", "FUNDED"] } } : { buyerId: user.id, status: { in: ["ACCEPTED", "DISPATCHED"] } },
      include: { listing: { select: { title: true } } },
      orderBy: { updatedAt: "desc" },
      take: 5,
    }),
    db.order.aggregate({ where: { ...mine, escrowStatus: "HELD" }, _sum: { subtotal: true } }),
    db.order.aggregate({ where: { ...mine, status: "COMPLETED" }, _sum: { subtotal: true }, _count: true }),
    isSeller ? db.listing.count({ where: { sellerId: user.id, status: "ACTIVE" } }) : Promise.resolve(0),
    db.notification.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 6 }),
    ratingsFor([user.id]),
  ]);
  const r = ratings.get(user.id);
  const verification = user.seller?.status;

  return (
    <div>
      <PageTitle eyebrow={`${businessTypeLabel(user.businessType)} · ${user.state ?? ""}`} title={`Hello, ${user.name?.split(" ")[0] ?? "there"}.`}>
        {isSeller ? (
          verification === "APPROVED" ? <Link href="/sell/listings/new" className={cx(btn.base, btn.dark)}>New listing <Arrow /></Link> : <Link href="/sell/verify" className={cx(btn.base, btn.moss)}>Get verified <Arrow /></Link>
        ) : (
          <Link href="/market" className={cx(btn.base, btn.dark)}>Browse the market <Arrow /></Link>
        )}
      </PageTitle>

      {isSeller && verification !== "APPROVED" && (
        <Card chamfer className="mb-6 !bg-moss text-flax">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <Badge tone={verification === "REJECTED" ? "tomato" : "flax"}>{verification === "PENDING" ? "Verification under review" : verification === "REJECTED" ? "Verification needs changes" : "Not verified yet"}</Badge>
              <p className="mt-2 max-w-xl">Buyers only see listings from verified sellers. Add your CAC number, an ID photo and your location to get the <b>Seller ID verified</b> badge.</p>
            </div>
            <Link href="/sell/verify" className={cx(btn.base, "bg-flax text-ink")}>{verification ? "View status" : "Start verification"} <Arrow /></Link>
          </div>
        </Card>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Open orders" value={open} />
        <Stat label={isSeller ? "Held for you in escrow" : "You have in escrow"} value={naira(escrowHeld._sum.subtotal ?? 0)} />
        <Stat label={isSeller ? "Sold to date" : "Bought to date"} value={naira(completed._sum.subtotal ?? 0)} hint={`${completed._count} completed trade${completed._count === 1 ? "" : "s"}`} />
        {isSeller ? <Stat label="Live listings" value={listings} /> : <Stat label="Your rating" value={r ? r.avg.toFixed(1) : "—"} hint={r ? `${r.count} reviews` : "Ratings appear after trades"} />}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <Card>
          <h2 className="font-display text-3xl">Needs you.</h2>
          {needsMe.length === 0 ? (
            <p className="mt-2 text-sm text-ink/60">Nothing waiting on you right now.</p>
          ) : (
            <ul className="mt-3 divide-y divide-ink/10">
              {needsMe.map((o) => (
                <li key={o.id}>
                  <Link href={`/orders/${o.id}`} className="flex items-center justify-between gap-3 py-3 hover:opacity-75">
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold">{o.listing.title}</span>
                      <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink/55">
                        {o.ref} · {o.status === "REQUESTED" ? "Accept or decline" : o.status === "FUNDED" ? "Paid · dispatch now" : o.status === "ACCEPTED" ? "Pay into escrow" : "Confirm delivery"}
                      </span>
                    </span>
                    <Arrow />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card>
          <div className="flex items-baseline justify-between">
            <h2 className="font-display text-3xl">Latest.</h2>
            <Link href="/notifications" className="text-sm font-medium underline-offset-4 hover:underline">All</Link>
          </div>
          {notes.length === 0 ? (
            <p className="mt-2 text-sm text-ink/60">Updates about orders, messages and verification appear here and by SMS / WhatsApp.</p>
          ) : (
            <ul className="mt-3 divide-y divide-ink/10">
              {notes.map((n) => (
                <li key={n.id} className="py-2.5">
                  <Link href={n.href ?? "/notifications"} className="block hover:opacity-75">
                    <span className="flex items-center gap-2 text-sm font-semibold">{!n.readAt && <span className="h-2 w-2 rounded-full bg-tomato" />}{n.title}</span>
                    <span className="block truncate text-sm text-ink/65">{n.body}</span>
                    <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink/45">{dateTime(n.createdAt)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
      {r && isSeller && <p className="mt-6 text-sm text-ink/60">Your rating: <Stars value={r.avg} count={r.count} /></p>}
    </div>
  );
}
