"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";

/*
 * About us, told as a short story in four chapters. The section stays pinned
 * while you scroll: each stretch of scrolling turns to the next chapter, and
 * after the last one the next section slides over. Bars and arrows jump to a
 * chapter. Names and figures are illustrative.
 */

/** Screen heights of scrolling per chapter. Keep in step with `pin` on the About Section. */
export const ABOUT_CHAPTER_SCREENS = 0.75;
const INK = "#000000";
const MOSS = "#365004";
const TOMATO = "#C9402A";

type Chapter = { tag: string; title: string; body: string; visual: React.ReactNode };

function Photo({ src, alt }: { src: string; alt: string }) {
  return <Image quality={90} src={src} alt={alt} fill sizes="(min-width: 1024px) 40vw, 90vw" className="object-cover" />;
}

/** Ch.1 — the agent's offer, on a slip over the harvest */
function OfferVisual() {
  return (
    <div className="relative h-full w-full overflow-hidden rounded-[2rem]">
      <Photo src="/images/photos/ffb-bunch.webp" alt="A freshly cut bunch of palm fruit on the ground" />
      <motion.div
        initial={{ y: 40, rotate: -8, opacity: 0 }}
        animate={{ y: 0, rotate: -4, opacity: 1 }}
        transition={{ delay: 0.3, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="absolute bottom-5 left-5 w-60 rounded-2xl bg-white p-4 text-black shadow-2xl"
      >
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-black/55">Agent&apos;s offer · cash today</p>
        <p className="mt-1 text-3xl font-bold">₦180,000<span className="text-base font-medium">/t</span></p>
        <div className="mt-3 flex items-center justify-between border-t border-dashed border-black/20 pt-2 text-xs">
          <span className="text-black/60">What mills pay</span>
          <span className="font-semibold">₦240,000/t</span>
        </div>
        <motion.p
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 1, type: "spring", stiffness: 260, damping: 14 }}
          className="mt-2 inline-block rounded-full px-2.5 py-1 text-xs font-bold text-white"
          style={{ backgroundColor: TOMATO }}
        >
          ₦60,000 a tonne gone
        </motion.p>
      </motion.div>
    </div>
  );
}

