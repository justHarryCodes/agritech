"use client";

import { useRef, useState } from "react";
import { motion, useReducedMotion, type MotionStyle } from "framer-motion";
import StretchWord from "./StretchWord";

type Slide = { bg: string; ink: string; word: string };

const FLAX = "#EDE383";
const MOSS = "#365004";
const TOMATO = "#C9402A";
const CARROT = "#E8871E";
const BEET = "#6E1F3F";
const LEAF = "#8DB63C";

// Flax and moss lead, produce colours play between them.
// Edit this list to reorder, add or swap slides.
const SLIDES: Slide[] = [
  { bg: FLAX, ink: MOSS, word: "Fresh" },
  { bg: MOSS, ink: FLAX, word: "Harvest" },
  { bg: TOMATO, ink: FLAX, word: "Tomato" },
  { bg: FLAX, ink: MOSS, word: "Grains" },
  { bg: CARROT, ink: MOSS, word: "Carrot" },
  { bg: MOSS, ink: FLAX, word: "Organic" },
  { bg: BEET, ink: FLAX, word: "Beetroot" },
  { bg: LEAF, ink: MOSS, word: "Greens" },
];

type Incoming = {
  key: number;
  index: number;
  x: number;
  y: number;
  r: number;
};

type Ring = { id: number; x: number; y: number; color: string };

function Layer({ slide }: { slide: Slide }) {
  return (
    <div
      className="absolute inset-0 overflow-hidden"
      style={{ backgroundColor: slide.bg }}
    >
      <StretchWord word={slide.word} color={slide.ink} />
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
      <Layer slide={current} />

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
