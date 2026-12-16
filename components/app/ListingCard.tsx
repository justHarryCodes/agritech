import Link from "next/link";
import Image from "next/image";
import { COMMODITIES, productName } from "@/lib/constants";
import { naira, qty } from "@/lib/format";
import { unitShort } from "@/lib/constants";
import { qualitySpecs, Stars, VerifiedBadge } from "./ui";
import { PalmGlyph } from "@/components/landing/Glyphs";

export type CardListing = {
  id: string; title: string; product: string; grade: string; unit: string; pricePerUnit: number; quantity: number;
  state: string; lga: string; photoIds: string; ffa: number | null; moisture: number | null; dobi: number | null;
  ripeness: number | null; oer: number | null; variety: string | null;
  seller: { businessName: string | null; name: string | null; seller: { status: string } | null };
};

/**
 * Picture for a listing: the seller's photo if there is one, otherwise the
 * product cut-out on its colour (cards) or the product photo (large views).
 */
export function ListingArt({ product, photo, className = "", large }: { product: string; photo?: string; className?: string; large?: boolean }) {
  const c = COMMODITIES.find((x) => x.key === product) ?? COMMODITIES[0];
  if (photo) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={`/api/files/${photo}`} alt="" className={`h-full w-full object-cover ${className}`} />;
  }
  if (large && c.photo) {
    return (
      <div className={`relative h-full w-full ${className}`}>
        <Image quality={90} src={c.photo} alt={c.name} fill sizes="(min-width: 1024px) 60vw, 100vw" className="object-cover" />
        <span className="font-display absolute bottom-4 left-4 rounded-full bg-cream/90 px-4 py-1.5 text-xl text-ink">{c.name}</span>
      </div>
    );
  }
  return (
    <div className={`relative h-full w-full overflow-hidden ${className}`} style={{ background: `radial-gradient(circle at 50% 60%, ${c.bg}38, ${c.bg}12 70%)` }}>
      {c.image ? (
        <Image quality={90} src={c.image} alt={c.name} fill sizes="(min-width: 1024px) 25vw, 50vw" className="object-contain p-6 drop-shadow-[0_14px_16px_rgba(0,0,0,0.22)] transition-transform duration-500 group-hover:scale-105" />
      ) : (
        <PalmGlyph product={product} className="absolute inset-0 m-auto h-24 w-24" />
      )}
    </div>
  );
}

export default function ListingCard({ l, rating, compare }: { l: CardListing; rating?: { avg: number; count: number }; compare?: boolean }) {
  const photo = l.photoIds.split(",").filter(Boolean)[0];
  const specs = qualitySpecs(l);
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-3xl border border-ink/10 bg-cream transition hover:-translate-y-0.5 hover:border-ink/25 hover:shadow-[0_18px_40px_rgba(12,22,0,0.14)]">
      <div className="relative aspect-[16/11] overflow-hidden">
        <ListingArt product={l.product} photo={photo} />
        <span className="absolute left-3 top-3 rounded-full bg-ink px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-flax">Grade {l.grade}</span>
        <span className="absolute right-3 top-3 rounded-full bg-cream/90 px-2.5 py-1 text-[11px] font-semibold text-ink">{productName(l.product)}</span>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-baseline justify-between gap-2">
          <p className="text-2xl font-bold leading-none tracking-tight">{naira(l.pricePerUnit)}<span className="text-sm font-medium text-ink/55"> /{unitShort(l.unit)}</span></p>
          <span className="shrink-0 text-xs font-semibold text-moss">{qty(l.quantity, l.unit)} ready</span>
        </div>
        <Link href={`/listings/${l.id}`} className="mt-2 line-clamp-2 text-sm font-semibold leading-snug after:absolute after:inset-0">{l.title}</Link>
        <p className="mt-1 flex items-center gap-1 text-xs text-ink/60">
          <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden><path d="M12 21s-7-6.1-7-11a7 7 0 0114 0c0 4.9-7 11-7 11z" /><circle cx="12" cy="10" r="2.5" /></svg>
          {l.lga}, {l.state}
        </p>
        {specs.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Quality">
            {specs.slice(0, 3).map((x) => <li key={x} className="rounded-lg bg-ink/6 px-2 py-1 text-[11px] font-medium">{x}</li>)}
          </ul>
        )}
        <div className="mt-auto flex items-center justify-between gap-2 border-t border-ink/10 pt-3 mt-4">
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold">{l.seller.businessName ?? l.seller.name}</p>
            {rating ? <Stars value={rating.avg} count={rating.count} /> : <Stars value={null} />}
          </div>
          {l.seller.seller?.status === "APPROVED" && <VerifiedBadge />}
        </div>
        {compare && (
          <label className="relative z-10 mt-3 flex cursor-pointer items-center gap-2 rounded-full border border-ink/15 px-3 py-2 text-xs font-medium hover:bg-ink/5">
            <input type="checkbox" name="ids" value={l.id} form="compare-form" className="h-4 w-4 accent-[#365004]" data-compare />
            Compare
          </label>
        )}
      </div>
    </article>
  );
}
