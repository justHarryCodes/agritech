import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { getUser } from "@/lib/auth";
import { ratingsFor, completedTrades } from "@/lib/queries";
import { businessTypeLabel, escrowFeePercent, LISTING_STATUS, productName, unitShort } from "@/lib/constants";
import { dateShort, qty } from "@/lib/format";
import { ListingArt } from "@/components/app/ListingCard";
import { ActionForm, Submit } from "@/components/app/forms";
import { Arrow, BackLink, Badge, btn, Card, cx, Eyebrow, inputCls, QualityCard, Stars, VerifiedBadge } from "@/components/app/ui";
import OrderBuilder from "./OrderBuilder";
import { requestOrder, sendEnquiry } from "./actions";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const l = await db.listing.findUnique({ where: { id }, select: { title: true } });
  return { title: l ? `${l.title} · Agritech` : "Listing · Agritech" };
}

export default async function ListingPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ created?: string }> }) {
  const { id } = await params;
  const { created } = await searchParams;
  const user = await getUser();
  const l = await db.listing.findUnique({
    where: { id },
    include: { seller: { include: { seller: true } } },
  });
  if (!l || l.status === "REMOVED") notFound();
  const isOwner = user?.id === l.sellerId;
  const verified = l.seller.seller?.status === "APPROVED";
  if (!isOwner && !user?.isAdmin && (!verified || l.status === "PAUSED")) notFound();

  const [ratings, trades, reviews] = await Promise.all([
    ratingsFor([l.sellerId]),
    completedTrades(l.sellerId),
    db.review.findMany({ where: { subjectId: l.sellerId }, orderBy: { createdAt: "desc" }, take: 5, include: { author: { select: { name: true, businessType: true } } } }),
  ]);
  const rating = ratings.get(l.sellerId);
  const photos = l.photoIds.split(",").filter(Boolean);
  const isOil = l.product === "PALM_OIL";

  const specs: [string, string | null][] = isOil
    ? [["Free fatty acid (FFA)", l.ffa != null ? `${l.ffa}%` : null], ["Moisture & impurities", l.moisture != null ? `${l.moisture}%` : null], ["DOBI", l.dobi != null ? String(l.dobi) : null], ["Colour", l.colour]]
    : [["Variety", l.variety], ["Ripe bunches", l.ripeness != null ? `${l.ripeness}%` : null], ["Average bunch weight", l.bunchWeight != null ? `${l.bunchWeight} kg` : null], ["Oil extraction rate", l.oer != null ? `${l.oer}%` : null]];

  return (
    <div>
      <BackLink href="/market">Market</BackLink>
      {created && <p className="mb-5 rounded-2xl bg-moss px-5 py-3 text-sm font-medium text-flax">Your listing is live. Buyers can now find it on the market.</p>}

      <div className="grid gap-8 lg:grid-cols-[1.25fr_1fr]">
        <div className="space-y-6">
          <div className="chamfer aspect-[16/10] overflow-hidden rounded-3xl" style={{ ["--c" as string]: "60px" }}>
            <ListingArt product={l.product} photo={photos[0]} large />
          </div>
          {photos.length > 1 && (
            <div className="grid grid-cols-4 gap-3">
              {photos.slice(1).map((p) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={p} src={`/api/files/${p}`} alt="" className="aspect-square rounded-2xl object-cover" />
              ))}
            </div>
          )}

          <div>
            <Eyebrow>{productName(l.product)} · Grade {l.grade}</Eyebrow>
            <h1 className="font-display mt-2 text-[clamp(2.2rem,5vw,3.8rem)] leading-[0.92]">{l.title}</h1>
            {l.status !== "ACTIVE" && <div className="mt-3"><Badge tone="muted">{LISTING_STATUS[l.status]}</Badge></div>}
          </div>

          <Card>
            <h2 className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink/60">Quality details</h2>
            <dl className="mt-3 grid gap-x-6 sm:grid-cols-2">
              {[...specs, ["Grade", `Grade ${l.grade}`], ["Minimum order", qty(l.minOrder, l.unit)], ["Location", `${l.lga}, ${l.state}`], ["Ready from", l.readyDate ? dateShort(l.readyDate) : "Now"]].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 border-b border-ink/10 py-2.5 text-sm">
                  <dt className="text-ink/60">{k}</dt>
                  <dd className="text-right font-medium">{v ?? "Not stated"}</dd>
                </div>
              ))}
            </dl>
            {l.description && <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-ink/80">{l.description}</p>}
          </Card>

          <Card>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink/60">Seller</h2>
                <p className="mt-1 text-lg font-semibold">{l.seller.businessName ?? l.seller.name}</p>
                <p className="text-sm text-ink/65">{businessTypeLabel(l.seller.businessType)} · {l.seller.seller?.state ?? l.state} · on Agritech since {dateShort(l.seller.createdAt)}</p>
              </div>
              <div className="text-right">
                {verified && <VerifiedBadge />}
                <div className="mt-1"><Stars value={rating?.avg ?? null} count={rating?.count} /></div>
                <p className="mt-1 text-xs text-ink/55">{trades} completed trade{trades === 1 ? "" : "s"}</p>
              </div>
            </div>
            {reviews.length > 0 && (
              <ul className="mt-4 space-y-3 border-t border-ink/10 pt-4">
                {reviews.map((r) => (
                  <li key={r.id} className="text-sm">
                    <Stars value={r.rating} /> <span className="ml-1 text-xs text-ink/55">{r.author.name ?? "Buyer"} · {businessTypeLabel(r.author.businessType)} · {dateShort(r.createdAt)}</span>
                    {r.comment && <p className="mt-1 text-ink/80">{r.comment}</p>}
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-4 text-xs text-ink/55">Phone numbers stay private. Talk to the seller through Agritech messages.</p>
          </Card>
        </div>

        <aside className="space-y-5 lg:sticky lg:top-28 lg:self-start" id="order">
          <QualityCard l={l} verified={verified} className="!bg-cream" />

          {isOwner ? (
            <Card>
              <p className="text-sm text-ink/70">This is your listing.</p>
              <Link href={`/sell/listings/${l.id}/edit`} className={cx(btn.base, btn.dark, "mt-3")}>Edit listing <Arrow /></Link>
            </Card>
          ) : !user ? (
            <Card chamfer>
              <p className="font-display text-2xl">Ready to buy?</p>
              <p className="mt-1 text-sm text-ink/70">Sign in with your phone number to request an order or message the seller.</p>
              <Link href={`/login?next=/listings/${l.id}`} className={cx(btn.base, btn.dark, "mt-4")}>Sign in <Arrow /></Link>
            </Card>
          ) : l.status === "ACTIVE" && user.accountType === "BUYER" ? (
            <Card chamfer>
              <h2 className="font-display mb-4 text-3xl">Build a deal.</h2>
              <OrderBuilder action={requestOrder.bind(null, l.id)} pricePerUnit={l.pricePerUnit} unitShort={unitShort(l.unit)} min={l.minOrder} max={l.quantity} feePercent={escrowFeePercent()} grade={l.grade} defaultState={user.state} />
            </Card>
          ) : (
            <Card><p className="text-sm text-ink/70">{user.accountType === "SELLER" ? "Switch to a buyer account to order. You can still message the seller." : "This listing isn't taking orders right now."}</p></Card>
          )}

          {user && !isOwner && (
            <Card>
              <h2 className="font-semibold">Ask the seller</h2>
              <ActionForm action={sendEnquiry.bind(null, l.id)} className="mt-3 space-y-3">
                <textarea name="body" rows={3} required placeholder="Is it available for pickup next week? Can you share a lab report?" className={cx(inputCls, "h-auto py-3")} />
                <Submit variant="light">Send enquiry</Submit>
              </ActionForm>
            </Card>
          )}
        </aside>
      </div>
    </div>
  );
}
