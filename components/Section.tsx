"use client";

import { motion } from "framer-motion";
import StretchWord from "./StretchWord";

const TONES = {
  flax: { bg: "#EDE383", ink: "#365004" },
  moss: { bg: "#365004", ink: "#EDE383" },
  ink: { bg: "#10170A", ink: "#EDE383" },
} as const;

type Props = {
  tone: keyof typeof TONES;
  word: string;
  id: string;
  index: number; // stacking order, higher sits on top
  children?: React.ReactNode; // content laid over the stretched word
  /**
   * Extra scroll, in screen heights, during which the section stays pinned
   * before the next one slides over it (used by the About story).
   */
  pin?: number;
};

export default function Section({ tone, word, id, index, children, pin = 0 }: Props) {
  const { bg, ink } = TONES[tone];

  return (
    // Outer wrapper carries the shadow (clip-path would cut a box-shadow,
    // drop-shadow on the wrapper follows the chamfered shape instead).
    <>
    {/* where this section starts in the page flow (sticky boxes report shifted positions) */}
    <div data-section-start={id} aria-hidden />
    <div
      id={id}
      className="sticky"
      style={{
        // pinned sections are taller, and stick with their last screen in view
        height: `${(1 + pin) * 100}svh`,
        top: pin ? `${-pin * 100}svh` : 0,
        zIndex: index,
        filter:
          "drop-shadow(0 -6px 10px rgba(12,22,0,0.28)) drop-shadow(0 -26px 48px rgba(12,22,0,0.38)) drop-shadow(10px -10px 30px rgba(12,22,0,0.22))",
      }}
    >
      <section
        className="sticky top-0 h-svh w-full overflow-hidden"
        style={
          {
            backgroundColor: bg,
            "--c": "clamp(56px, 11vw, 180px)",
            // top-right chamfer: the section underneath shows through the cut
            clipPath:
              "polygon(0 0, calc(100% - var(--c)) 0, 100% var(--c), 100% 100%, 0 100%)",
          } as React.CSSProperties
        }
      >
        <motion.div
          className="absolute inset-0"
          initial={{ y: 70, opacity: 0 }}
          whileInView={{ y: 0, opacity: 1 }}
          viewport={{ amount: 0.4 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        >
          <StretchWord word={word} color={ink} />
        </motion.div>
        {children && (
          <div className="relative z-10 h-full" style={{ color: ink }}>
            {children}
          </div>
        )}
      </section>
    </div>
    </>
  );
}
