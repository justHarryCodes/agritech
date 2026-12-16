"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

// Example figures for the landing page only.
const PRODUCTS = {
  PALM_OIL: { name: "Palm oil", grades: { A: 1_650_000, B: 1_540_000, C: 1_380_000 }, gradeLabel: { A: "A · FFA ≤ 3%", B: "B · FFA ≤ 5%", C: "C · Technical" } },
  PALM_FRUIT: { name: "Palm fruit", grades: { A: 240_000, B: 205_000, C: 170_000 }, gradeLabel: { A: "A · Tenera ripe", B: "B · Mixed", C: "C · Under-ripe" } },
} as const;
const DESTINATIONS = [
  { key: "Aba", haul: 0 },
  { key: "Lagos", haul: 38_000 },
  { key: "Kano", haul: 72_000 },
];
const FEE = 0.015;

type P = keyof typeof PRODUCTS;
type G = "A" | "B" | "C";

function Pill({ on, children, onClick }: { on: boolean; children: React.ReactNode; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      className={`h-10 rounded-full border-2 px-4 text-sm font-semibold transition ${on ? "border-[#10170A] bg-[#10170A] text-[#EDE383]" : "border-[#365004]/40 hover:border-[#365004]"}`}
    >
      {children}
    </button>
  );
}

const ng = (n: number) => "₦" + Math.round(n).toLocaleString("en-NG");

