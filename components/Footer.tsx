import Logo from "./Logo";
import { BRAND, NAV, SOCIALS, TAGLINE, WAITLIST_URL } from "@/lib/site";

const COLUMNS = [
  {
    title: "Marketplace",
    links: NAV.map((n) => ({ label: n.label, href: `#${n.id}` })),
  },
  {
    title: "Company",
    links: [
      { label: "About", href: "#" },
      { label: "Contact", href: "#" },
      { label: "Privacy", href: "#" },
    ],
  },
  {
    title: "Community",
    links: SOCIALS.map((s) => ({ label: `${s.label} ↗`, href: s.href })),
  },
];

export default function Footer() {
  return (
    <div
      className="relative z-10"
      style={{
        filter:
          "drop-shadow(0 -6px 10px rgba(12,22,0,0.28)) drop-shadow(0 -26px 48px rgba(12,22,0,0.38)) drop-shadow(10px -10px 30px rgba(12,22,0,0.22))",
      }}
    >
      <footer
        id="join"
        className="bg-[#EDE383] text-black"
        style={
          {
            "--c": "clamp(56px, 11vw, 180px)",
            clipPath:
              "polygon(0 0, calc(100% - var(--c)) 0, 100% var(--c), 100% 100%, 0 100%)",
          } as React.CSSProperties
        }
      >
        <div className="mx-auto max-w-7xl px-5 pb-8 pt-28 md:px-10 md:pt-40">
          {/* top: pitch + cta */}
          <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <h2 className="font-[family-name:var(--font-display)] text-[clamp(2.5rem,7vw,5.5rem)] uppercase leading-[0.95] tracking-tight">
                {TAGLINE}
              </h2>
              <p className="mt-4 max-w-md text-base text-black/75">
                A marketplace that connects buyers directly with the farmers
                who grow their food.
              </p>
            </div>

            <a
              href={WAITLIST_URL}
              className="inline-flex h-14 w-fit items-center rounded-full bg-black px-7 text-base font-semibold text-[#EDE383] outline-none transition-transform duration-300 hover:scale-[1.04] focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2 focus-visible:ring-offset-[#EDE383]"
            >
              Join waitlist
            </a>
          </div>

          {/* middle: brand + links */}
          <div className="mt-14 grid gap-10 border-t border-black/20 pt-10 sm:grid-cols-2 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
            <div className="flex items-center gap-2.5 self-start sm:col-span-2 md:col-span-1">
              <Logo size={32} bg="#000000" fg="#EDE383" />
              <span className="font-[family-name:var(--font-display)] text-2xl tracking-wide">
                {BRAND}
              </span>
            </div>

            {COLUMNS.map((col) => (
              <div key={col.title}>
                <p className="font-mono text-xs uppercase tracking-widest text-black/60">
                  {col.title}
                </p>
                <ul className="mt-4 space-y-2.5">
                  {col.links.map((l) => (
                    <li key={l.label}>
                      <a
                        href={l.href}
                        className="text-sm font-medium transition-opacity hover:opacity-60"
                      >
                        {l.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* bottom: legal + status */}
          <div className="mt-12 flex flex-col gap-3 border-t border-black/20 pt-6 font-mono text-xs text-black/70 sm:flex-row sm:items-center sm:justify-between">
            <p>
              © {new Date().getFullYear()} {BRAND}. All rights reserved.
            </p>
            <p className="flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-black opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-black" />
              </span>
              Waitlist open
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
