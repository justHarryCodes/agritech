"use client";

import { motion } from "framer-motion";
import StretchWord from "./StretchWord";

const TONES = {
  flax: { bg: "#EDE383", ink: "#365004" },
  moss: { bg: "#365004", ink: "#EDE383" },
} as const;

type Props = {
  tone: keyof typeof TONES;
  word: string;
  id: string;
  index: number; // stacking order, higher sits on top
};

export default function Section({ tone, word, id, index }: Props) {
  const { bg, ink } = TONES[tone];

  return (
    // Outer wrapper carries the shadow (clip-path would cut a box-shadow,
    // drop-shadow on the wrapper follows the chamfered shape instead).
    <div
      id={id}
      className="sticky top-0 h-screen"
      style={{
        zIndex: index,
        filter:
          "drop-shadow(0 -6px 10px rgba(12,22,0,0.28)) drop-shadow(0 -26px 48px rgba(12,22,0,0.38)) drop-shadow(10px -10px 30px rgba(12,22,0,0.22))",
      }}
    >
      <section
        className="relative h-full w-full overflow-hidden"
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
      </section>
    </div>
  );
}
