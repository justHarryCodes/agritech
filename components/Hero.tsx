"use client";

import { useRef, useState } from "react";
import { motion, useReducedMotion, type MotionStyle } from "framer-motion";
import Image from "next/image";
import StretchWord from "./StretchWord";
import { WAITLIST_URL } from "@/lib/site";

type Slide = {
  bg: string;
  ink: string; // big background word, buttons and arrows
  /** headline, paragraph and card text; near-black on light slides for readability */
  text?: string;
  word: string;
  image: string; // cut-out in /public/images/products
  /** pin the image to the very top edge, larger (for the oil pouring from above) */
  fromTop?: boolean;
  /** rotate the image a little, in degrees */
  tilt?: number;
  headline: [string, string];
  /** live slides carry an example listing card; coming-soon slides a teaser */
  card:
    | { soon: false; product: string; spec: string; price: string; unit: string; grade: string; volume: string; place: string }
    | { soon: true; product: string; note: string };
};

const FLAX = "#EDE383";
const MOSS = "#365004";
const CARROT = "#E8871E";
const BEET = "#6E1F3F";
const LEAF = "#8DB63C";
const SAND = "#D9B97A";
const BLACK = "#10170A";

// Live palm slides first, then crops that are coming soon.
// Edit this list to reorder, add or swap slides. Prices are example figures.
const SLIDES: Slide[] = [
  {
    bg: FLAX, ink: MOSS, text: BLACK, word: "Palm Oil", image: "/images/products/palm-oil-drip.webp", fromTop: true,
    headline: ["Nigeria's palm oil,", "sold direct."],
    card: { soon: false, product: "Palm oil", spec: "Special · FFA 2.8%", price: "₦1,650,000", unit: "t", grade: "A", volume: "20 t ready", place: "Edo" },
  },
  {
    bg: MOSS, ink: FLAX, word: "Palm Fruit", image: "/images/products/ffb-hero.webp", tilt: -8,
    headline: ["Palm fruit,", "farm direct."],
    card: { soon: false, product: "Palm fruit", spec: "Tenera FFB · 92% ripe", price: "₦240,000", unit: "t", grade: "A", volume: "60 t ready", place: "Imo" },
  },
  {
    bg: CARROT, ink: MOSS, text: BLACK, word: "Cassava", image: "/images/products/cassava-basket.webp",
    headline: ["Cassava is", "coming soon."],
    card: { soon: true, product: "Cassava", note: "Tubers from Ogun, Oyo and Benue. Join the waitlist to trade it first." },
  },
  {
    bg: LEAF, ink: MOSS, text: BLACK, word: "Maize", image: "/images/products/maize-cobs.webp",
    headline: ["Maize is", "coming soon."],
    card: { soon: true, product: "Maize", note: "Yellow and white maize from Kaduna, Niger and Kano. Join the waitlist to trade it first." },
  },
  {
    bg: SAND, ink: MOSS, text: BLACK, word: "Rice", image: "/images/products/rice-sack.webp",
    headline: ["Rice is", "coming soon."],
    card: { soon: true, product: "Rice", note: "Paddy and milled rice from Kebbi, Ebonyi and Niger. Join the waitlist to trade it first." },
  },
  {
    bg: BEET, ink: FLAX, word: "Cocoa", image: "/images/products/cocoa-pod.webp",
    headline: ["Cocoa is", "coming soon."],
    card: { soon: true, product: "Cocoa", note: "Dried beans from Ondo, Cross River and Osun. Join the waitlist to trade it first." },
  },
];

type Incoming = {
  key: number;
  index: number;
  x: number;
  y: number;
  r: number;
};

type Ring = { id: number; x: number; y: number; color: string };

