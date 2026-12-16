"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Logo from "@/components/Logo";
import { BRAND } from "@/lib/site";

const GLASS_DARK =
  "bg-[#365004]/80 text-[#EDE383] border border-[#EDE383]/25 backdrop-blur-xl backdrop-saturate-150 shadow-[0_10px_34px_rgba(12,22,0,0.35),inset_0_1px_0_rgba(255,255,255,0.18)]";
const GLASS_LIGHT =
  "bg-[#F8F4D8]/85 text-[#365004] border border-[#365004]/30 backdrop-blur-xl backdrop-saturate-150 shadow-[0_10px_34px_rgba(12,22,0,0.22),inset_0_1px_0_rgba(255,255,255,0.55)]";

type Props = {
  user: { name: string | null; accountType: string | null; isAdmin: boolean } | null;
  unread: number;
  signOut: () => Promise<void>;
};

export default function AppHeader({ user, unread, signOut }: Props) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLElement>(null);

  const links: { href: string; label: string }[] = [{ href: "/market", label: "Market" }];
  if (user?.accountType === "SELLER") links.push({ href: "/sell/listings", label: "My listings" });
  if (user) links.push({ href: "/orders", label: "Orders" }, { href: "/messages", label: "Messages" });
  if (user?.isAdmin) links.push({ href: "/admin", label: "Admin" });

  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  const isActive = (href: string) => path === href || path.startsWith(href + "/");

  return (
    <header ref={rootRef} className="sticky top-0 z-50 px-3 pt-3 md:px-6 md:pt-5">
      <div className="mx-auto flex max-w-7xl items-start justify-between gap-3">
        <div className={`overflow-hidden ${GLASS_DARK} ${open ? "min-w-[min(280px,calc(100vw-8rem))]" : ""}`} style={{ borderRadius: 28 }}>
          <div className="flex h-12 items-center justify-between gap-2 pl-3 pr-1.5 md:h-14 md:gap-4 md:pl-4 md:pr-2">
            <Link href={user ? "/dashboard" : "/market"} className="flex items-center gap-2 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-flax" aria-label={`${BRAND} dashboard`}>
              <Logo />
              <span className="font-[family-name:var(--font-display)] text-lg tracking-wide">{BRAND}</span>
            </Link>
            <nav className="hidden items-center md:flex" aria-label="App">
              {links.map((l) => (
                <Link key={l.href} href={l.href} className="relative rounded-full px-4 py-2 text-sm font-medium outline-none transition-opacity hover:opacity-80 focus-visible:ring-2 focus-visible:ring-flax">
                  {isActive(l.href) && <motion.span layoutId="app-nav" className="absolute inset-0 rounded-full border border-flax/30 bg-flax/20" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
                  <span className="relative">{l.label}</span>
                </Link>
              ))}
            </nav>
            <button type="button" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen((v) => !v)} className="flex h-9 w-9 items-center justify-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-flax md:hidden">
              <span className="relative block h-3 w-5">
                <motion.span className="absolute left-0 top-0 h-0.5 w-5 rounded bg-current" animate={open ? { y: 5, rotate: 45 } : { y: 0, rotate: 0 }} />
                <motion.span className="absolute bottom-0 left-0 h-0.5 w-5 rounded bg-current" animate={open ? { y: -5, rotate: -45 } : { y: 0, rotate: 0 }} />
              </span>
            </button>
          </div>
          <AnimatePresence initial={false}>
            {open && (
              <motion.nav aria-label="Mobile" className="md:hidden" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
                <ul className="flex flex-col gap-1 px-2 pb-2 pt-1">
                  {[...links, ...(user ? [{ href: "/dashboard", label: "Dashboard" }, { href: "/account", label: "Account" }] : [])].map((l) => (
                    <li key={l.href}>
                      <Link href={l.href} className={`block rounded-2xl px-4 py-3 text-base font-medium ${isActive(l.href) ? "bg-flax/20" : ""}`}>{l.label}</Link>
                    </li>
                  ))}
                  {user && (
                    <li>
                      <form action={signOut}><button className="w-full rounded-2xl px-4 py-3 text-left text-base font-medium opacity-80">Sign out</button></form>
                    </li>
                  )}
                </ul>
              </motion.nav>
            )}
          </AnimatePresence>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {user ? (
            <>
              <Link href="/notifications" aria-label={`Notifications${unread ? `, ${unread} unread` : ""}`} className={`relative flex h-12 w-12 items-center justify-center rounded-full md:h-14 md:w-14 ${GLASS_LIGHT}`}>
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" /></svg>
                {unread > 0 && <span className="absolute right-2 top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-tomato px-1 text-[10px] font-bold text-cream">{unread > 9 ? "9+" : unread}</span>}
              </Link>
              <div className="group relative hidden md:block">
                <Link href="/dashboard" className={`flex h-14 items-center gap-2 rounded-full px-5 text-sm font-semibold ${GLASS_LIGHT}`}>
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-moss text-xs text-flax">{(user.name ?? "?").slice(0, 1).toUpperCase()}</span>
                  {user.name?.split(" ")[0] ?? "Account"}
                </Link>
                <div className="invisible absolute right-0 top-full w-48 pt-2 opacity-0 transition group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
                  <div className={`rounded-3xl p-1.5 ${GLASS_LIGHT}`}>
                    <Link href="/dashboard" className="block rounded-2xl px-4 py-2.5 text-sm font-medium hover:bg-moss/10">Dashboard</Link>
                    <Link href="/account" className="block rounded-2xl px-4 py-2.5 text-sm font-medium hover:bg-moss/10">Account</Link>
                    <form action={signOut}><button className="w-full rounded-2xl px-4 py-2.5 text-left text-sm font-medium hover:bg-moss/10">Sign out</button></form>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <Link href="/login" className={`flex h-12 items-center gap-2 rounded-full px-5 text-sm font-semibold md:h-14 md:px-6 md:text-base ${GLASS_LIGHT}`}>Sign in</Link>
          )}
        </div>
      </div>
    </header>
  );
}
