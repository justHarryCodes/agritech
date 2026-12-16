"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Arrow, btn, cx } from "./ui";

const MAX = 4;

/** Floating bar that counts the "Compare" checkboxes and submits the compare form. */
export default function CompareBar() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const boxes = () => Array.from(document.querySelectorAll<HTMLInputElement>("input[data-compare]"));
    const sync = () => {
      const checked = boxes().filter((b) => b.checked).length;
      setCount(checked);
      boxes().forEach((b) => (b.disabled = !b.checked && checked >= MAX));
    };
    document.addEventListener("change", sync);
    sync();
    return () => document.removeEventListener("change", sync);
  }, []);

  return (
    <>
      <form id="compare-form" action="/market/compare" method="get" />
      <AnimatePresence>
        {count > 0 && (
          <motion.div initial={{ y: 80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 80, opacity: 0 }} className="fixed inset-x-0 bottom-5 z-40 flex justify-center px-4">
            <div className="flex items-center gap-4 rounded-full bg-ink py-2 pl-6 pr-2 text-flax shadow-[0_18px_40px_rgba(12,22,0,0.35)]">
              <span className="text-sm">{count} of {MAX} selected {count < 2 && <span className="opacity-60">· pick at least 2</span>}</span>
              <button form="compare-form" disabled={count < 2} className={cx(btn.base, "bg-flax text-ink")}>Compare <Arrow /></button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
