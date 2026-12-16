import Link from "next/link";
import { db } from "@/lib/db";
import { ratingsFor } from "@/lib/queries";
import { productName, unitShort } from "@/lib/constants";
import { naira, qty, dateShort } from "@/lib/format";
import { ListingArt } from "@/components/app/ListingCard";
import { Arrow, BackLink, btn, cx, EmptyState, PageTitle, Stars, VerifiedBadge } from "@/components/app/ui";

export const metadata = { title: "Compare · Agritech" };

export default async function ComparePage({ searchParams }: { searchParams: Promise<{ ids?: string | string[] }> }) {
  const { ids } = await searchParams;
  const list = (Array.isArray(ids) ? ids : ids ? [ids] : []).slice(0, 4);
  const listings = list.length
    ? await db.listing.findMany({
        where: { id: { in: list }, status: { not: "REMOVED" } },
        include: { seller: { select: { name: true, businessName: true, seller: { select: { status: true } } } } },
      })
    : [];
  const ratings = await ratingsFor(listings.map((l) => l.sellerId));

  if (listings.length < 2) {
    return (
      <div>
        <BackLink href="/market">Market</BackLink>
        <EmptyState title="Pick at least two" body="Tick “Compare” on two to four listings in the market." action={<Link href="/market" className={cx(btn.base, btn.dark)}>Back to market</Link>} />
      </div>
    );
  }

  // lowest price per unit among comparable units gets highlighted
  const best = Math.min(...listings.map((l) => l.pricePerUnit));
  const rows: [string, (l: (typeof listings)[number]) => React.ReactNode][] = [
    ["Product", (l) => productName(l.product)],
    ["Price", (l) => <span className={cx("font-display text-2xl", l.pricePerUnit === best && "text-moss")}>{naira(l.pricePerUnit)}<span className="text-sm">/{unitShort(l.unit)}</span></span>],
    ["Grade", (l) => `Grade ${l.grade}`],
    ["Available", (l) => qty(l.quantity, l.unit)],
    ["Minimum order", (l) => qty(l.minOrder, l.unit)],
    ["FFA", (l) => (l.ffa != null ? `${l.ffa}%` : "—")],
    ["Moisture & impurities", (l) => (l.moisture != null ? `${l.moisture}%` : "—")],
    ["DOBI", (l) => l.dobi ?? "—"],
    ["Variety", (l) => l.variety ?? "—"],
    ["Ripe bunches", (l) => (l.ripeness != null ? `${l.ripeness}%` : "—")],
    ["Oil extraction rate", (l) => (l.oer != null ? `${l.oer}%` : "—")],
    ["Location", (l) => `${l.lga}, ${l.state}`],
    ["Ready from", (l) => (l.readyDate ? dateShort(l.readyDate) : "Now")],
    ["Seller", (l) => (
      <div className="space-y-1">
        <p className="font-semibold">{l.seller.businessName ?? l.seller.name}</p>
        {l.seller.seller?.status === "APPROVED" && <VerifiedBadge />}
        <div><Stars value={ratings.get(l.sellerId)?.avg ?? null} count={ratings.get(l.sellerId)?.count} /></div>
      </div>
    )],
  ];

  return (
    <div>
      <BackLink href="/market">Market</BackLink>
      <PageTitle eyebrow={`Comparing ${listings.length} listings`} title="Side by side." />
      <div className="overflow-x-auto rounded-3xl border border-ink/10 bg-cream">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead>
            <tr>
              <th className="w-44 p-4" />
              {listings.map((l) => (
                <th key={l.id} className="p-4 align-top font-normal">
                  <div className="chamfer mb-3 aspect-[4/3] overflow-hidden rounded-2xl"><ListingArt product={l.product} photo={l.photoIds.split(",").filter(Boolean)[0]} /></div>
                  <Link href={`/listings/${l.id}`} className="font-semibold hover:underline">{l.title}</Link>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(([label, cell]) => (
              <tr key={label} className="border-t border-ink/10">
                <th scope="row" className="p-4 font-mono text-[11px] font-normal uppercase tracking-[0.14em] text-ink/55">{label}</th>
                {listings.map((l) => <td key={l.id} className="p-4 align-top">{cell(l)}</td>)}
              </tr>
            ))}
            <tr className="border-t border-ink/10">
              <td />
              {listings.map((l) => (
                <td key={l.id} className="p-4"><Link href={`/listings/${l.id}#order`} className={cx(btn.base, btn.dark)}>Order <Arrow /></Link></td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