/** Ch.2 — promised oil vs what arrived */
function QualityVisual() {
  const bars = [
    { label: "FFA promised", value: 3, color: MOSS },
    { label: "FFA delivered", value: 9, color: TOMATO },
  ];
  return (
    <div className="relative h-full w-full overflow-hidden rounded-[2rem]">
      <Photo src="/images/photos/palm-oil-spoon.webp" alt="A spoon of red palm oil on palm fruit" />
      <motion.div
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.3, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="absolute inset-x-5 bottom-5 rounded-2xl bg-white p-4 text-black shadow-2xl"
      >
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-black/55">20 drums · paid in full, up front</p>
        <div className="mt-3 grid gap-3">
          {bars.map((b, i) => (
            <div key={b.label}>
              <div className="flex justify-between text-xs font-semibold">
                <span>{b.label}</span>
                <span style={{ color: b.color }}>{b.value}%</span>
              </div>
              <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-black/10">
                <motion.div
                  className="h-full rounded-full"
                  style={{ backgroundColor: b.color }}
                  initial={{ width: 0 }}
                  animate={{ width: `${(b.value / 10) * 100}%` }}
                  transition={{ delay: 0.6 + i * 0.5, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                />
              </div>
            </div>
          ))}
        </div>
        <p className="mt-3 text-xs text-black/65">Water and dye in the drums. The seller stopped picking up.</p>
      </motion.div>
    </div>
  );
}

/** Ch.3 — the chain of hands between farm and factory */
function ChainVisual() {
  const hands = [
    { who: "Farmer", gets: "₦180k" },
    { who: "Agent", gets: "+₦25k" },
    { who: "Middleman", gets: "+₦20k" },
    { who: "Transporter", gets: "+₦15k" },
    { who: "Soap maker", gets: "pays ₦240k" },
  ];
  return (
    <div className="flex h-full w-full flex-col justify-center rounded-[2rem] bg-white p-5 text-black md:p-8 shadow-[0_20px_50px_rgba(0,0,0,0.12)] md:p-8">
      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-black/55">One tonne of palm fruit, farm to factory</p>
      <ol className="mt-3 grid gap-1 md:mt-5 md:gap-2.5">
        {hands.map((h, i) => (
          <motion.li
            key={h.who}
            initial={{ x: -30, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.2 + i * 0.25, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="flex items-center gap-3"
          >
            <span
              className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-bold text-white md:h-10 md:w-10"
              style={{ backgroundColor: i === 0 || i === hands.length - 1 ? MOSS : TOMATO }}
            >
              {i + 1}
            </span>
            <span className="flex-1 border-b border-dashed border-black/15 pb-2 font-semibold">{h.who}</span>
            <span className="pb-2 text-sm font-bold" style={{ color: i === 0 || i === hands.length - 1 ? MOSS : TOMATO }}>{h.gets}</span>
          </motion.li>
        ))}
      </ol>
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.7 }}
        className="mt-5 hidden rounded-2xl bg-black px-4 py-3 text-sm text-white md:block"
      >
        A quarter of the price disappears between the two people who actually need each other.
      </motion.p>
    </div>
  );
}

/** Ch.4 — the same trade on Agritech */
function FixVisual() {
  const steps = [
    { title: "Ngozi lists", note: "ID-checked · ₦230k/t · photos" },
    { title: "Emeka pays into escrow", note: "Money held, not sent" },
    { title: "Fruit delivered, FFA checked", note: "Emeka confirms" },
    { title: "Ngozi is paid", note: "Same day, in full" },
  ];
  return (
    <div className="relative flex h-full w-full flex-col justify-center overflow-hidden rounded-[2rem] p-5 text-[#EDE383] md:p-8" style={{ backgroundColor: MOSS }}>
      <div className="pointer-events-none absolute -right-10 -top-6 hidden h-48 w-48 opacity-90 md:block">
        <Image quality={90} src="/images/products/palm-fruits-loose.webp" alt="" fill sizes="200px" className="object-contain" />
      </div>
      <p className="relative font-mono text-[10px] uppercase tracking-[0.16em] opacity-75">Same trade, on Agritech</p>
      <ol className="relative mt-3 grid gap-2 md:mt-5 md:gap-3">
        {steps.map((s, i) => (
          <motion.li
            key={s.title}
            initial={{ y: 16, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.25 + i * 0.3, duration: 0.5 }}
            className="flex items-start gap-3"
          >
            <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#EDE383] text-[#365004]">
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M5 12l5 5 9-11" /></svg>
            </span>
            <span>
              <span className="block font-semibold">{s.title}</span>
              <span className="text-sm opacity-75">{s.note}</span>
            </span>
          </motion.li>
        ))}
      </ol>
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 1.6, type: "spring", stiffness: 200, damping: 16 }}
        className="relative mt-5 hidden grid-cols-2 gap-2 text-center md:grid"
      >
        <div className="rounded-2xl bg-[#EDE383] p-3 text-[#365004]">
          <p className="text-2xl font-bold">+₦50k</p>
          <p className="text-[11px] font-semibold">more per tonne for Ngozi</p>
        </div>
        <div className="rounded-2xl bg-[#EDE383] p-3 text-[#365004]">
          <p className="text-2xl font-bold">−₦10k</p>
          <p className="text-[11px] font-semibold">less per tonne for Emeka</p>
        </div>
      </motion.div>
    </div>
  );
}

const CHAPTERS: Chapter[] = [
  {
    tag: "5:40am · Owerri, Imo",
    title: "Ngozi's harvest can't wait.",
    body: "Two tonnes of fresh palm fruit, cut before sunrise. By tomorrow the oil starts to spoil. An agent pulls up with cash and names his price. She knows it's low. She takes it anyway, because the alternative is watching it rot.",
    visual: <OfferVisual />,
  },
  {
    tag: "Two weeks later · Aba, Abia",
    title: "Emeka paid for oil he never got.",
    body: "Emeka makes soap for markets across the South East. He paid a new supplier in full for 20 drums of special-grade oil. What arrived was mixed with water and dye. His batch failed. The supplier stopped answering.",
    visual: <QualityVisual />,
  },
  {
    tag: "The same trade",
    title: "Both of them lost.",
    body: "Ngozi grows exactly what Emeka needs. They live a few hours apart. But between them sit agents, middlemen and a lot of trust that keeps breaking. Each hand takes a cut, and nobody guarantees anything.",
    visual: <ChainVisual />,
  },
  {
    tag: "Why we exist",
    title: "So we're building the market they deserve.",
    body: "On Agritech, Ngozi sells straight to Emeka. She's ID-verified and lists her fruit with real quality details. He pays into escrow, so she knows the money is there and he knows it's safe. When the goods arrive as promised, she's paid. Palm first, then every crop Nigeria grows.",
    visual: <FixVisual />,
  },
];

