"use client";

import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "framer-motion";
import { BRAND } from "@/lib/site";

/*
 * Animated route: a seller and a buyer at either end, meeting at the
 * Agritech hub in the middle. A truck carries the goods seller → hub → buyer,
 * while the buyer's money goes into escrow at the hub and on to the seller
 * once the goods are delivered.
 *
 * The animation is drawn on fixed coordinates (GEOMETRY below). All names
 * are laid over it as separate text, centred on those points, so renaming
 * the brand, the seller or the buyer never moves or breaks the animation.
 */

// ---- words: change freely ----
const LABELS = {
  hub: BRAND,
  hubNote: "Escrow · checks",
  seller: "Seller",
  sellerNote: "Farmers & mills",
  buyer: "Buyer",
  buyerNote: "Traders, refiners, soap makers",
};

const STEPS = [
  { at: 0, title: "Buyer pays into escrow", note: `Money is held by ${BRAND}, not sent to the seller.` },
  { at: 0.3, title: "Seller dispatches", note: "The truck leaves the farm or mill." },
  { at: 0.55, title: "On the way to the buyer", note: "Tracked, with quality details on record." },
  { at: 0.82, title: "Delivered. Seller paid.", note: "The buyer confirms and the money is released." },
];

// ---- geometry: the animation, independent of the words above ----
// A wide drawing for tablets and desktops, a tall one for phones, so the map
// stays big on every screen. k scales the pins, hub, truck and coins.
type Pt = { x: number; y: number };
type Geo = { name: string; W: number; H: number; k: number; seller: Pt; hub: Pt; buyer: Pt; segA: string; segB: string };
const WIDE: Geo = {
  name: "wide", W: 1200, H: 520, k: 1.55,
  seller: { x: 140, y: 420 }, hub: { x: 600, y: 270 }, buyer: { x: 1060, y: 150 },
  segA: "M140,420 C280,250 420,470 600,270",
  segB: "M600,270 C770,80 880,360 1060,150",
};
const TALL: Geo = {
  name: "tall", W: 400, H: 600, k: 1.45,
  seller: { x: 90, y: 530 }, hub: { x: 200, y: 320 }, buyer: { x: 310, y: 130 },
  segA: "M90,530 C20,430 260,450 200,320",
  segB: "M200,320 C140,200 380,240 310,130",
};
const fullRoute = (g: Geo) => `${g.segA} ${g.segB.replace(/^M[^C]+/, "")}`; // one path, seller → buyer
const CYCLE_S = 10;

const MOSS = "#365004";
const FLAX = "#EDE383";
const LEAF = "#8DB63C";
const CARROT = "#E8871E";

// position in % of the drawing, so labels follow the points at any size
const at = (g: Geo, p: Pt, below = 0) => ({ left: `${(p.x / g.W) * 100}%`, top: `${((p.y + below) / g.H) * 100}%` });

function Pin({ x, y, k, color }: { x: number; y: number; k: number; color: string }) {
  // teardrop pin whose tip sits on (x, y)
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <ellipse cx="0" cy="4" rx="16" ry="5" fill="#000" opacity=".25" />
      <path d="M0 0 C-6 -14 -22 -24 -22 -42 A22 22 0 1 1 22 -42 C22 -24 6 -14 0 0Z" fill={color} />
      <circle cx="0" cy="-42" r="9" fill="#10170A" />
    </g>
  );
}

function Truck() {
  // drawn facing right, centred on the route point; wheels sit on the line
  return (
    <g transform="translate(-34 -38)">
      <g stroke={FLAX} strokeWidth="3" strokeLinecap="round" opacity=".7">
        <path d="M-14 8 H2" />
        <path d="M-22 16 H0" />
        <path d="M-10 24 H2" />
      </g>
      <rect x="4" y="0" width="40" height="28" rx="3" fill={FLAX} />
      <path d="M46 8 H58 L68 18 V28 H46 Z" fill={FLAX} />
      <path d="M50 11 H57 L63 18 H50 Z" fill="#10170A" />
      <circle cx="16" cy="30" r="6" fill="#10170A" stroke={FLAX} strokeWidth="3" />
      <circle cx="58" cy="30" r="6" fill="#10170A" stroke={FLAX} strokeWidth="3" />
      <text x="24" y="19" textAnchor="middle" fontSize="10" fontWeight="700" fill={MOSS}>
        PALM
      </text>
    </g>
  );
}

