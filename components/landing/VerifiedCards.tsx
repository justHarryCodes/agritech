"use client";

import { motion } from "framer-motion";

const PEOPLE = [
  { name: "Okon Effiong", role: "Palm fruit farmer · Akwa Ibom", tag: "Verified seller", bg: "#EDE383", ink: "#365004", rotate: -4, x: 0, y: 40 },
  { name: "Ada Nwosu", role: "Soap maker · Aba", tag: "Verified buyer", bg: "#8DB63C", ink: "#10170A", rotate: 5, x: 70, y: -30 },
];

function Check({ delay }: { delay: number }) {
  return (
    <motion.span
      initial={{ scale: 0, rotate: -40 }}
      whileInView={{ scale: 1, rotate: 0 }}
      viewport={{ once: false, amount: 0.6 }}
      transition={{ delay, type: "spring", stiffness: 300, damping: 14 }}
      className="absolute -bottom-4 -right-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#E8C33A] shadow-[0_8px_20px_rgba(0,0,0,0.3)]"
    >
      <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="#10170A" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M5 12.5l4.5 4.5L19 7" /></svg>
    </motion.span>
  );
}

/** "Every buyer. Every seller. Verified." with two ID cards getting stamped. */
export default function VerifiedCards() {
  return (
    <div className="mx-auto grid h-full max-w-7xl items-center gap-10 px-5 pt-20 md:grid-cols-[1.2fr_1fr] md:px-10">
      <div>
        <p className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] opacity-75">
          <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden />
          Verification · built into the app
        </p>
        <motion.h2
          className="mt-2 font-[family-name:var(--font-display)] text-[clamp(2.6rem,7.5vw,6rem)] uppercase leading-[0.9]"
          initial="hidden"
          whileInView="shown"
          viewport={{ amount: 0.5 }}
        >
          Every buyer.
          <br />
          Every seller.
          <br />
          <motion.span
            className="inline-block text-[#8DB63C]"
            variants={{ hidden: { clipPath: "inset(0% 100% 0% 0%)" }, shown: { clipPath: "inset(0% 0% 0% 0%)" } }}
            transition={{ duration: 0.8, delay: 0.2, ease: [0.65, 0, 0.35, 1] }}
          >
            Verified.
          </motion.span>
        </motion.h2>
        <p className="mt-4 max-w-lg text-sm opacity-85 md:text-base">
          Sellers give a CAC number, an ID and their farm or mill location, and a person approves them before they can list. IDs stay private. Chat stays in the app, so no numbers get swapped.
        </p>
        <ul className="mt-5 flex flex-wrap gap-2">
          {["ID kept private", "Escrow until delivery", "Chat, no phone numbers"].map((t) => (
            <li key={t} className="flex items-center gap-2 rounded-full border border-current/30 px-3.5 py-2 text-xs font-medium md:text-sm">
              <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#8DB63C] text-[10px] text-[#10170A]">✓</span>
              {t}
            </li>
          ))}
        </ul>
      </div>

      <div className="relative hidden h-[340px] md:block">
        {PEOPLE.map((p, i) => (
          <motion.div
            key={p.name}
            initial={{ y: 80, opacity: 0, rotate: 0 }}
            whileInView={{ y: p.y, opacity: 1, rotate: p.rotate }}
            viewport={{ amount: 0.4 }}
            transition={{ delay: i * 0.15, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="absolute w-[min(360px,90%)] rounded-3xl p-5 shadow-[0_24px_50px_rgba(0,0,0,0.35)]"
            style={{ backgroundColor: p.bg, color: p.ink, left: `${p.x}px`, top: i === 0 ? 120 : 30, zIndex: i }}
          >
            <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.18em] opacity-75">
              <span className="font-[family-name:var(--font-display)] text-base tracking-wide">AGRITECH</span>
              {p.tag}
            </div>
            <div className="mt-4 flex items-center gap-4">
              <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-black/10" aria-hidden>
                <svg viewBox="0 0 24 24" width="34" height="34" fill="currentColor" opacity=".55"><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" /></svg>
              </span>
              <div>
                <p className="font-[family-name:var(--font-display)] text-3xl uppercase leading-none">{p.name}</p>
                <p className="mt-1 text-xs opacity-75">{p.role}</p>
              </div>
            </div>
            <div className="mt-4 flex items-center justify-between rounded-xl bg-black/10 px-3 py-2 font-mono text-[10px] uppercase tracking-[0.14em]">
              <span>Government ID</span>
              <span>•••• •••• ••</span>
              <span>Private</span>
            </div>
            <Check delay={0.5 + i * 0.25} />
          </motion.div>
        ))}
      </div>
    </div>
  );
}
