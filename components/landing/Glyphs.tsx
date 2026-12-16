/** Flat crop illustrations used on the landing cards. */
export function PalmGlyph({ product, className = "" }: { product: string; className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden>
      {product === "PALM_OIL" && (
        <>
          {[[30, 72], [50, 78], [70, 72], [40, 57], [60, 57], [50, 42]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="11" fill="#E8871E" stroke="#C9402A" strokeWidth="3" />
          ))}
          <path d="M50 4c-8 12-14 19-14 26a14 14 0 0 0 28 0c0-7-6-14-14-26Z" fill="#EDE383" stroke="#E8871E" strokeWidth="3" />
        </>
      )}
      {product === "PALM_FRUIT" && (
        <>
          <ellipse cx="50" cy="58" rx="34" ry="30" fill="#6E1F3F" />
          {[[32, 48], [50, 42], [68, 48], [38, 64], [56, 62], [72, 66], [48, 78], [28, 66]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="9" fill={i % 3 === 0 ? "#E8871E" : "#EDE383"} stroke="#10170A" strokeOpacity=".25" strokeWidth="2" />
          ))}
          <path d="M50 28c0-12 6-20 14-22" stroke="#365004" strokeWidth="5" fill="none" strokeLinecap="round" />
        </>
      )}
      {product === "CASSAVA" && (
        <>
          <path d="M22 82C40 60 62 34 80 18c4 4 4 9 0 14C64 52 44 72 26 86c-3 0-5-2-4-4Z" fill="#6B4226" />
          <ellipse cx="80" cy="20" rx="6" ry="8" fill="#F8F4D8" transform="rotate(40 80 20)" />
        </>
      )}
      {product === "MAIZE" && (
        <>
          <path d="M30 88c-6-20 4-46 20-62 16 16 26 42 20 62Z" fill="#365004" opacity=".8" />
          <ellipse cx="50" cy="50" rx="14" ry="30" fill="#E8C33A" stroke="#E8871E" strokeWidth="2" />
          {[30, 40, 50, 60, 70].map((y) => <line key={y} x1="38" x2="62" y1={y} y2={y} stroke="#E8871E" strokeWidth="2" opacity=".7" />)}
        </>
      )}
      {product === "RICE" && (
        <>
          <path d="M50 92V30" stroke="#365004" strokeWidth="4" />
          {[24, 36, 48, 60].map((y, i) => (
            <g key={y}>
              <ellipse cx={i % 2 ? 60 : 40} cy={y} rx="7" ry="11" fill="#F8F4D8" transform={`rotate(${i % 2 ? 35 : -35} ${i % 2 ? 60 : 40} ${y})`} />
            </g>
          ))}
        </>
      )}
    </svg>
  );
}