function Layer({ slide, priority }: { slide: Slide; priority?: boolean }) {
  return (
    <div
      className="absolute inset-0 overflow-hidden"
      style={{ backgroundColor: slide.bg }}
    >
      <StretchWord word={slide.word} color={slide.ink} />
      {/* product, floating in the middle of the slide */}
      <div
        className={
          slide.fromTop
            ? // starts at the very top of the page, behind the navbar
              "pointer-events-none absolute left-1/2 top-0 h-[44svh] w-[80vw] -translate-x-1/2 md:h-[58svh] lg:left-[54%] lg:h-[90svh] lg:w-[40vw]"
            : "pointer-events-none absolute left-1/2 top-[11svh] h-[31svh] w-[74vw] -translate-x-1/2 md:top-[13svh] md:h-[42svh] lg:left-[54%] lg:top-1/2 lg:h-[58svh] lg:w-[32vw] lg:-translate-y-1/2"
        }
      >
        <div className="relative h-full w-full" style={slide.tilt ? { transform: `rotate(${slide.tilt}deg)` } : undefined}>
          <Image quality={90}
            key={slide.image}
            src={slide.image}
            alt=""
            fill
            priority={priority}
            sizes={slide.fromTop ? "(min-width: 1024px) 40vw, 80vw" : "(min-width: 1024px) 32vw, 78vw"}
            className={`object-contain drop-shadow-[0_30px_40px_rgba(12,22,0,0.35)] ${slide.fromTop ? "object-top" : ""}`}
          />
        </div>
      </div>
    </div>
  );
}

function Chevron({ dir }: { dir: 1 | -1 }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="26"
      height="26"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {dir === -1 ? <path d="M15 5l-7 7 7 7" /> : <path d="M9 5l7 7-7 7" />}
    </svg>
  );
}

