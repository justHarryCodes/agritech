"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { BRAND } from "@/lib/site";
import { HERO_PAUSE_SCREENS, INTRO_SCREENS, introEndY } from "@/lib/intro";
import { introSound, SOUND_KEY } from "@/lib/introSound";
import {
  AFRICA_PATH,
  CROP_PINS,
  MAP,
  NIGERIA_CENTER,
  NIGERIA_PATH,
  NIGERIA_TREES,
  TREES,
  project,
} from "@/lib/africa";

/*
 * Cinematic intro laid over the landing page. Scrolling plays it:
 *   welcome → 3D Africa with trees → zoom into Nigeria → what we do
 *   (cards fall and stack) → the curtain splits to reveal the page.
 * The hero waits underneath, pinned, while a spacer provides the scroll.
 * Everything is derived from one progress value, eased every frame, so it
 * plays forwards and backwards smoothly.
 */

const FLAX = "#EDE383";
const MOSS = "#365004";
const INK = "#10170A";

// ---------- maths ----------
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const seg = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));
const bell = (p: number, a: number, b: number, c: number, d: number) => seg(p, a, b) * (1 - seg(p, c, d));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOutBack = (t: number) => {
  const c1 = 1.5;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};
// deterministic "random", so server and client render the same
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// ---------- timeline (progress 0..1) ----------
const T = {
  welcomeOut: [0.015, 0.08],
  photoOut: [0.08, 0.17],
  mapIn: [0.08, 0.15],
  tilt: [0.1, 0.26],
  grow: [0.14, 0.3],
  zoom: [0.3, 0.47],
  lift: [0.33, 0.45],
  nTrees: [0.38, 0.5],
  pins: [0.42, 0.52],
  mapOut: [0.52, 0.58],
  cardsStart: 0.58,
  cardStep: 0.055,
  cardFall: 0.07,
  cardsOut: [0.84, 0.88],
  // the scenes above run on "story time" (scroll progress × STORY); those
  // below use scroll progress directly
  credit: [0.6, 0.64, 0.73, 0.77],
  rwa: [0.76, 0.8, 0.88, 0.91],
  title: [0.9, 0.93],
  seam: [0.92, 0.95],
  split: [0.94, 1],
} as const;
const STORY = 0.84 / 0.6;

const CARDS = [
  {
    tag: "01 · Trade",
    title: "Buy and sell farm produce",
    text: "Verified farmers, mills and buyers. Prices in the open, money held in escrow until delivery.",
    image: "/images/intro/world-spices.webp",
    rot: [-24, -3],
  },
  {
    tag: "02 · Supply chain",
    title: "Move it from farm to factory",
    text: "Haulage, tracking and quality checks at the hub, so what arrives is what was paid for.",
    image: "/images/photos/palm-heap-plantation.webp",
    rot: [20, 2.5],
  },
  {
    tag: "03 · Farmer credit",
    title: "Credit for farmers",
    text: "Loans for inputs, labour and transport, based on what farmers sell here and repaid from their sales.",
    image: "/images/intro/tractor-field.webp",
    rot: [-16, -1.5],
  },
  {
    tag: "04 · RWA tokenization",
    title: "Own a share of real harvests",
    text: "Real-world assets on-chain: stored produce becomes tokens anyone can own, and farmers get paid sooner.",
    image: null,
    rot: [26, 1],
    soon: true,
  },
];

const CAPTIONS = [
  {
    range: [0.13, 0.17, 0.28, 0.32],
    eyebrow: "Chapter 1 · The continent",
    title: "Africa grows more than enough.",
    text: "Too much of it never reaches a fair buyer: lost on the road, sold too cheap, or paid for late.",
  },
  {
    range: [0.34, 0.38, 0.5, 0.54],
    eyebrow: "Chapter 2 · Where we start",
    title: "It starts in Nigeria.",
    text: "Palm oil from Imo, cassava from Benue, maize from Kaduna, rice from Kebbi. One market for all of it.",
  },
  {
    range: [0.58, 0.62, 0.82, 0.86],
    eyebrow: "Chapter 3 · What we do",
    title: "One platform for the whole harvest.",
    text: "Trade it. Move it. Fund the farmer with credit. Own a share of it through RWA tokens.",
  },
];

