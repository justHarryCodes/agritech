"use client";

import { introEndY } from "@/lib/intro";
import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
} from "framer-motion";
import Logo from "./Logo";
import { skipHScroll } from "./landing/HorizontalScrollLock";
import { BRAND, NAV, WAITLIST_URL } from "@/lib/site";

// Where each section starts in the page. Sections are sticky cards of
// different lengths, so read the markers Section leaves in the page flow.
function sectionTop(id: string) {
  const el = document.querySelector<HTMLElement>(`[data-section-start="${id}"]`);
  return el ? el.getBoundingClientRect().top + window.scrollY : 0;
}

function goTo(index: number) {
  const id = NAV[index - 1]?.id;
  const top = id ? sectionTop(id) : 0;
  skipHScroll(top); // jump straight there, past any sideways rows
  window.scrollTo({ top, behavior: "smooth" });
}

const GLASS_DARK =
  "bg-[#365004]/60 text-[#EDE383] border border-[#EDE383]/25 backdrop-blur-xl backdrop-saturate-150 shadow-[0_10px_34px_rgba(12,22,0,0.35),inset_0_1px_0_rgba(255,255,255,0.18)]";
const GLASS_LIGHT =
  "bg-[#EDE383]/80 text-[#365004] border border-[#365004]/30 backdrop-blur-xl backdrop-saturate-150 shadow-[0_10px_34px_rgba(12,22,0,0.3),inset_0_1px_0_rgba(255,255,255,0.55)]";

export default function Navbar({ appHref }: { appHref?: string }) {
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [active, setActive] = useState(0); // 0 = hero, 1..n = sections
  const lastY = useRef(0);
  const rootRef = useRef<HTMLElement>(null);
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, "change", (y) => {
    const probe = y + window.innerHeight / 2;
    let current = 0;
    NAV.forEach((item, i) => {
      if (sectionTop(item.id) <= probe) current = i + 1;
    });
    setActive(current);
    const delta = y - lastY.current;
    if (y < 120) setHidden(false); // always visible at the top
    else if (delta > 6 && !open) setHidden(true); // scrolling down hides
    else if (delta < -6) setHidden(false); // scrolling up reveals
    lastY.current = y;
  });

  // close mobile menu on Escape or outside click
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  function onLink(e: React.MouseEvent, i: number) {
    e.preventDefault();
    setOpen(false);
    goTo(i + 1);
  }

  return (
    <motion.header
      ref={rootRef}
      className="fixed inset-x-0 top-0 z-50 px-3 pt-3 md:px-6 md:pt-5"
      animate={{ y: hidden ? "-140%" : 0 }}
      transition={{ type: "spring", stiffness: 260, damping: 30 }}
    >
      <div className="mx-auto flex max-w-7xl items-start justify-between gap-3">
        {/* left glass group: logo + menu */}
        <div
          className={`overflow-hidden transition-[min-width] duration-300 md:min-w-0 ${GLASS_DARK} ${
            open ? "min-w-[min(260px,calc(100vw-9.5rem))]" : ""
          }`}
          style={{ borderRadius: 28 }}
        >
          <div className="flex h-12 items-center justify-between gap-2 pl-3 pr-1.5 md:h-14 md:gap-4 md:pl-4 md:pr-2">
            <a
              href="#"
              onClick={(e) => {
                e.preventDefault();
                setOpen(false);
                // "home" is the landing page itself, just past the intro
                const top = introEndY();
                skipHScroll(top);
                window.scrollTo({ top, behavior: "smooth" });
              }}
              className="flex items-center gap-2 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-[#EDE383]"
              aria-label={`${BRAND} home`}
            >
              <Logo />
              <span className="font-[family-name:var(--font-display)] text-lg tracking-wide">
                {BRAND}
              </span>
            </a>

            {/* desktop menu */}
            <nav className="hidden items-center md:flex" aria-label="Main">
              {NAV.map((item, i) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(e) => onLink(e, i)}
                  className="relative rounded-full px-4 py-2 text-sm font-medium outline-none transition-opacity hover:opacity-80 focus-visible:ring-2 focus-visible:ring-[#EDE383]"
                >
                  {active === i + 1 && (
                    <motion.span
                      layoutId="nav-active"
                      className="absolute inset-0 rounded-full border border-[#EDE383]/30 bg-[#EDE383]/20"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    />
                  )}
                  <span className="relative">{item.label}</span>
                </a>
              ))}
            </nav>

            {/* mobile toggle */}
            <button
              type="button"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              onClick={() => setOpen((v) => !v)}
              className="flex h-9 w-9 items-center justify-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-[#EDE383] md:hidden"
            >
              <span className="relative block h-3 w-5">
                <motion.span
                  className="absolute left-0 top-0 h-0.5 w-5 rounded bg-current"
                  animate={open ? { y: 5, rotate: 45 } : { y: 0, rotate: 0 }}
                />
                <motion.span
                  className="absolute bottom-0 left-0 h-0.5 w-5 rounded bg-current"
                  animate={open ? { y: -5, rotate: -45 } : { y: 0, rotate: 0 }}
                />
              </span>
            </button>
          </div>

          {/* mobile dropdown, grows out of the same glass */}
          <AnimatePresence initial={false}>
            {open && (
              <motion.nav
                aria-label="Mobile"
                className="overflow-hidden md:hidden"
                // max-height, not height "auto": measuring "auto" makes the
                // animation library reset the scroll position, which would
                // cancel the smooth scroll a menu link starts as it closes
                initial={{ maxHeight: 0, opacity: 0 }}
                animate={{ maxHeight: 420, opacity: 1 }}
                exit={{ maxHeight: 0, opacity: 0 }}
                transition={{ type: "spring", stiffness: 300, damping: 32 }}
              >
                <ul className="flex flex-col gap-1 px-2 pb-2 pt-1">
                  {NAV.map((item, i) => (
                    <motion.li
                      key={item.id}
                      initial={{ x: -12, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      transition={{ delay: 0.05 + i * 0.05 }}
                    >
                      <a
                        href={`#${item.id}`}
                        onClick={(e) => onLink(e, i)}
                        className={`block rounded-2xl px-4 py-3 text-base font-medium ${
                          active === i + 1 ? "bg-[#EDE383]/20" : ""
                        }`}
                      >
                        {item.label}
                      </a>
                    </motion.li>
                  ))}
                </ul>
              </motion.nav>
            )}
          </AnimatePresence>
        </div>

        {/* right glass group: call to action */}
        <div className="flex shrink-0 items-start gap-2">
        {appHref && (
          <a
            href={appHref}
            className={`hidden h-12 items-center rounded-full px-4 text-sm font-semibold sm:flex md:h-14 md:px-6 md:text-base ${GLASS_DARK}`}
          >
            Open app
          </a>
        )}
        <motion.a
          href={WAITLIST_URL}
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
          className={`group flex h-12 shrink-0 items-center gap-2 rounded-full px-4 text-sm font-semibold outline-none focus-visible:ring-2 focus-visible:ring-[#365004] md:h-14 md:px-6 md:text-base ${GLASS_LIGHT}`}
        >
          Join waitlist
          <svg
            viewBox="0 0 24 24"
            width="16"
            height="16"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
            className="hidden transition-transform duration-300 group-hover:translate-x-1 sm:block"
          >
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </motion.a>
        </div>
      </div>
    </motion.header>
  );
}