function Coin() {
  return (
    <g>
      <circle r="15" fill={CARROT} stroke={FLAX} strokeWidth="3" />
      <text y="5" textAnchor="middle" fontSize="15" fontWeight="800" fill="#10170A">
        ₦
      </text>
    </g>
  );
}

export default function RouteMap() {
  const wrap = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const segA = useRef<SVGPathElement>(null);
  const segB = useRef<SVGPathElement>(null);
  const inView = useInView(wrap, { amount: 0.35 });
  const reduce = useReducedMotion();
  const [split, setSplit] = useState(0.5); // share of the route before the hub
  const [phase, setPhase] = useState(0);
  const [geo, setGeo] = useState<Geo | null>(null);

  // wide drawing from the md breakpoint up, tall below it
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const pick = () => setGeo(mq.matches ? WIDE : TALL);
    pick();
    mq.addEventListener("change", pick);
    return () => mq.removeEventListener("change", pick);
  }, []);

  // where the hub falls along the whole route, so the truck stops exactly there
  useEffect(() => {
    const a = segA.current?.getTotalLength() ?? 1;
    const b = segB.current?.getTotalLength() ?? 1;
    setSplit(a / (a + b));
  }, [geo]);

  // keep the step captions in time with the drawing's own clock
  useEffect(() => {
    if (reduce) return;
    const el = svg.current;
    if (!el) return;
    if (!inView) {
      el.pauseAnimations();
      return;
    }
    el.unpauseAnimations();
    let frame = 0;
    const tick = () => {
      const t = (el.getCurrentTime() % CYCLE_S) / CYCLE_S;
      let p = 0;
      STEPS.forEach((s, n) => {
        if (t >= s.at) p = n;
      });
      setPhase((old) => (old === p ? old : p));
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [inView, reduce, geo]);

  const s = split.toFixed(4);
  const dur = `${CYCLE_S}s`;
  const g = geo;

  return (
    <div ref={wrap} className="w-full">
      <div className="relative aspect-[400/600] w-full md:aspect-[1200/520]">
        {g && (
        <svg key={g.name} ref={svg} viewBox={`0 0 ${g.W} ${g.H}`} className="absolute inset-0 h-full w-full overflow-visible" aria-hidden>
          <defs>
            <pattern id="route-dots" width="26" height="26" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="1.6" fill={FLAX} opacity=".14" />
            </pattern>
          </defs>
          <rect width={g.W} height={g.H} rx="28" fill="url(#route-dots)" />

          {/* the two roads, drawn in when the section comes into view */}
          {[
            { d: g.segA, ref: segA, delay: 0 },
            { d: g.segB, ref: segB, delay: 0.5 },
          ].map(({ d, ref, delay }) => (
            <g key={d}>
              <path
                d={d}
                pathLength={1}
                fill="none"
                stroke={FLAX}
                strokeOpacity=".18"
                strokeWidth={14 * g.k}
                strokeLinecap="round"
                strokeDasharray="1 1"
                style={{
                  strokeDashoffset: inView ? 0 : 1,
                  transition: `stroke-dashoffset 1.2s cubic-bezier(0.65,0,0.35,1) ${delay}s`,
                }}
              />
              <path ref={ref} d={d} fill="none" stroke={FLAX} strokeWidth={3 * g.k} strokeDasharray={`${12 * g.k} ${12 * g.k}`} strokeLinecap="round" className="route-march" />
            </g>
          ))}

          {/* hub */}
          <g transform={`translate(${g.hub.x} ${g.hub.y}) scale(${g.k})`}>
            <circle r="34" fill="none" stroke={LEAF} strokeWidth="2" className="route-pulse" />
            <circle r="34" fill="none" stroke={LEAF} strokeWidth="2" className="route-pulse" style={{ animationDelay: "1.2s" }} />
            <circle r="30" fill={LEAF} />
            <circle r="20" fill={MOSS} />
            <path d="M-8 0 l5 6 l11 -13" fill="none" stroke={FLAX} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          </g>

          <Pin x={g.seller.x} y={g.seller.y} k={g.k} color={CARROT} />
          <Pin x={g.buyer.x} y={g.buyer.y} k={g.k} color={FLAX} />

          {/* hidden full route the truck follows */}
          <path id="route-full" d={fullRoute(g)} fill="none" stroke="none" />
          <path id="route-a" d={g.segA} fill="none" stroke="none" />
          <path id="route-b" d={g.segB} fill="none" stroke="none" />

          {reduce ? (
            <g transform={`translate(${g.hub.x} ${g.hub.y - 46 * g.k}) scale(${g.k})`}>
              <Truck />
            </g>
          ) : (
            <>
              {/* money: buyer → hub (escrow), waits, then hub → seller */}
              <g opacity="0">
                <g transform={`scale(${g.k})`}><Coin /></g>
                <animateMotion dur={dur} repeatCount="indefinite" keyPoints="1;0;0" keyTimes="0;0.25;1" calcMode="linear">
                  <mpath href="#route-b" />
                </animateMotion>
                <animate attributeName="opacity" dur={dur} repeatCount="indefinite" values="0;1;1;0;0" keyTimes="0;0.03;0.84;0.85;1" />
              </g>
              <g opacity="0">
                <g transform={`scale(${g.k})`}><Coin /></g>
                <animateMotion dur={dur} repeatCount="indefinite" keyPoints="1;1;0;0" keyTimes="0;0.85;0.97;1" calcMode="linear">
                  <mpath href="#route-a" />
                </animateMotion>
                <animate attributeName="opacity" dur={dur} repeatCount="indefinite" values="0;0;1;1;0" keyTimes="0;0.849;0.85;0.97;1" />
              </g>

              {/* goods: seller → waits at the hub for checks → buyer */}
              <g>
                <g transform={`scale(${g.k})`}><Truck /></g>
                <animateMotion
                  dur={dur}
                  repeatCount="indefinite"
                  keyPoints={`0;0;${s};${s};1;1`}
                  keyTimes="0;0.3;0.45;0.55;0.82;1"
                  calcMode="linear"
                >
                  <mpath href="#route-full" />
                </animateMotion>
              </g>
            </>
          )}
        </svg>
        )}

        {/* words, laid over the drawing: their length never affects the animation */}
        {g && [
          { p: g.hub, title: LABELS.hub, note: LABELS.hubNote, below: 44 * g.k, strong: true },
          { p: g.seller, title: LABELS.seller, note: LABELS.sellerNote, below: 14 },
          { p: g.buyer, title: LABELS.buyer, note: LABELS.buyerNote, below: 14 },
        ].map((l) => (
          <div
            key={l.title + l.note}
            className="pointer-events-none absolute -translate-x-1/2 text-center"
            style={at(g, l.p, l.below)}
          >
            <p className={`whitespace-nowrap font-[family-name:var(--font-display)] uppercase leading-none ${l.strong ? "rounded-full bg-[#EDE383] px-3 py-1 text-[clamp(1.1rem,2.4vw,2rem)] text-[#10170A]" : "text-[clamp(1rem,2vw,1.7rem)] text-[#EDE383]"}`}>
              {l.title}
            </p>
            <p className="mt-1 hidden whitespace-nowrap text-xs text-[#EDE383]/70 md:block md:text-sm">{l.note}</p>
          </div>
        ))}
      </div>

      {/* steps, lit in time with the truck */}
      <ol className="mt-3 grid grid-cols-1 gap-2 md:mt-4 md:grid-cols-4">
        {STEPS.map((st, n) => (
          <li
            key={st.title}
            className={`rounded-2xl border px-3 py-2.5 transition-colors duration-300 md:block md:px-4 md:py-3 ${!reduce && phase === n ? "border-[#8DB63C] bg-[#8DB63C]/15" : `border-[#EDE383]/15 ${reduce && n === 0 ? "" : "hidden"}`}`}
          >
            <p className="text-sm font-semibold text-[#EDE383] md:text-base">
              <span className="mr-1.5 font-mono text-xs opacity-60">0{n + 1}</span>
              {st.title}
            </p>
            <p className="mt-0.5 text-xs text-[#EDE383]/65">{st.note}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
