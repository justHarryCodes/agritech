"use client";

import { motion } from "framer-motion";
import { COMMODITIES } from "@/lib/constants";
import { WAITLIST_URL } from "@/lib/site";
import Image from "next/image";
import { PalmGlyph } from "./Glyphs";

/** "The market": palm oil and palm fruit live, other crops faded as coming soon. */
export default function MarketCards() {
  return (
    <div className="relative h-full">
      <div className="pointer-events-none absolute left-0 top-0 hidden h-[52svh] w-[34svh] opacity-60 md:block" aria-hidden>
        <Image quality={90} src="/images/products/palm-leaf.webp" alt="" fill sizes="34vh" className="object-contain object-left-top" />
      </div>
    <div className="relative mx-auto flex h-full max-w-7xl flex-col justify-center px-5 pt-20 md:px-10">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] opacity-75">
            <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden />
            The market
          </p>
          <h2 className="mt-2 font-[family-name:var(--font-display)] text-[clamp(2.6rem,7vw,5.5rem)] uppercase leading-[0.9]">
            Palm first.
          </h2>
        </div>
        <p className="max-w-sm text-sm opacity-80 md:text-base">
          One verified market for Nigeria&apos;s palm trade. Price per tonne, today. Example figures. Cassava, maize, rice, cocoa, soybeans and tomatoes are next.
        </p>
      </div>

      {/* live products: large cards */}
      <div data-hscroll className="-mx-5 mt-6 flex gap-4 overflow-x-auto px-5 pb-2 md:mx-0 md:grid md:grid-cols-2 md:overflow-visible md:px-0">
        {COMMODITIES.filter((c) => c.live).map((c, i) => (
          <motion.a
            key={c.key}
            href={WAITLIST_URL}
            initial={{ y: 40, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ delay: i * 0.08, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            whileHover={{ y: -6 }}
            className="relative flex h-[34svh] min-h-[220px] w-[84vw] shrink-0 overflow-hidden rounded-[2rem] p-5 shadow-[0_18px_40px_rgba(12,22,0,0.3)] md:w-auto md:p-7"
            style={{ backgroundColor: c.bg, color: c.ink }}
          >
            <div className="relative z-10 flex max-w-[55%] flex-col justify-between">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-current px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.16em]">
                  <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden /> Live at launch
                </span>
                <p className="mt-3 font-[family-name:var(--font-display)] text-[clamp(2.4rem,4.4vw,4.2rem)] uppercase leading-[0.9]">{c.name}</p>
              </div>
              <div>
                <p className="font-[family-name:var(--font-display)] text-[clamp(1.6rem,2.4vw,2.4rem)] leading-none">
                  {c.examplePrice ? `₦${c.examplePrice.toLocaleString("en-NG")}` : ""}<span className="text-base"> /t</span>
                </p>
                <p className="mt-1 text-xs opacity-80">Example price · {c.regions}</p>
              </div>
            </div>
            {c.image && (
              <div className="absolute inset-y-4 right-2 w-[50%] md:right-4">
                <Image quality={90} src={c.image} alt={c.name} fill sizes="(min-width: 768px) 25vw, 45vw" className="object-contain drop-shadow-[0_16px_22px_rgba(0,0,0,0.35)]" />
              </div>
            )}
          </motion.a>
        ))}
      </div>

      {/* coming soon: smaller, faded */}
      <div data-hscroll className="-mx-5 mt-4 flex gap-3 overflow-x-auto px-5 pb-4 md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0 lg:grid-cols-6">
        {COMMODITIES.filter((c) => !c.live).map((c, i) => (
          <motion.div
            key={c.key}
            aria-label={`${c.name}, coming soon`}
            initial={{ y: 30, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ delay: 0.15 + i * 0.06, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex h-[20svh] min-h-[150px] w-[40vw] max-w-[200px] shrink-0 flex-col justify-between overflow-hidden rounded-3xl p-3.5 opacity-55 grayscale-[0.5] md:w-auto md:max-w-none"
            style={{ backgroundColor: c.bg, color: c.ink }}
          >
            <span className="self-start rounded-full border border-current px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.14em]">Coming soon</span>
            {c.image ? (
              <div className="absolute inset-x-3 bottom-9 top-9">
                <Image quality={90} src={c.image} alt="" fill sizes="(min-width: 1024px) 14vw, 40vw" className="object-contain drop-shadow-[0_10px_14px_rgba(0,0,0,0.3)]" />
              </div>
            ) : (
              <PalmGlyph product={c.key} className="mx-auto h-16 w-16" />
            )}
            <p className="relative font-[family-name:var(--font-display)] text-2xl uppercase leading-none">{c.name}</p>
          </motion.div>
        ))}
      </div>
    </div>
    </div>
  );
}
