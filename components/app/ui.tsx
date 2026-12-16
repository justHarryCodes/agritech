import Link from "next/link";
import { naira, qty } from "@/lib/format";
import { productName, ORDER_STATUS, unitShort } from "@/lib/constants";

export const btn = {
  base: "inline-flex h-11 items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold outline-none transition-[transform,opacity,background-color] duration-200 hover:scale-[1.03] active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-moss focus-visible:ring-offset-flax disabled:pointer-events-none disabled:opacity-50",
  dark: "bg-ink text-flax",
  moss: "bg-moss text-flax",
  light: "bg-cream text-ink border border-ink/15",
  ghost: "text-ink hover:bg-ink/5",
  danger: "bg-tomato text-cream",
  sm: "h-9 px-4 text-xs",
};

export function cx(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(" ");
}

export const inputCls =
  "h-11 w-full rounded-2xl border border-ink/20 bg-cream px-4 text-sm text-ink placeholder:text-ink/40 outline-none transition focus:border-moss focus:ring-2 focus:ring-moss/25";

export function Arrow({ size = 14 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

export function Eyebrow({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <p className={cx("flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-ink/60", className)}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden />
      {children}
    </p>
  );
}

export function PageTitle({ eyebrow, title, children }: { eyebrow?: string; title: string; children?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div>
        {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
        <h1 className="font-display mt-2 text-[clamp(2.4rem,6vw,4.5rem)] leading-[0.92] text-ink">{title}</h1>
      </div>
      {children && <div className="flex flex-wrap gap-2">{children}</div>}
    </div>
  );
}

export function Card({ children, className, chamfer }: { children: React.ReactNode; className?: string; chamfer?: boolean }) {
  return (
    <div className={cx("rounded-3xl border border-ink/10 bg-cream p-5 md:p-6", chamfer && "chamfer rounded-tr-none", className)}>
      {children}
    </div>
  );
}

export function Field({ label, hint, children, error }: { label: string; hint?: string; children: React.ReactNode; error?: string }) {
  return (
    <label className="block">
      <span className="mb-1.5 block font-mono text-[11px] uppercase tracking-[0.16em] text-ink/65">{label}</span>
      {children}
      {hint && !error && <span className="mt-1 block text-xs text-ink/55">{hint}</span>}
      {error && <span className="mt-1 block text-xs font-medium text-tomato">{error}</span>}
    </label>
  );
}

const TONE: Record<string, string> = {
  moss: "bg-moss text-flax",
  flax: "bg-flax text-ink border border-ink/20",
  tomato: "bg-tomato text-cream",
  muted: "bg-ink/10 text-ink/70",
  dark: "bg-ink text-flax",
};

export function Badge({ children, tone = "flax" }: { children: React.ReactNode; tone?: keyof typeof TONE }) {
  return <span className={cx("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold", TONE[tone])}>{children}</span>;
}

export function StatusBadge({ status }: { status: string }) {
  const s = ORDER_STATUS[status] ?? { label: status, tone: "muted" as const };
  return <Badge tone={s.tone}>{s.label}</Badge>;
}

export function VerifiedBadge() {
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-moss">
      <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden><circle cx="12" cy="12" r="11" fill="currentColor" /><path d="M7 12.5l3.2 3L17 9" stroke="#EDE383" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
      Seller ID verified
    </span>
  );
}

export function Stars({ value, count }: { value: number | null; count?: number }) {
  if (!value) return <span className="text-xs text-ink/50">No reviews yet</span>;
  return (
    <span className="inline-flex items-center gap-1 text-xs text-ink/75" aria-label={`${value.toFixed(1)} out of 5`}>
      <span className="text-carrot">{"★".repeat(Math.round(value))}<span className="text-ink/20">{"★".repeat(5 - Math.round(value))}</span></span>
      {value.toFixed(1)}{count !== undefined && ` (${count})`}
    </span>
  );
}

export function EmptyState({ title, body, action }: { title: string; body?: string; action?: React.ReactNode }) {
  return (
    <div className="rounded-3xl border border-dashed border-ink/25 px-6 py-14 text-center">
      <p className="font-display text-3xl text-ink/80">{title}</p>
      {body && <p className="mx-auto mt-2 max-w-md text-sm text-ink/60">{body}</p>}
      {action && <div className="mt-5 flex justify-center">{action}</div>}
    </div>
  );
}

export function Stat({ label, value, hint }: { label: string; value: React.ReactNode; hint?: string }) {
  return (
    <Card className="!p-5">
      <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink/55">{label}</p>
      <p className="font-display mt-2 text-4xl text-ink">{value}</p>
      {hint && <p className="mt-1 text-xs text-ink/55">{hint}</p>}
    </Card>
  );
}

type QualityListing = {
  product: string;
  grade: string;
  unit: string;
  pricePerUnit: number;
  quantity: number;
  state: string;
  ffa?: number | null;
  moisture?: number | null;
  dobi?: number | null;
  ripeness?: number | null;
  oer?: number | null;
  variety?: string | null;
};

/** The quality/price card from the sample: product · spec, big price, grade · volume, place, verified, escrow. */
export function QualityCard({ l, verified = true, className, dark }: { l: QualityListing; verified?: boolean; className?: string; dark?: boolean }) {
  const specs = qualitySpecs(l);
  return (
    <div className={cx("rounded-2xl border p-4", dark ? "border-flax/30 bg-moss/40 text-flax" : "border-ink/25 bg-cream/70 text-ink", className)}>
      <p className="font-mono text-[10px] uppercase tracking-[0.18em] opacity-70">
        {productName(l.product)} · {specs[0] ?? `Grade ${l.grade}`}
      </p>
      <p className="font-display mt-1 text-4xl leading-none">
        {naira(l.pricePerUnit)}<span className="text-xl">/{unitShort(l.unit)}</span>
      </p>
      <div className="mt-2 flex items-center justify-between text-xs opacity-80">
        <span>Grade {l.grade} · {qty(l.quantity, l.unit)} ready</span>
        <span>{l.state}</span>
      </div>
      {specs.length > 1 && <p className="mt-1 text-xs opacity-70">{specs.slice(1).join(" · ")}</p>}
      <div className="mt-3 flex items-center justify-between">
        {verified ? <VerifiedBadge /> : <span className="text-xs opacity-60">Verification pending</span>}
        <span className="font-mono text-[10px] uppercase tracking-[0.18em] opacity-70">Escrow on</span>
      </div>
    </div>
  );
}

export function qualitySpecs(l: QualityListing) {
  const out: string[] = [];
  if (l.product === "PALM_OIL") {
    if (l.ffa != null) out.push(`FFA ${l.ffa}%`);
    if (l.moisture != null) out.push(`M&I ${l.moisture}%`);
    if (l.dobi != null) out.push(`DOBI ${l.dobi}`);
  } else {
    if (l.variety) out.push(l.variety);
    if (l.ripeness != null) out.push(`${l.ripeness}% ripe`);
    if (l.oer != null) out.push(`OER ${l.oer}%`);
  }
  return out;
}

export function BackLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-ink/70 hover:text-ink">
      <span className="rotate-180"><Arrow /></span> {children}
    </Link>
  );
}