export default function About() {
  const [i, setI] = useState(0);
  const [within, setWithin] = useState(0); // 0..1 through the current chapter
  const ch = CHAPTERS[i];

  // where the About section starts in the page
  const start = () => {
    const el = document.querySelector<HTMLElement>('[data-section-start="about"]');
    return el ? el.getBoundingClientRect().top + window.scrollY : 0;
  };

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const p = (window.scrollY - start()) / (window.innerHeight * ABOUT_CHAPTER_SCREENS);
      const n = Math.max(0, Math.min(CHAPTERS.length - 1, Math.floor(p)));
      setI(n);
      setWithin(p < 0 ? 0 : n === CHAPTERS.length - 1 ? Math.min(1, p - n) : p - n);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  // jump to a chapter by scrolling to it
  const go = (n: number) => {
    const target = Math.max(0, Math.min(CHAPTERS.length - 1, n));
    window.scrollTo({ top: start() + (target + 0.05) * window.innerHeight * ABOUT_CHAPTER_SCREENS, behavior: "smooth" });
  };

  return (
    <div
      className="mx-auto flex h-full max-w-7xl flex-col justify-center px-5 pb-6 pt-20 md:px-10"
      style={{ color: INK }}
    >
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-black/70">
            <span className="h-1.5 w-1.5 rounded-full bg-black" aria-hidden />
            About us · scroll the story
          </p>
          <h2 className="mt-1 font-[family-name:var(--font-display)] text-[clamp(2rem,4.5vw,3.6rem)] uppercase leading-[0.92]">Why Agritech exists.</h2>
        </div>
        <div className="hidden gap-2 sm:flex">
          {([-1, 1] as const).map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => go(i + d)}
              disabled={(d === -1 && i === 0) || (d === 1 && i === CHAPTERS.length - 1)}
              aria-label={d === -1 ? "Previous chapter" : "Next chapter"}
              className="grid h-11 w-11 place-items-center rounded-full bg-black text-[#EDE383] transition hover:scale-105 disabled:opacity-30 disabled:hover:scale-100"
            >
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                {d === -1 ? <path d="M15 5l-7 7 7 7" /> : <path d="M9 5l7 7-7 7" />}
              </svg>
            </button>
          ))}
        </div>
      </div>

      {/* story progress bars */}
      <div className="mt-4 grid grid-cols-4 gap-2" role="tablist" aria-label="Story chapters">
        {CHAPTERS.map((c, n) => (
          <button key={c.title} type="button" role="tab" aria-selected={n === i} aria-label={`Chapter ${n + 1}: ${c.title}`} onClick={() => go(n)} className="group py-2">
            <span className="block h-1.5 overflow-hidden rounded-full bg-black/15">
              <span
                className="block h-full rounded-full bg-black transition-[width] duration-150"
                style={{ width: `${n < i ? 100 : n === i ? Math.max(8, within * 100) : 0}%` }}
              />
            </span>
            <span className={`mt-1.5 hidden text-left text-[11px] font-semibold md:block ${n === i ? "text-black" : "text-black/45"}`}>{c.tag}</span>
          </button>
        ))}
      </div>

      <div className="mt-4 grid min-h-0 flex-1 gap-5 lg:max-h-[62svh] lg:grid-cols-[1fr_1fr] lg:gap-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={`text-${i}`}
            initial={{ y: 24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -16, opacity: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col justify-center"
            role="tabpanel"
          >
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-black/60 md:hidden">{ch.tag}</p>
            <p className="font-mono text-xs font-semibold text-black/50">Chapter {i + 1} of {CHAPTERS.length}</p>
            <h3 className="mt-2 font-[family-name:var(--font-display)] text-[clamp(1.9rem,4vw,3.4rem)] uppercase leading-[0.95]">{ch.title}</h3>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-black/85 md:mt-4 md:text-lg">{ch.body}</p>
            {i === CHAPTERS.length - 1 ? (
              <a href="#join" className="mt-4 inline-flex h-12 w-fit md:mt-6 items-center gap-2 rounded-full bg-black px-6 text-sm font-semibold text-[#EDE383] transition hover:scale-[1.03]">
                Be part of the fix
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M5 12h14M13 6l6 6-6 6" /></svg>
              </a>
            ) : (
              <button type="button" onClick={() => go(i + 1)} className="mt-4 hidden w-fit items-center gap-2 text-sm md:mt-6 md:inline-flex font-semibold underline-offset-4 hover:underline">
                What happened next
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M5 12h14M13 6l6 6-6 6" /></svg>
              </button>
            )}
          </motion.div>
        </AnimatePresence>

        <AnimatePresence mode="wait">
          <motion.div
            key={`visual-${i}`}
            initial={{ scale: 0.96, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.98, opacity: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="relative h-[34svh] min-h-[220px] lg:h-full lg:min-h-[300px]"
          >
            {ch.visual}
          </motion.div>
        </AnimatePresence>
      </div>
      <p className="mt-3 hidden text-[11px] text-black/45 md:block">Ngozi and Emeka are illustrative characters, based on stories common in Nigeria's palm trade. Figures are examples.</p>
    </div>
  );
}
