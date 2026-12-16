import Link from "next/link";
import Image from "next/image";
import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { getUser } from "@/lib/auth";
import { COMMODITIES, NG_STATES, unitShort } from "@/lib/constants";
import { naira } from "@/lib/format";
import { ratingsFor } from "@/lib/queries";
import ListingCard from "@/components/app/ListingCard";
import CompareBar from "@/components/app/CompareBar";
import { Arrow, btn, cx, EmptyState, inputCls } from "@/components/app/ui";

export const metadata = { title: "Market · Agritech" };

type SP = { product?: string; state?: string; min?: string; max?: string; vol?: string; grade?: string; ffa?: string; sort?: string; q?: string };

const SORTS = [
  { key: "", label: "Newest" },
  { key: "price_asc", label: "Price: low to high" },
  { key: "price_desc", label: "Price: high to low" },
  { key: "volume", label: "Most volume" },
];

export default async function MarketPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const user = await getUser();
  const product = sp.product === "PALM_FRUIT" || sp.product === "PALM_OIL" ? sp.product : undefined;
  const toKobo = (v?: string) => (v && Number(v) > 0 ? Math.round(Number(v) * 100) : undefined);

  const live: Prisma.ListingWhereInput = { status: "ACTIVE", quantity: { gt: 0 }, seller: { seller: { status: "APPROVED" } } };
  const where: Prisma.ListingWhereInput = {
    ...live,
    ...(product && { product }),
    ...(sp.state && NG_STATES.includes(sp.state) && { state: sp.state }),
    ...(sp.grade && ["A", "B", "C"].includes(sp.grade) && { grade: sp.grade }),
    ...((toKobo(sp.min) || toKobo(sp.max)) && { pricePerUnit: { gte: toKobo(sp.min), lte: toKobo(sp.max) } }),
    ...(Number(sp.vol) > 0 && { quantity: { gte: Number(sp.vol) } }),
    ...(Number(sp.ffa) > 0 && { ffa: { lte: Number(sp.ffa) } }),
    ...(sp.q && { OR: [{ title: { contains: sp.q } }, { description: { contains: sp.q } }, { lga: { contains: sp.q } }, { state: { contains: sp.q } }] }),
  };
  const orderBy: Prisma.ListingOrderByWithRelationInput =
    sp.sort === "price_asc" ? { pricePerUnit: "asc" } : sp.sort === "price_desc" ? { pricePerUnit: "desc" } : sp.sort === "volume" ? { quantity: "desc" } : { createdAt: "desc" };

  const [listings, board, counts, sellerCount, states] = await Promise.all([
    db.listing.findMany({
      where,
      orderBy,
      take: 60,
      include: { seller: { select: { id: true, name: true, businessName: true, seller: { select: { status: true } } } } },
    }),
    // price board: per product, per tonne
    db.listing.groupBy({ by: ["product"], where: { ...live, unit: "TONNE" }, _min: { pricePerUnit: true }, _avg: { pricePerUnit: true }, _count: true }),
    db.listing.groupBy({ by: ["product"], where: live, _count: true }),
    db.sellerProfile.count({ where: { status: "APPROVED" } }),
    db.listing.findMany({ where: live, select: { state: true }, distinct: ["state"] }),
  ]);
  const ratings = await ratingsFor(listings.map((l) => l.sellerId));
  const countFor = (k: string) => counts.find((c) => c.product === k)?._count ?? 0;
  const totalLive = counts.reduce((n, c) => n + c._count, 0);

  const url = (patch: Partial<SP>) => {
    const next = { ...sp, ...patch };
    const p = new URLSearchParams(Object.entries(next).filter(([, v]) => v) as [string, string][]);
    return `/market${p.size ? `?${p}` : ""}`;
  };

  // chips for active filters, each removable
  const active: { label: string; href: string }[] = [];
  if (sp.q) active.push({ label: `“${sp.q}”`, href: url({ q: undefined }) });
  if (sp.state) active.push({ label: sp.state, href: url({ state: undefined }) });
  if (sp.grade) active.push({ label: `Grade ${sp.grade}`, href: url({ grade: undefined }) });
  if (sp.min) active.push({ label: `From ₦${Number(sp.min).toLocaleString("en-NG")}`, href: url({ min: undefined }) });
  if (sp.max) active.push({ label: `Up to ₦${Number(sp.max).toLocaleString("en-NG")}`, href: url({ max: undefined }) });
  if (sp.vol) active.push({ label: `${sp.vol}+ ready`, href: url({ vol: undefined }) });
  if (sp.ffa) active.push({ label: `FFA ≤ ${sp.ffa}%`, href: url({ ffa: undefined }) });

  const filters = (
    <form action="/market" className="grid gap-4">
      {product && <input type="hidden" name="product" value={product} />}
      {sp.q && <input type="hidden" name="q" value={sp.q} />}
      {sp.sort && <input type="hidden" name="sort" value={sp.sort} />}
      <label className="grid gap-1.5 text-xs font-semibold text-ink/70">
        State
        <select name="state" defaultValue={sp.state ?? ""} className={inputCls}>
          <option value="">All states</option>
          {NG_STATES.map((s) => <option key={s}>{s}</option>)}
        </select>
      </label>
      <fieldset className="grid gap-1.5">
        <legend className="mb-1.5 text-xs font-semibold text-ink/70">Grade</legend>
        <div className="grid grid-cols-4 gap-1.5">
          {["", "A", "B", "C"].map((g) => (
            <label key={g || "any"} className="relative">
              <input type="radio" name="grade" value={g} defaultChecked={(sp.grade ?? "") === g} className="peer sr-only" />
              <span className="flex h-10 cursor-pointer items-center justify-center rounded-xl border border-ink/15 bg-cream text-sm font-semibold peer-checked:border-ink peer-checked:bg-ink peer-checked:text-flax peer-focus-visible:ring-2 peer-focus-visible:ring-moss">{g || "Any"}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="grid gap-1.5">
        <span className="text-xs font-semibold text-ink/70">Price per unit (₦)</span>
        <div className="grid grid-cols-2 gap-2">
          <input name="min" type="number" min="0" defaultValue={sp.min} placeholder="Min" className={inputCls} aria-label="Minimum price, naira" />
          <input name="max" type="number" min="0" defaultValue={sp.max} placeholder="Max" className={inputCls} aria-label="Maximum price, naira" />
        </div>
      </div>
      <label className="grid gap-1.5 text-xs font-semibold text-ink/70">
        Volume ready, at least
        <input name="vol" type="number" min="0" step="any" defaultValue={sp.vol} placeholder="e.g. 10" className={inputCls} />
      </label>
      {product !== "PALM_FRUIT" && (
        <label className="grid gap-1.5 text-xs font-semibold text-ink/70">
          Max FFA % <span className="font-normal text-ink/50">palm oil only</span>
          <input name="ffa" type="number" min="0" step="0.1" defaultValue={sp.ffa} placeholder="e.g. 3" className={inputCls} />
        </label>
      )}
      <button className={cx(btn.base, btn.moss, "w-full")}>Apply filters</button>
      {active.length > 0 && <Link href={url({ state: undefined, grade: undefined, min: undefined, max: undefined, vol: undefined, ffa: undefined, q: undefined })} className="text-center text-xs font-semibold text-ink/60 underline-offset-4 hover:underline">Clear all</Link>}
    </form>
  );

  return (
    <div>
      {/* price board */}
      <section className="mb-6 overflow-hidden rounded-3xl bg-ink text-cream">
        <div className="flex flex-col gap-5 p-5 md:flex-row md:items-center md:justify-between md:p-6">
          <div>
            <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-flax/80">
              <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-leaf opacity-75" /><span className="relative inline-flex h-2 w-2 rounded-full bg-leaf" /></span>
              Market today
            </p>
            <h1 className="mt-1 text-2xl font-semibold md:text-3xl">Buy direct from verified farmers and mills</h1>
            <p className="mt-1 text-sm text-cream/65">{totalLive} live listings · {sellerCount} verified sellers · {states.length} states · escrow on every order</p>
          </div>
          <div className="grid grid-cols-2 gap-2 md:min-w-[420px]">
            {COMMODITIES.filter((c) => c.live).map((c) => {
              const b = board.find((x) => x.product === c.key);
              return (
                <div key={c.key} className="rounded-2xl bg-cream/8 p-3 ring-1 ring-cream/10">
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-cream/60">{c.name} · per tonne</p>
                  <p className="mt-1 text-xl font-semibold text-flax">{b?._min.pricePerUnit ? naira(b._min.pricePerUnit) : "—"}</p>
                  <p className="text-[11px] text-cream/55">{b?._avg.pricePerUnit ? `lowest · avg ${naira(Math.round(b._avg.pricePerUnit))}` : "no tonne listings yet"}</p>
                </div>
              );
            })}
          </div>
        </div>
        {/* search */}
        <form action="/market" className="flex gap-2 border-t border-cream/10 bg-cream/5 p-3 md:p-4">
          {product && <input type="hidden" name="product" value={product} />}
          <div className="relative flex-1">
            <svg className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink/45" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>
            <input name="q" defaultValue={sp.q} placeholder="Search by title, town, LGA or state" className="h-12 w-full rounded-full bg-cream pl-11 pr-4 text-sm text-ink outline-none placeholder:text-ink/45 focus:ring-2 focus:ring-flax" aria-label="Search listings" />
          </div>
          <button className={cx(btn.base, "h-12 bg-flax px-6 text-ink")}>Search</button>
        </form>
      </section>

      {/* product tiles */}
      <nav aria-label="Products" className="-mx-4 mb-6 flex gap-3 overflow-x-auto px-4 pb-1">
        <Link href={url({ product: undefined })} className={cx("flex h-20 shrink-0 items-center gap-3 rounded-2xl border-2 px-4 transition", !product ? "border-ink bg-cream" : "border-transparent bg-cream/60 hover:border-ink/20")}>
          <span className="grid h-12 w-12 place-items-center rounded-xl bg-moss text-flax font-display text-lg">All</span>
          <span><span className="block text-sm font-semibold">All palm</span><span className="text-xs text-ink/55">{totalLive} listings</span></span>
        </Link>
        {COMMODITIES.map((c) =>
          c.live ? (
            <Link key={c.key} href={url({ product: c.key, ffa: c.key === "PALM_FRUIT" ? undefined : sp.ffa })} className={cx("flex h-20 shrink-0 items-center gap-3 rounded-2xl border-2 px-4 transition", product === c.key ? "border-ink bg-cream" : "border-transparent bg-cream/60 hover:border-ink/20")}>
              <span className="relative h-12 w-12 rounded-xl" style={{ backgroundColor: `${c.bg}22` }}>
                {c.image && <Image quality={90} src={c.image} alt="" fill sizes="48px" className="object-contain p-1" />}
              </span>
              <span><span className="block text-sm font-semibold">{c.name}</span><span className="text-xs text-ink/55">{countFor(c.key)} listings</span></span>
            </Link>
          ) : (
            <span key={c.key} aria-disabled title="Coming soon" className="flex h-20 shrink-0 cursor-not-allowed items-center gap-3 rounded-2xl border-2 border-dashed border-ink/15 px-4 opacity-45 grayscale">
              <span className="relative h-10 w-10 rounded-xl bg-ink/5">{c.image && <Image quality={90} src={c.image} alt="" fill sizes="40px" className="object-contain p-1" />}</span>
              <span><span className="block text-sm font-semibold">{c.name}</span><span className="font-mono text-[9px] uppercase tracking-[0.14em]">Soon</span></span>
            </span>
          ),
        )}
      </nav>

      <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
        {/* filters: sidebar on desktop, collapsible on phones */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <details className="group rounded-3xl border border-ink/10 bg-cream/70 p-4 lg:hidden">
            <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-semibold">
              Filters {active.length > 0 && `(${active.length})`}
              <svg className="transition group-open:rotate-180" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden><path d="M6 9l6 6 6-6" /></svg>
            </summary>
            <div className="mt-4">{filters}</div>
          </details>
          <div className="hidden rounded-3xl border border-ink/10 bg-cream/70 p-5 lg:block">
            <p className="mb-4 text-sm font-semibold">Filters</p>
            {filters}
          </div>
        </aside>

        <div>
          {/* toolbar */}
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <p className="mr-auto text-sm"><strong>{listings.length}</strong> <span className="text-ink/60">listing{listings.length === 1 ? "" : "s"}</span></p>
            {active.map((a) => (
              <Link key={a.label} href={a.href} className="inline-flex h-8 items-center gap-1.5 rounded-full bg-ink/8 px-3 text-xs font-semibold hover:bg-ink/15" aria-label={`Remove filter ${a.label}`}>
                {a.label}
                <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden><path d="M6 6l12 12M18 6L6 18" /></svg>
              </Link>
            ))}
            <div className="flex gap-1 rounded-full bg-cream/70 p-1" role="group" aria-label="Sort">
              {SORTS.map((s) => (
                <Link key={s.key || "new"} href={url({ sort: s.key || undefined })} className={cx("rounded-full px-3 py-1.5 text-xs font-semibold", (sp.sort ?? "") === s.key ? "bg-ink text-flax" : "text-ink/65 hover:text-ink")}>
                  {s.label}
                </Link>
              ))}
            </div>
          </div>

          {listings.length === 0 ? (
            <EmptyState
              title="Nothing matches yet"
              body="Try fewer filters, or check back soon: new verified sellers list every week."
              action={user?.accountType === "SELLER" ? <Link href="/sell/listings/new" className={cx(btn.base, btn.dark)}>List your produce <Arrow /></Link> : undefined}
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {listings.map((l) => <ListingCard key={l.id} l={l} rating={ratings.get(l.sellerId)} compare />)}
            </div>
          )}
          <p className="mt-6 text-xs text-ink/50">Prices per {unitShort("TONNE")} on the board are from live tonne listings only. Drums and kegs are shown on each listing.</p>
        </div>
      </div>
      <CompareBar />
    </div>
  );
}