// ---------- pieces of the map ----------
function Tree({ palm }: { palm?: boolean }) {
  return palm ? (
    <svg viewBox="0 0 40 60" className="absolute bottom-0 left-[-10px] h-[30px] w-[20px] overflow-visible">
      <path d="M21 60 C20 45 19 32 22 20" stroke="#6B4A2A" strokeWidth="3" fill="none" strokeLinecap="round" />
      {[-60, -25, 10, 45, 80, 120, 160].map((a) => (
        <path
          key={a}
          d="M22 20 q 10 -6 20 4"
          stroke={a % 2 ? "#4E8A1E" : "#6BAA2A"}
          strokeWidth="4"
          fill="none"
          strokeLinecap="round"
          transform={`rotate(${a} 22 20)`}
        />
      ))}
      <circle cx="22" cy="21" r="3" fill="#C9402A" />
    </svg>
  ) : (
    <svg viewBox="0 0 40 50" className="absolute bottom-0 left-[-9px] h-[22px] w-[18px] overflow-visible">
      <rect x="18" y="32" width="4" height="18" rx="2" fill="#6B4A2A" />
      <circle cx="20" cy="22" r="14" fill="#3F7A1A" />
      <circle cx="13" cy="27" r="9" fill="#4E8A1E" />
      <circle cx="27" cy="26" r="9" fill="#5E9A24" />
      <circle cx="17" cy="16" r="7" fill="#6BAA2A" />
    </svg>
  );
}

/** a point standing upright on the tilted map (cancels the plane's tilt) */
function Stand({ at, t0, grow, children }: { at: [number, number]; t0: number; grow: string; children: React.ReactNode }) {
  const { x, y } = project(at);
  return (
    <div
      className="absolute h-0 w-0"
      style={{
        left: `${(x / MAP.W) * 100}%`,
        top: `${(y / MAP.H) * 100}%`,
        transformOrigin: "0 0",
        transform: `translateZ(calc(var(--lift-z, 0px) + 1px)) rotateX(calc(var(--tilt) * -1deg)) scale(clamp(0, calc((var(${grow}) - ${t0}) * 7), 1))`,
      }}
    >
      {children}
    </div>
  );
}

function TokenVisual() {
  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_50%_40%,#2B4A0A,#10170A_70%)]">
      <div className="absolute inset-0 opacity-30 [background-image:linear-gradient(#EDE38322_1px,transparent_1px),linear-gradient(90deg,#EDE38322_1px,transparent_1px)] [background-size:18px_18px]" />
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="intro-coin absolute flex h-20 w-20 items-center justify-center rounded-full border-4 border-[#EDE383] bg-[#E8871E] font-[family-name:var(--font-display)] text-3xl text-[#10170A] shadow-[0_10px_30px_rgba(0,0,0,0.5)]"
          style={{ left: `${22 + i * 22}%`, animationDelay: `${i * 0.5}s`, transform: `scale(${1 - Math.abs(i - 1) * 0.25})`, zIndex: 3 - Math.abs(i - 1) }}
        >
          ₦
        </div>
      ))}
      <p className="absolute bottom-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[#EDE383]/70">1 token = 1 kg palm oil (example)</p>
    </div>
  );
}