/** "Build a deal": interactive example of an escrow-protected order. */
export default function DealBuilder() {
  const [product, setProduct] = useState<P>("PALM_OIL");
  const [grade, setGrade] = useState<G>("A");
  const [tonnes, setTonnes] = useState(10);
  const [dest, setDest] = useState(DESTINATIONS[1]);
  const [locked, setLocked] = useState(false);

  const p = PRODUCTS[product];
  const price = p.grades[grade];
  const goods = price * tonnes;
  const haul = dest.haul * tonnes;
  const total = (goods + haul) * (1 + FEE);
  const reset = () => setLocked(false);

  return (
    <div className="mx-auto grid h-full max-w-7xl items-center gap-8 px-5 pt-20 md:grid-cols-[1.1fr_1fr] md:px-10">
      <div>
        <p className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] opacity-75">
          <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden />
          Order builder · example figures
        </p>
        <h2 className="mt-2 font-[family-name:var(--font-display)] text-[clamp(2.6rem,7vw,5.5rem)] uppercase leading-[0.9]">Build a deal.</h2>

        <div className="mt-5 space-y-4">
          <div>
            <p className="mb-1.5 font-mono text-[10px] uppercase tracking-[0.16em] opacity-70">Product</p>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(PRODUCTS) as P[]).map((k) => (
                <Pill key={k} on={product === k} onClick={() => { setProduct(k); reset(); }}>
                  <span className="flex items-center gap-2">
                    <img src={k === "PALM_OIL" ? "/images/products/jerrycan.webp" : "/images/products/ffb-bunch-cut.webp"} alt="" className="-my-1 h-7 w-7 object-contain" />
                    {PRODUCTS[k].name}
                  </span>
                </Pill>
              ))}
              {["Cassava", "Maize", "Cocoa"].map((c) => (
                <span key={c} className="inline-flex h-10 items-center rounded-full border-2 border-dashed border-current/30 px-4 text-sm font-semibold opacity-40">{c} · soon</span>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-1.5 font-mono text-[10px] uppercase tracking-[0.16em] opacity-70">Grade</p>
            <div className="flex flex-wrap gap-2">
              {(["A", "B", "C"] as G[]).map((g) => <Pill key={g} on={grade === g} onClick={() => { setGrade(g); reset(); }}>{p.gradeLabel[g]}</Pill>)}
            </div>
          </div>
          <div>
            <div className="mb-1.5 flex justify-between font-mono text-[10px] uppercase tracking-[0.16em] opacity-70"><span>Quantity</span><span>{tonnes} t</span></div>
            <input type="range" min={1} max={40} value={tonnes} onChange={(e) => { setTonnes(Number(e.target.value)); reset(); }} className="w-full max-w-md accent-[#365004]" aria-label="Quantity in tonnes" />
          </div>
          <div>
            <p className="mb-1.5 font-mono text-[10px] uppercase tracking-[0.16em] opacity-70">Deliver to</p>
            <div className="flex flex-wrap gap-2">
              {DESTINATIONS.map((d) => <Pill key={d.key} on={dest.key === d.key} onClick={() => { setDest(d); reset(); }}>{d.key}{d.haul === 0 ? " · pickup" : ""}</Pill>)}
            </div>
          </div>
        </div>
      </div>

      <div className="hidden md:block">
        {/* palm bunches or jerrycans pile up with the quantity */}
        <div className="mb-4 flex h-32 flex-wrap-reverse content-start items-end gap-x-1 gap-y-0.5" aria-hidden>
          {Array.from({ length: Math.min(40, tonnes) }).map((_, i) => (
            <motion.img
              key={`${product}-${i}`}
              src={product === "PALM_OIL" ? "/images/products/jerrycan.webp" : "/images/products/ffb-bunch-cut.webp"}
              alt=""
              initial={{ y: -20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: i * 0.01 }}
              className={`block object-contain drop-shadow-[0_3px_3px_rgba(16,23,10,0.3)] ${product === "PALM_OIL" ? "h-9 w-7" : "h-9 w-9"}`}
            />
          ))}
        </div>
        <p className="-mt-2 mb-3 font-mono text-[10px] uppercase tracking-[0.16em] opacity-60">
          1 {product === "PALM_OIL" ? "jerrycan" : "bunch"} = 1 tonne
        </p>
        <div className="rounded-3xl bg-[#10170A] p-6 text-[#EDE383] shadow-[0_20px_50px_rgba(12,22,0,0.4)]">
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] opacity-70">Total · held in escrow</p>
          <motion.p key={Math.round(total)} initial={{ opacity: 0.4, y: 6 }} animate={{ opacity: 1, y: 0 }} className="mt-1 font-[family-name:var(--font-display)] text-[clamp(2.4rem,4vw,3.6rem)] leading-none">{ng(total)}</motion.p>
          <p className="mt-2 text-xs opacity-70">{tonnes} t × {ng(price)} · Grade {grade}{haul ? ` · haulage ${ng(haul)}` : ""} · 1.5% escrow fee</p>
          <div className="mt-5 flex items-center justify-between gap-3">
            <ol className="flex gap-1.5 text-[10px] font-mono uppercase tracking-[0.12em] opacity-75">
              {["Pay", "Held", "Delivered", "Released"].map((s, i) => (
                <li key={s} className={`rounded-full px-2 py-1 ${locked && i < 2 ? "bg-[#8DB63C] text-[#10170A]" : "bg-white/10"}`}>{s}</li>
              ))}
            </ol>
            <AnimatePresence mode="wait" initial={false}>
              <motion.button
                key={locked ? "done" : "lock"}
                type="button"
                onClick={() => setLocked(true)}
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className={`h-12 shrink-0 rounded-full px-5 text-sm font-semibold ${locked ? "bg-[#8DB63C] text-[#10170A]" : "bg-[#EDE383] text-[#10170A]"}`}
              >
                {locked ? "Escrow secured ✓" : "Lock in escrow →"}
              </motion.button>
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* compact total on phones */}
      <div className="rounded-3xl bg-[#10170A] p-5 text-[#EDE383] md:hidden">
        <p className="font-mono text-[10px] uppercase tracking-[0.18em] opacity-70">Total · held in escrow</p>
        <p className="mt-1 font-[family-name:var(--font-display)] text-4xl leading-none">{ng(total)}</p>
        <p className="mt-1 text-xs opacity-70">{tonnes} t × {ng(price)} · Grade {grade}</p>
      </div>
    </div>
  );
}
