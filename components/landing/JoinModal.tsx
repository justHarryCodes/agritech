"use client";

import { introDone } from "@/lib/intro";
import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useState } from "react";
import JoinFlow from "./JoinFlow";

const KEY = "ag_join"; // "done", or the time the visitor closed it
const OPEN_DELAY_MS = 3500;
const SNOOZE_MS = 3 * 24 * 60 * 60 * 1000;

/**
 * Opens the join flow as a pop-up: a little after a visitor arrives (once,
 * unless they closed it in the last few days or already joined), and whenever
 * any "#join" link is clicked.
 */
export default function JoinModal() {
  const [open, setOpen] = useState(false);

  const close = useCallback(() => {
    setOpen(false);
    try {
      if (localStorage.getItem(KEY) !== "done") localStorage.setItem(KEY, String(Date.now()));
    } catch {}
  }, []);

  // open on arrival
  useEffect(() => {
    let seen: string | null = null;
    try {
      seen = localStorage.getItem(KEY);
    } catch {}
    if (location.hash === "#join") {
      setOpen(true);
      return;
    }
    if (seen === "done" || (seen && Date.now() - Number(seen) < SNOOZE_MS)) return;
    // don't interrupt the intro: start the clock once it has opened
    let t: ReturnType<typeof setTimeout> | undefined;
    const start = () => {
      if (!t) t = setTimeout(() => setOpen(true), OPEN_DELAY_MS);
    };
    if (introDone()) start();
    else window.addEventListener("intro:done", start, { once: true });
    return () => {
      clearTimeout(t);
      window.removeEventListener("intro:done", start);
    };
  }, []);

  // any "#join" link opens it
  useEffect(() => {
    function onClick(e: MouseEvent) {
      const a = (e.target as HTMLElement).closest?.('a[href="#join"]');
      if (!a) return;
      e.preventDefault();
      setOpen(true);
    }
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  // Escape closes, page behind does not scroll
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, close]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[100] flex items-end justify-center bg-[#10170A]/60 backdrop-blur-sm md:items-center md:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={(e) => e.target === e.currentTarget && close()}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Join the waitlist"
            initial={{ y: 60, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 60, opacity: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="relative max-h-[94svh] w-full max-w-4xl overflow-y-auto rounded-t-[2rem] bg-[#F8F4D8] shadow-2xl md:rounded-[2rem]"
          >
            <button
              type="button"
              onClick={close}
              aria-label="Close"
              className="absolute right-4 top-4 z-10 grid h-10 w-10 place-items-center rounded-full bg-[#365004]/10 text-[#10170A] transition hover:bg-[#365004]/20"
            >
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden><path d="M6 6l12 12M18 6L6 18" /></svg>
            </button>
            <JoinFlow variant="modal" onDone={close} />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