// ---------- the intro ----------
export default function Intro() {
  const root = useRef<HTMLDivElement>(null);
  const r = useRef<Record<string, HTMLElement | SVGElement | null>>({});
  const set = (k: string) => (el: HTMLElement | SVGElement | null) => {
    r.current[k] = el;
  };
  const [sound, setSound] = useState(false);
  const [done, setDone] = useState(false);

  function toggleSound() {
    const s = introSound();
    if (sound) {
      s.disable();
      setSound(false);
      try {
        localStorage.setItem(SOUND_KEY, "off");
      } catch {}
    } else {
      s.enable();
      setSound(true);
      try {
        localStorage.setItem(SOUND_KEY, "on");
      } catch {}
    }
  }

  function skip() {
    const spacer = document.querySelector<HTMLElement>("[data-intro-spacer]");
    if (spacer) window.scrollTo({ top: introEndY(), behavior: "smooth" });
  }

  useEffect(() => {
    const spacer = document.querySelector<HTMLElement>("[data-intro-spacer]");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const markDone = (v: boolean) => {
      const was = document.documentElement.dataset.introDone === "1";
      document.documentElement.dataset.introDone = v ? "1" : "0";
      if (v && !was) window.dispatchEvent(new Event("intro:done"));
      setDone(v);
    };
    if (!spacer || reduce) {
      markDone(true);
      return;
    }

    const el = r.current;
    const snd = introSound();
    let raw = 0;
    let p = -1; // eased progress, -1 forces the first paint
    let mx = 0, my = 0, tmx = 0, tmy = 0; // pointer, eased
    let frame = 0;
    let lastScene = 0;
    const landed = CARDS.map(() => false);
    const popped = CROP_PINS.map(() => false);
    let swelled = false;

    const read = () => {
      const h = introEndY() || 1;
      raw = clamp01(window.scrollY / h);
    };

    const apply = (P: number) => {
      const p = Math.min(1, P * STORY); // story time for the first scenes
      const style = (k: string, s: Partial<CSSStyleDeclaration>) => {
        const n = el[k];
        if (n) Object.assign(n.style, s);
      };
      const all = (prefix: string, fn: (n: HTMLElement | SVGElement, i: number) => void) => {
        Object.keys(el)
          .filter((k) => k.startsWith(prefix))
          .forEach((k) => el[k] && fn(el[k]!, Number(k.slice(prefix.length))));
      };

      // welcome
      const wOut = seg(p, ...T.welcomeOut);
      style("welcome", { opacity: String(1 - wOut), transform: `translateY(${-60 * wOut}px)` });
      style("cue", { opacity: String(1 - seg(p, 0, 0.03)) });
      const ph = seg(p, 0, 0.17);
      style("photo", {
        opacity: String(1 - seg(p, ...T.photoOut)),
        transform: `translate(${mx * -14}px, ${my * -10}px) scale(${1.08 + 0.75 * ease(ph)})`,
      });
      style("grainsA", { transform: `translate(${mx * 26}px, ${my * 18 - 300 * wOut}px)`, opacity: String(1 - seg(p, 0.04, 0.12)) });
      style("grainsB", { transform: `translate(${mx * -40}px, ${my * -26 - 500 * wOut}px)`, opacity: String(1 - seg(p, 0.04, 0.12)) });

      // map
      const mapOp = seg(p, ...T.mapIn) * (1 - seg(p, ...T.mapOut));
      style("map", { opacity: String(mapOp), visibility: mapOp > 0 ? "visible" : "hidden" });
      const tilt = 56 * ease(seg(p, ...T.tilt));
      const zoom = ease(seg(p, ...T.zoom));
      const exit = seg(p, ...T.mapOut);
      const s = 1 + 2.7 * zoom + 1.8 * exit;
      const dx = (0.5 - NIGERIA_CENTER.x / MAP.W) * 100 * zoom;
      const dy = (0.5 - NIGERIA_CENTER.y / MAP.H) * 100 * zoom;
      const lift = 26 * ease(seg(p, ...T.lift));
      const shift = window.innerWidth >= 768 ? 15 * zoom : 0; // vw
      const drop = window.innerWidth >= 768 ? 0 : 10 * zoom; // svh: below the caption on phones
      style("tilt", { transform: `translate(${shift}vw, ${drop}svh) rotateY(${mx * 6}deg) rotateX(${my * -4}deg)` });
      const plane = el.plane;
      if (plane) {
        plane.style.transform = `rotateX(${tilt}deg) scale3d(${s}, ${s}, ${s}) translate(${dx}%, ${dy}%)`;
        plane.style.setProperty("--tilt", String(tilt));
        plane.style.setProperty("--grow", String(seg(p, ...T.grow)));
        plane.style.setProperty("--ngrow", String(seg(p, ...T.nTrees)));
        plane.style.setProperty("--pins", String(seg(p, ...T.pins)));
      }
      style("africaTop", { filter: `brightness(${1 - 0.45 * zoom}) saturate(${1 - 0.3 * zoom})` });
      all("nl", (n, i) => {
        n.style.transform = `translateZ(${0.6 + (lift * (i + 1)) / 6}px)`;
        n.style.opacity = lift > 0.5 ? "1" : "0";
      });
      style("nTop", { transform: `translateZ(${lift + 0.8}px)` });
      style("nGlow", { opacity: String(seg(p, 0.32, 0.42)) });
      const nTrees = el.nTrees;
      if (nTrees) nTrees.style.setProperty("--lift-z", `${lift}px`);

      // captions
      CAPTIONS.forEach((c, i) => {
        const o = bell(p, ...(c.range as [number, number, number, number]));
        style(`cap${i}`, { opacity: String(o), transform: `translateY(${(1 - o) * 24}px)`, visibility: o > 0 ? "visible" : "hidden" });
      });

      // cards fall in and stack
      const fall = CARDS.map((_, i) => seg(p, T.cardsStart + i * T.cardStep, T.cardsStart + i * T.cardStep + T.cardFall));
      const cardsOut = seg(p, ...T.cardsOut);
      style("cards", { opacity: String(1 - cardsOut), transform: `scale(${1 - 0.08 * cardsOut})` });
      fall.forEach((t, i) => {
        const above = fall.slice(i + 1).reduce((a, v) => a + ease(v), 0);
        const e = easeOutBack(t);
        const [r0, r1] = CARDS[i].rot;
        const y = (1 - e) * -115; // vh
        style(`card${i}`, {
          opacity: t > 0 ? "1" : "0",
          transform: `translateY(calc(${y}vh - ${above * 18}px)) rotate(${r0 + (r1 - r0) * Math.min(1, t * 1.1)}deg) scale(${1 - above * 0.05})`,
        });
      });

      // curtain
      // chapters 4 and 5: farmer credit, RWA tokenization
      (["credit", "rwa"] as const).forEach((k) => {
        const [a, b, c, d] = T[k];
        const o = bell(P, a, b, c, d);
        const n = el[k];
        if (n) {
          n.style.opacity = String(o);
          n.style.visibility = o > 0 ? "visible" : "hidden";
          n.style.transform = `translateY(${(1 - seg(P, a, b)) * 40 - seg(P, c, d) * 40}px)`;
          n.style.setProperty("--sp", String(seg(P, b - 0.01, c - 0.01)));
        }
      });
      const amt = el.creditAmt;
      if (amt) amt.textContent = "₦" + Math.round(1_200_000 * ease(seg(P, T.credit[1] - 0.01, T.credit[1] + 0.06)) / 1000).toLocaleString("en-NG") + ",000";

      const titleOp = seg(P, ...T.title);
      all("final", (n) => {
        n.style.opacity = String(titleOp);
        n.style.transform = `scale(${0.92 + 0.08 * titleOp})`;
      });
      style("seam", { opacity: String(seg(P, ...T.seam) * (1 - seg(P, 0.98, 1))) });
      const split = ease(seg(P, ...T.split));
      style("panelL", { transform: `translateX(${-split * 52}%)` });
      style("panelR", { transform: `translateX(${split * 52}%)` });
      style("ui", { opacity: String(1 - seg(P, 0.9, 0.93)) });
      style("bar", { transform: `scaleX(${P})` });

      // sound cues
      const scene = p < 0.1 ? 0 : p < 0.3 ? 1 : p < 0.56 ? 2 : P < 0.61 ? 3 : P < 0.765 ? 4 : P < 0.9 ? 5 : 6;
      if (scene !== lastScene) {
        snd.whoosh(scene > lastScene);
        lastScene = scene;
      }
      fall.forEach((t, i) => {
        if (t >= 0.9 && !landed[i]) {
          landed[i] = true;
          snd.thud();
        } else if (t < 0.5) landed[i] = false;
      });
      const pinT = seg(p, ...T.pins);
      CROP_PINS.forEach((_, i) => {
        const at = i / CROP_PINS.length;
        if (pinT > at + 0.05 && !popped[i]) {
          popped[i] = true;
          snd.blip(1 + i * 0.12);
        } else if (pinT < at) popped[i] = false;
      });
      if (P >= 0.94 && !swelled) {
        swelled = true;
        snd.swell();
      } else if (P < 0.91) swelled = false;
      snd.ambience(1 - seg(P, 0.91, 1));
    };

    const tick = () => {
      const before = p;
      const target = raw;
      p = p < 0 ? target : p + (target - p) * 0.12;
      if (Math.abs(target - p) < 0.0004) p = target;
      mx += (tmx - mx) * 0.08;
      my += (tmy - my) * 0.08;
      snd.setWind(Math.abs(p - before) * 60);
      apply(p);
      const finished = p >= 0.999;
      if (root.current) {
        root.current.style.visibility = finished ? "hidden" : "visible";
        // once the curtain starts to part, clicks go through to the hero
        root.current.style.pointerEvents = finished || p >= T.split[0] ? "none" : "auto";
      }
      if (finished !== (document.documentElement.dataset.introDone === "1")) markDone(finished);
      const settled = p === target && Math.abs(tmx - mx) < 0.002 && Math.abs(tmy - my) < 0.002;
      frame = settled ? 0 : requestAnimationFrame(tick);
    };
    const wake = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };
    const onScroll = () => {
      read();
      wake();
    };
    const onMove = (e: PointerEvent) => {
      if (raw >= 0.999) return;
      tmx = (e.clientX / window.innerWidth) * 2 - 1;
      tmy = (e.clientY / window.innerHeight) * 2 - 1;
      wake();
    };

    read();
    frame = requestAnimationFrame(tick);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.removeEventListener("pointermove", onMove);
      snd.ambience(0);
    };
  }, []);

  // the two halves of the curtain share one design; each shows its half
  const curtain = (side: "L" | "R") => (
    <div
      ref={set(`panel${side}`)}
      className="absolute inset-0 will-change-transform"
      style={{ clipPath: side === "L" ? "inset(0 50% 0 0)" : "inset(0 0 0 50%)" }}
    >
      <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_45%,#1E3208_0%,#10170A_60%,#070B04_100%)]" />
      <div className="intro-grain absolute inset-0 opacity-[0.07]" />
      <div
        className={`absolute inset-y-0 w-24 ${side === "L" ? "right-1/2 bg-gradient-to-l" : "left-1/2 bg-gradient-to-r"} from-black/50 to-transparent`}
      />
      <div ref={set(`final${side}`)} className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center opacity-0">
        <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-[#EDE383]/70 md:text-xs">Welcome to the market</p>
        <p className="mt-3 font-[family-name:var(--font-display)] text-[clamp(4rem,17vw,15rem)] uppercase leading-[0.8] tracking-tight text-[#EDE383]">
          {BRAND}
        </p>
        <p className="mt-4 max-w-lg text-sm text-[#EDE383]/80 md:text-base">
          Trade · Supply chain · <span className="font-semibold text-[#8DB63C]">Farmer credit</span> · <span className="font-semibold text-[#E8871E]">RWA tokenization</span>
        </p>
      </div>
    </div>
  );

  return (
    <>
      {/* the scroll the intro plays over; the hero stays pinned beneath it */}
      <div data-intro-spacer data-intro aria-hidden style={{ height: `${(INTRO_SCREENS + HERO_PAUSE_SCREENS) * 100}svh` }} />

      <div
        ref={root}
        data-intro
        className="fixed inset-0 z-[90] overflow-hidden text-[#EDE383]"
        aria-hidden={done}
        role="region"
        aria-label={`Welcome to ${BRAND}`}
      >
        {curtain("L")}
        {curtain("R")}
        <div ref={set("seam")} className="pointer-events-none absolute inset-y-0 left-1/2 w-[2px] -translate-x-1/2 bg-[#EDE383] opacity-0 shadow-[0_0_30px_8px_rgba(237,227,131,0.55)]" />

        {/* 1 · welcome: Africa in grains, slowly pushing in */}
        <div ref={set("photo")} className="absolute inset-[-6%] will-change-transform">
          <Image src="/images/intro/africa-grains.webp" alt="" fill priority quality={90} sizes="112vw" className="intro-fade-in object-cover object-[50%_58%]" />
          <div className="absolute inset-0 bg-[radial-gradient(70%_60%_at_50%_55%,transparent,rgba(7,11,4,0.85))]" />
          <div className="absolute inset-0 bg-[#10170A]/35" />
        </div>
        {(["A", "B"] as const).map((layer, li) => (
          <div key={layer} ref={set(`grains${layer}`)} className="pointer-events-none absolute inset-0">
            {Array.from({ length: 14 }).map((_, i) => {
              const k = i + li * 14;
              return (
                <span
                  key={k}
                  className="intro-drift absolute rounded-full"
                  style={{
                    left: `${rnd(k) * 100}%`,
                    top: `${rnd(k + 50) * 100}%`,
                    width: li ? 7 : 4,
                    height: li ? 12 : 7,
                    background: ["#E8871E", FLAX, "#C9402A", "#8DB63C"][k % 4],
                    opacity: li ? 0.75 : 0.45,
                    animationDelay: `${-rnd(k + 9) * 12}s`,
                    animationDuration: `${9 + rnd(k + 3) * 8}s`,
                    transform: `rotate(${rnd(k + 7) * 180}deg)`,
                    filter: li ? "none" : "blur(1px)",
                  }}
                />
              );
            })}
          </div>
        ))}
        <div ref={set("welcome")} className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
          <p className="intro-rise font-mono text-[11px] uppercase tracking-[0.3em] text-[#EDE383]/80 md:text-xs" style={{ animationDelay: "0.2s" }}>
            Welcome to {BRAND}
          </p>
          <h1 className="intro-rise mt-4 max-w-5xl font-[family-name:var(--font-display)] text-[clamp(2.8rem,8.5vw,7.5rem)] uppercase leading-[0.88] tracking-tight" style={{ animationDelay: "0.45s" }}>
            Where Africa&apos;s harvest meets its market.
          </h1>
          <p className="intro-rise mt-5 max-w-xl text-base text-[#EDE383]/85 md:text-lg" style={{ animationDelay: "0.75s" }}>
            Agricultural commerce and supply chain for farmers, processors and buyers, starting with Nigeria&apos;s palm.
          </p>
          <ul className="intro-rise mt-5 flex flex-wrap justify-center gap-2 text-xs font-semibold md:text-sm" style={{ animationDelay: "0.9s" }}>
            <li className="rounded-full border border-[#EDE383]/40 px-3 py-1.5">Trade</li>
            <li className="rounded-full border border-[#EDE383]/40 px-3 py-1.5">Supply chain</li>
            <li className="rounded-full bg-[#8DB63C] px-3 py-1.5 text-[#10170A]">Farmer credit</li>
            <li className="rounded-full bg-[#E8871E] px-3 py-1.5 text-[#10170A]">RWA tokenization</li>
          </ul>
          <div className="intro-rise mt-7 flex flex-wrap items-center justify-center gap-3" style={{ animationDelay: "1s" }}>
            <button
              type="button"
              onClick={toggleSound}
              className="flex h-12 items-center gap-2 rounded-full border-2 border-[#EDE383]/50 px-5 text-sm font-semibold transition hover:border-[#EDE383] hover:bg-[#EDE383]/10"
            >
              <SoundIcon on={sound} /> {sound ? "Sound on" : "Turn sound on"}
            </button>
            <button type="button" onClick={skip} className="h-12 rounded-full bg-[#EDE383] px-6 text-sm font-semibold text-[#10170A] transition hover:scale-[1.03]">
              Go straight to the site →
            </button>
          </div>
        </div>
        <div ref={set("cue")} className="pointer-events-none absolute inset-x-0 bottom-8 flex flex-col items-center gap-2 text-[#EDE383]/80">
          <span className="font-mono text-[10px] uppercase tracking-[0.3em]">Scroll to enter</span>
          <span className="flex h-10 w-6 justify-center rounded-full border-2 border-current pt-2">
            <span className="intro-wheel h-2 w-1 rounded-full bg-current" />
          </span>
        </div>

        {/* 2–3 · 3D Africa, then Nigeria */}
        <div ref={set("map")} className="invisible absolute inset-0 flex items-center justify-center opacity-0 [perspective:1100px]">
          <div ref={set("tilt")} className="[transform-style:preserve-3d]">
            <div
              ref={set("plane")}
              className="relative [transform-style:preserve-3d] will-change-transform"
              style={{ width: "min(88vw, 78svh)", aspectRatio: `${MAP.W} / ${MAP.H}` }}
            >
              {/* ground grid and shadow */}
              <div
                className="absolute inset-[-40%] [background-image:radial-gradient(#EDE38330_1px,transparent_1.5px)] [background-size:22px_22px] [mask-image:radial-gradient(closest-side,black,transparent)]"
                style={{ transform: "translateZ(-22px)" }}
              />
              <div className="absolute inset-[6%] rounded-full bg-black/60 blur-2xl" style={{ transform: "translateZ(-20px)" }} />
              {/* thickness */}
              {Array.from({ length: 7 }).map((_, i) => (
                <svg key={i} viewBox={`0 0 ${MAP.W} ${MAP.H}`} className="absolute inset-0 h-full w-full overflow-visible" style={{ transform: `translateZ(${-(i + 1) * 2.2}px)` }}>
                  <path d={AFRICA_PATH} fill={i < 2 ? "#2E4A0C" : "#1C2E07"} />
                </svg>
              ))}
              {/* surface: desert north, green belt, savannah south */}
              <svg ref={set("africaTop")} viewBox={`0 0 ${MAP.W} ${MAP.H}`} className="absolute inset-0 h-full w-full overflow-visible">
                <defs>
                  <linearGradient id="intro-land" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#D8C27A" />
                    <stop offset="0.28" stopColor="#C9A95A" />
                    <stop offset="0.4" stopColor="#8DB63C" />
                    <stop offset="0.55" stopColor="#4C7A19" />
                    <stop offset="0.8" stopColor="#6E9A2C" />
                    <stop offset="1" stopColor="#A9B85A" />
                  </linearGradient>
                </defs>
                <path d={AFRICA_PATH} fill="url(#intro-land)" stroke={FLAX} strokeOpacity=".55" strokeWidth="1.6" />
              </svg>
              {/* Nigeria rises out of the map */}
              {Array.from({ length: 6 }).map((_, i) => (
                <svg key={i} ref={set(`nl${i}`)} viewBox={`0 0 ${MAP.W} ${MAP.H}`} className="absolute inset-0 h-full w-full overflow-visible">
                  <path d={NIGERIA_PATH} fill="#9C5A14" />
                </svg>
              ))}
              <svg ref={set("nTop")} viewBox={`0 0 ${MAP.W} ${MAP.H}`} className="absolute inset-0 h-full w-full overflow-visible">
                <path d={NIGERIA_PATH} fill="none" stroke={FLAX} strokeOpacity=".7" strokeWidth="1.2" />
                <g ref={set("nGlow")} style={{ opacity: 0 }}>
                  <path d={NIGERIA_PATH} fill="#E8871E" fillOpacity=".55" stroke={FLAX} strokeWidth="2" />
                </g>
              </svg>
              {/* trees on the continent */}
              {TREES.map((t, i) => (
                <Stand key={i} at={t} t0={rnd(i + 200) * 0.85} grow="--grow">
                  <Tree />
                </Stand>
              ))}
              {/* palms and trees on raised Nigeria, then crop pins */}
              <div ref={set("nTrees")} className="absolute inset-0 [transform-style:preserve-3d]">
                {NIGERIA_TREES.map((t, i) => (
                  <Stand key={i} at={t.at} t0={rnd(i + 400) * 0.85} grow="--ngrow">
                    <div className="scale-[0.45] origin-bottom">
                      <Tree palm={t.palm} />
                    </div>
                  </Stand>
                ))}
                {CROP_PINS.map((c, i) => (
                  <Stand key={c.crop} at={c.at} t0={i / CROP_PINS.length} grow="--pins">
                    <div className="absolute bottom-0 left-0 flex -translate-x-1/2 flex-col items-center">
                      <div className="whitespace-nowrap rounded-[2px] bg-[#10170A]/90 px-[2px] py-[1px] text-center leading-none shadow">
                        <p className="font-[family-name:var(--font-display)] text-[3.6px] uppercase text-[#EDE383]">{c.crop}</p>
                        <p className="text-[2.3px] text-[#EDE383]/70">{c.place}{c.soon ? " · soon" : ""}</p>
                      </div>
                      <svg viewBox="0 0 20 28" className="h-[7px] w-[5px]">
                        <path d="M10 28 C7 21 0 16 0 9 A10 10 0 1 1 20 9 C20 16 13 21 10 28Z" fill={c.color} />
                        <circle cx="10" cy="9" r="3.5" fill={INK} />
                      </svg>
                    </div>
                  </Stand>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* 4 · cards fall in and stack */}
        <div ref={set("cards")} className="pointer-events-none absolute inset-0 flex items-end justify-center pb-[8svh] md:items-center md:justify-end md:pb-0 md:pr-[8vw]">
          <div className="relative h-[min(52svh,400px)] w-[min(84vw,380px)]">
            {CARDS.map((c, i) => (
              <div
                key={c.tag}
                ref={set(`card${i}`)}
                className="absolute inset-0 flex flex-col overflow-hidden rounded-[26px] border-2 border-[#EDE383]/25 bg-[#EDE383] text-[#10170A] opacity-0 shadow-[0_30px_60px_rgba(0,0,0,0.55)] will-change-transform"
                style={{ zIndex: i + 1 }}
              >
                <div className="relative h-[46%] shrink-0 overflow-hidden">
                  {c.image ? (
                    <Image src={c.image} alt="" fill quality={90} sizes="380px" className="object-cover" />
                  ) : (
                    <TokenVisual />
                  )}
                  <span className="absolute left-3 top-3 rounded-full bg-[#10170A]/85 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[#EDE383]">
                    {c.tag}
                  </span>
                  {c.soon && (
                    <span className="absolute right-3 top-3 rounded-full bg-[#E8871E] px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[#10170A]">Coming</span>
                  )}
                </div>
                <div className="flex flex-1 flex-col justify-center px-5 py-4">
                  <p className="font-[family-name:var(--font-display)] text-[clamp(1.6rem,3.2vw,2.2rem)] uppercase leading-[0.95] text-[#365004]">{c.title}</p>
                  <p className="mt-2 text-sm leading-snug opacity-80">{c.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 5 · farmer credit */}
        <section ref={set("credit")} className="pointer-events-none invisible absolute inset-0 flex flex-col justify-center gap-6 px-6 opacity-0 md:flex-row md:items-center md:gap-14 md:px-[7vw]">
          <div className="max-w-xl">
            <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-[#8DB63C] md:text-[11px]">Chapter 4 · Farmer credit</p>
            <h2 className="mt-2 font-[family-name:var(--font-display)] text-[clamp(2.3rem,6vw,5.2rem)] uppercase leading-[0.88]">
              Credit for farmers. <span className="text-[#8DB63C]">Repaid from the harvest.</span>
            </h2>
            <p className="mt-3 text-sm text-[#EDE383]/85 md:text-base">
              Every sale on {BRAND} builds a farmer&apos;s record. We turn that record into loans for inputs, labour and transport, and
              repay them automatically from the next sale held in escrow. No collateral hunt, no loan shark.
            </p>
          </div>
          <div className="w-full max-w-[400px] shrink-0 self-center rounded-[26px] bg-[#EDE383] p-5 text-[#10170A] shadow-[0_30px_60px_rgba(0,0,0,0.5)] md:p-6">
            <div className="flex items-center justify-between">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] opacity-60">Credit offer · example</p>
              <span className="rounded-full bg-[#365004] px-2.5 py-1 text-[10px] font-semibold text-[#EDE383]">Approved</span>
            </div>
            <p className="mt-3 text-sm font-semibold">Palm farmer · Imo</p>
            <p className="text-xs opacity-65">12 months of sales on {BRAND}: ₦4,200,000</p>
            <p ref={set("creditAmt")} className="mt-3 font-[family-name:var(--font-display)] text-5xl leading-none text-[#365004]">₦0</p>
            <p className="text-xs opacity-65">working capital available</p>
            <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-[#365004]/15">
              <div className="h-full rounded-full bg-[#8DB63C]" style={{ width: "calc(var(--sp, 0) * 100%)" }} />
            </div>
            <ol className="mt-4 grid grid-cols-4 gap-1.5 text-center text-[10px] font-semibold leading-tight md:text-[11px]">
              {["Sell", "Build a record", "Get credit", "Repaid from sales"].map((st, i) => (
                <li
                  key={st}
                  className="rounded-xl px-1 py-2 transition-colors"
                  style={{
                    background: `color-mix(in srgb, #8DB63C calc(clamp(0, (var(--sp, 0) - ${i * 0.22}) * 8, 1) * 100%), #36500412)`,
                  }}
                >
                  {st}
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* 6 · RWA tokenization */}
        <section ref={set("rwa")} className="pointer-events-none invisible absolute inset-0 flex flex-col justify-center gap-6 px-6 opacity-0 md:flex-row md:items-center md:gap-14 md:px-[7vw]">
          <div className="max-w-xl">
            <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-[#E8871E] md:text-[11px]">Chapter 5 · RWA tokenization · coming</p>
            <h2 className="mt-2 font-[family-name:var(--font-display)] text-[clamp(2.3rem,6vw,5.2rem)] uppercase leading-[0.88]">
              Real harvests. <span className="text-[#E8871E]">Digital shares.</span>
            </h2>
            <p className="mt-3 text-sm text-[#EDE383]/85 md:text-base">
              Real-world assets, tokenized. Palm oil stored in a verified warehouse becomes digital tokens backed one-to-one by the
              produce. Anyone can own a share of a real harvest, and farmers get paid before the oil is sold.
            </p>
          </div>
          <div className="flex w-full max-w-[440px] shrink-0 items-center gap-3 self-center">
            <div className="w-[42%] rounded-[22px] bg-[#EDE383] p-3 text-center text-[#10170A] shadow-[0_20px_40px_rgba(0,0,0,0.45)]">
              <div className="relative mx-auto h-20 w-full md:h-24">
                <Image src="/images/products/jerrycan.webp" alt="" fill sizes="120px" className="object-contain" />
              </div>
              <p className="mt-2 text-xs font-semibold">10 t palm oil</p>
              <p className="text-[10px] opacity-65">Warehouse receipt · verified</p>
            </div>
            <svg viewBox="0 0 40 20" className="w-8 shrink-0 text-[#E8871E] md:w-10" aria-hidden>
              <path d="M0 10h32M26 3l8 7-8 7" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <div className="flex-1 rounded-[22px] border-2 border-[#E8871E]/60 bg-[#10170A]/70 p-3">
              <div className="grid grid-cols-4 gap-1.5">
                {Array.from({ length: 12 }).map((_, i) => (
                  <span
                    key={i}
                    className="flex aspect-square items-center justify-center rounded-full border-2 border-[#EDE383] bg-[#E8871E] text-[11px] font-bold text-[#10170A]"
                    style={{ transform: `scale(clamp(0, calc((var(--sp, 0) - ${(i / 12) * 0.6}) * 9), 1))` }}
                  >
                    ₦
                  </span>
                ))}
              </div>
              <p className="mt-2 text-center text-[11px] font-semibold text-[#EDE383]">10,000 tokens</p>
              <p className="text-center text-[10px] text-[#EDE383]/65">1 token = 1 kg of real oil</p>
            </div>
          </div>
        </section>

        {/* chapter captions */}
        {CAPTIONS.map((c, i) => (
          <div
            key={c.title}
            ref={set(`cap${i}`)}
            className="pointer-events-none invisible absolute inset-x-0 top-[13svh] px-6 opacity-0 md:inset-x-auto md:left-[6vw] md:top-1/2 md:max-w-md md:-translate-y-1/2 md:px-0"
          >
            <div className="rounded-3xl bg-[#10170A]/55 p-5 backdrop-blur-md md:bg-transparent md:p-0 md:backdrop-blur-0">
              <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-[#EDE383]/70 md:text-[11px]">{c.eyebrow}</p>
              <p className="mt-2 font-[family-name:var(--font-display)] text-[clamp(2.1rem,5vw,4.4rem)] uppercase leading-[0.9] [text-shadow:0_4px_30px_rgba(0,0,0,0.6)]">{c.title}</p>
              <p className="mt-3 text-sm text-[#EDE383]/85 md:text-base">{c.text}</p>
            </div>
          </div>
        ))}

        {/* controls */}
        <div ref={set("ui")}>
          <button
            type="button"
            onClick={toggleSound}
            aria-pressed={sound}
            aria-label={sound ? "Turn sound off" : "Turn sound on"}
            className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full border border-[#EDE383]/40 bg-[#10170A]/50 backdrop-blur transition hover:border-[#EDE383] md:right-6 md:top-6"
          >
            <SoundIcon on={sound} />
          </button>
          <button
            type="button"
            onClick={skip}
            className="absolute bottom-5 right-4 rounded-full border border-[#EDE383]/40 bg-[#10170A]/50 px-4 py-2 text-xs font-semibold backdrop-blur transition hover:border-[#EDE383] md:bottom-7 md:right-6"
          >
            Skip intro →
          </button>
          <p className="absolute left-4 top-5 font-[family-name:var(--font-display)] text-lg uppercase tracking-wide md:left-6 md:top-7">{BRAND}</p>
          <div className="absolute inset-x-0 bottom-0 h-[3px] bg-[#EDE383]/15">
            <div ref={set("bar")} className="h-full origin-left bg-[#EDE383]" style={{ transform: "scaleX(0)" }} />
          </div>
        </div>
      </div>
    </>
  );
}

function SoundIcon({ on }: { on: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor" stroke="none" />
      {on ? (
        <>
          <path d="M16 9a4 4 0 0 1 0 6" />
          <path d="M18.5 6.5a8 8 0 0 1 0 11" />
        </>
      ) : (
        <path d="M17 9l5 6M22 9l-5 6" />
      )}
    </svg>
  );
}
