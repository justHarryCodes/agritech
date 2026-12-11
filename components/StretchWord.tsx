"use client";

// Anton cap height = 1760 / 2048 units per em
const CAP_RATIO = 0.859375;
const W = 1000;
const H = 500;

type Props = {
  word: string;
  color: string;
  opacity?: number;
};

/**
 * Uppercase word centred in its section, caps stretched to 60% (mobile) or 80% (md+) of the
 * section height and 90% of its width. The SVG is stretched on purpose
 * (preserveAspectRatio="none") so any word fills the same block.
 */
export default function StretchWord({ word, color, opacity = 0.13 }: Props) {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute left-1/2 top-1/2 h-[60%] w-[90%] md:h-[80%] -translate-x-1/2 -translate-y-1/2 select-none"
    >
      <svg
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="none"
        className="h-full w-full"
        style={{ overflow: "visible" }}
      >
        <text
          x={0}
          y={H}
          textLength={W}
          lengthAdjust="spacingAndGlyphs"
          fill={color}
          fillOpacity={opacity}
          style={{
            fontFamily: "var(--font-display), Impact, sans-serif",
            fontSize: H / CAP_RATIO,
            textTransform: "uppercase",
          }}
        >
          {word.toUpperCase()}
        </text>
      </svg>
    </div>
  );
}