export default function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [incoming, setIncoming] = useState<Incoming | null>(null);
  const [rings, setRings] = useState<Ring[]>([]);

  const current = SLIDES[index];

  function go(dir: 1 | -1, e: React.MouseEvent<HTMLButtonElement>) {
    if (incoming || !ref.current) return;

    const hero = ref.current.getBoundingClientRect();
    const btn = e.currentTarget.getBoundingClientRect();
    const x = btn.left - hero.left + btn.width / 2;
    const y = btn.top - hero.top + btn.height / 2;
    const r = Math.hypot(
      Math.max(x, hero.width - x),
      Math.max(y, hero.height - y)
    );
    const next = (index + dir + SLIDES.length) % SLIDES.length;

    setIncoming({ key: Date.now(), index: next, x, y, r });

    // two soft rings pulsing out from the button
    const stamp = Date.now();
    setRings((prev) => [
      ...prev,
      { id: stamp, x, y, color: SLIDES[next].bg },
      { id: stamp + 1, x, y, color: SLIDES[next].bg },
    ]);
  }

  const duration = reduce ? 0.01 : 0.95;

  return (
    <section
      ref={ref}
      id="hero"
      className="sticky top-0 h-svh overflow-hidden"
      style={{ zIndex: 0 }}
    >
      {/* settled background */}
      <Layer slide={current} priority={index === 0} />

      {/* incoming background, revealed as an expanding circle from the button */}
      {incoming && (
        <motion.div
          key={incoming.key}
          className="absolute inset-0"
          initial={{ clipPath: `circle(0px at ${incoming.x}px ${incoming.y}px)` }}
          animate={{
            clipPath: `circle(${incoming.r}px at ${incoming.x}px ${incoming.y}px)`,
          }}
          transition={{ duration, ease: [0.65, 0, 0.35, 1] }}
          onAnimationComplete={() => {
            setIndex(incoming.index);
            setIncoming(null);
          }}
        >
          <Layer slide={SLIDES[incoming.index]} />
        </motion.div>
      )}

      {/* button ripple rings */}
      {!reduce &&
        rings.map((ring, i) => (
          <motion.span
            key={ring.id}
            aria-hidden
            className="pointer-events-none absolute rounded-full border-2"
            style={{
              left: ring.x,
              top: ring.y,
              width: 80,
              height: 80,
              marginLeft: -40,
              marginTop: -40,
              borderColor: ring.color,
            }}
            initial={{ scale: 0.6, opacity: 0.7 }}
            animate={{ scale: 9, opacity: 0 }}
            transition={{
              duration: 1.3,
              delay: (i % 2) * 0.18,
              ease: "easeOut",
            }}
            onAnimationComplete={() =>
              setRings((prev) => prev.filter((r) => r.id !== ring.id))
            }
          />
        ))}

      {/* headline + example listing card, colours follow the settled slide */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-[calc(10svh+5.5rem)] z-10 mx-auto flex max-w-7xl flex-col gap-5 px-5 transition-colors duration-500 md:bottom-[7.5rem] md:px-10 lg:bottom-12 lg:flex-row lg:items-end lg:justify-between"
        style={{ color: current.text ?? current.ink }}
      >
        <div className="max-w-md lg:max-w-[min(34rem,40vw)]">
          <p className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] opacity-80">
            <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden />
            N°{String(index + 1).padStart(2, "0")} — {current.word}
            {current.card.soon && (
              <span className="ml-1 rounded-full border border-current px-2 py-0.5 text-[9px] tracking-[0.14em]">Coming soon</span>
            )}
          </p>
          <h1 className="mt-2 font-[family-name:var(--font-display)] text-[clamp(2.4rem,4.6vw,4.4rem)] uppercase leading-[0.92]">
            {current.headline[0]}
            <br />
            {current.headline[1]}
          </h1>
          <p className="mt-3 hidden text-sm opacity-80 sm:block md:text-base">
            Verified farmers and mills. Verified buyers. Escrow on every
            trade, from Edo to Aba.
          </p>
          <a
            href={WAITLIST_URL}
            className="pointer-events-auto mt-5 hidden h-12 items-center gap-2 rounded-full px-6 text-sm font-semibold transition-transform duration-300 hover:scale-[1.04] lg:inline-flex"
            style={{ backgroundColor: current.ink, color: current.bg }}
          >
            Join the waitlist
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M5 12h14M13 6l6 6-6 6" /></svg>
          </a>
        </div>

        <div
          className="w-full max-w-[400px] rounded-3xl border-2 p-5 backdrop-blur-md md:p-6"
          style={{ borderColor: `${current.text ?? current.ink}40`, backgroundColor: `${current.bg}cc` }}
          aria-label={current.card.soon ? `${current.card.product}, coming soon` : "Example listing"}
        >
          {current.card.soon ? (
            <>
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] opacity-75">
                {current.card.product} · Next on the market
              </p>
              <p className="mt-1 font-[family-name:var(--font-display)] text-5xl uppercase leading-none md:text-6xl">Coming soon</p>
              <p className="mt-2 text-xs opacity-85">{current.card.note}</p>
              <a href={WAITLIST_URL} className="pointer-events-auto mt-3 inline-flex items-center gap-1.5 text-xs font-semibold underline-offset-4 hover:underline">
                Get notified
                <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M5 12h14M13 6l6 6-6 6" /></svg>
              </a>
            </>
          ) : (
            <>
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] opacity-75">
                {current.card.product} · {current.card.spec}
              </p>
              <p className="mt-2 font-[family-name:var(--font-display)] text-5xl leading-none md:text-6xl">
                {current.card.price}
                <span className="text-2xl">/{current.card.unit}</span>
              </p>
              <div className="mt-2 flex items-center justify-between text-xs opacity-85">
                <span>Grade {current.card.grade} · {current.card.volume}</span>
                <span>{current.card.place}</span>
              </div>
              <div className="mt-3 flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-xs font-medium">
                  <span className="h-2 w-2 rounded-full bg-current" aria-hidden />
                  Seller ID verified
                </span>
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] opacity-75">Escrow on</span>
              </div>
            </>
          )}
        </div>
      </div>

      {/* carousel buttons, paired at the bottom of the carousel */}
      <div className="absolute bottom-[10svh] left-1/2 z-20 flex -translate-x-1/2 gap-2.5 md:bottom-10">
        {([-1, 1] as const).map((dir) => (
          <motion.button
            key={dir}
            type="button"
            aria-label={dir === -1 ? "Previous slide" : "Next slide"}
            onClick={(e) => go(dir, e)}
            whileTap={{ scale: 0.9 }}
            whileHover={{ scale: 1.06 }}
            className="flex h-14 w-14 items-center justify-center rounded-full outline-none transition-colors duration-500 focus-visible:ring-4 focus-visible:ring-offset-2 md:h-16 md:w-16"
            style={
              {
                backgroundColor: current.ink,
                color: current.bg,
                "--tw-ring-color": current.ink,
                "--tw-ring-offset-color": current.bg,
              } as MotionStyle
            }
          >
            <Chevron dir={dir} />
          </motion.button>
        ))}
      </div>
    </section>
  );
}
