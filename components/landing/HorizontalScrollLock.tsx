"use client";

import { useEffect } from "react";

/**
 * Rows marked `data-hscroll` scroll sideways before the page moves on.
 *
 * When a section reaches the top of the screen and one of its rows still has
 * cards hidden off to the side, vertical scrolling (wheel, touch, keys or a
 * fling) moves the row across first. When every row in the section has reached
 * its end, the page carries on to the next section. Scrolling back up reverses
 * it: the rows slide back before the page moves up.
 *
 * Rows only take part while they actually overflow, so on wide screens where
 * they are grids nothing changes. Navbar jumps skip it until they arrive
 * (see `skipHScroll`).
 */

// A navbar jump turns this off until the page arrives where it was going
// (or the visitor takes over by touching or scrolling, or MAX_SKIP_MS passes).
const MAX_SKIP_MS = 8000;
let skipTarget: number | null = null;
let skipStarted = 0;

/** Let a programmatic scroll to `targetY` (e.g. a navbar link) pass straight through. */
export function skipHScroll(targetY: number) {
  skipTarget = targetY;
  skipStarted = Date.now();
}

function isSkipping(y = window.scrollY) {
  if (skipTarget === null) return false;
  const maxY = document.documentElement.scrollHeight - window.innerHeight;
  const arrived = Math.abs(y - Math.min(skipTarget, maxY)) < 3;
  if (arrived || Date.now() - skipStarted > MAX_SKIP_MS) {
    skipTarget = null;
    return false;
  }
  return true;
}

function cancelSkip() {
  skipTarget = null;
}

type Group = { pinY: number; rows: HTMLElement[] };

function groups(): Group[] {
  const out: Group[] = [];
  document.querySelectorAll<HTMLElement>("[data-section-start]").forEach((marker) => {
    const section = document.getElementById(marker.dataset.sectionStart ?? "");
    if (!section) return;
    const rows = Array.from(section.querySelectorAll<HTMLElement>("[data-hscroll]")).filter(
      (r) => r.scrollWidth - r.clientWidth > 4 && getComputedStyle(r).overflowX !== "visible",
    );
    if (rows.length) out.push({ pinY: marker.getBoundingClientRect().top + window.scrollY, rows });
  });
  return out;
}

const maxOf = (r: HTMLElement) => r.scrollWidth - r.clientWidth;
const canMove = (rows: HTMLElement[], dir: number) =>
  rows.some((r) => (dir > 0 ? r.scrollLeft < maxOf(r) - 1 : r.scrollLeft > 1));

/** Push a vertical distance into the rows, in order. Returns what's left over. */
function feed(rows: HTMLElement[], delta: number) {
  const list = delta > 0 ? rows : [...rows].reverse();
  let d = delta;
  for (const r of list) {
    if (Math.abs(d) < 0.5) break;
    const before = r.scrollLeft;
    const next = Math.max(0, Math.min(maxOf(r), before + d));
    r.scrollLeft = next;
    d -= next - before;
  }
  return d;
}

/** The group pinned at the current scroll position that can still move this way. */
function pinnedGroup(dir: number) {
  const y = window.scrollY;
  return groups().find((g) => Math.abs(y - g.pinY) <= 2 && canMove(g.rows, dir));
}

export default function HorizontalScrollLock() {
  useEffect(() => {
    let lastY = window.scrollY;
    let jumpTarget: number | null = null; // the scroll event our own jump causes is ignored

    const jumpTo = (y: number) => {
      jumpTarget = y;
      window.scrollTo({ top: y, behavior: "instant" as ScrollBehavior });
      lastY = window.scrollY;
    };

    // Catches anything that moved the page past a row's section: touch flings,
    // keys, the scrollbar. Pulls the page back and gives the distance to the rows.
    const onScroll = () => {
      const y = window.scrollY;
      if (jumpTarget !== null && Math.abs(y - jumpTarget) < 1) {
        jumpTarget = null;
        lastY = y;
        return;
      }
      jumpTarget = null;
      if (isSkipping(y)) {
        lastY = y;
        return;
      }
      for (const g of groups()) {
        const crossedDown = lastY <= g.pinY + 2 && y > g.pinY + 2;
        const crossedUp = lastY >= g.pinY - 2 && y < g.pinY - 2;
        if ((crossedDown && canMove(g.rows, 1)) || (crossedUp && canMove(g.rows, -1))) {
          const left = feed(g.rows, y - g.pinY);
          jumpTo(g.pinY + left);
          return;
        }
      }
      lastY = y;
    };

    // Mouse wheel and trackpad: turn vertical movement sideways with no jump.
    const modalOpen = () => document.body.style.overflow === "hidden"; // join pop-up is open
    const onWheel = (e: WheelEvent) => {
      cancelSkip(); // the visitor is scrolling themselves
      if (e.ctrlKey || modalOpen()) return;
      const dy = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaMode === 2 ? e.deltaY * window.innerHeight : e.deltaY;
      if (Math.abs(dy) < Math.abs(e.deltaX)) return; // already a sideways gesture
      const g = pinnedGroup(Math.sign(dy));
      if (!g) return;
      e.preventDefault();
      feed(g.rows, dy);
    };

    // Touch: same idea for vertical swipes.
    let touchY = 0;
    let touchX = 0;
    const onTouchStart = (e: TouchEvent) => {
      cancelSkip();
      touchY = e.touches[0].clientY;
      touchX = e.touches[0].clientX;
    };
    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length !== 1 || modalOpen()) return;
      const y = e.touches[0].clientY;
      const x = e.touches[0].clientX;
      const dy = touchY - y;
      const dx = touchX - x;
      touchY = y;
      touchX = x;
      if (Math.abs(dy) <= Math.abs(dx)) return; // sideways swipe: leave it to the row
      const g = pinnedGroup(Math.sign(dy));
      if (!g) return;
      e.preventDefault();
      feed(g.rows, dy * 1.4);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
    };
  }, []);

  return null;
}
