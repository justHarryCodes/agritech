"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cx } from "@/components/app/ui";

const LINKS = [
  ["/admin", "Overview"],
  ["/admin/sellers", "Sellers"],
  ["/admin/listings", "Listings"],
  ["/admin/orders", "Orders & disputes"],
  ["/admin/waitlist", "Waitlist & contact"],
];

export default function AdminNav() {
  const path = usePathname();
  return (
    <nav aria-label="Admin" className="-mx-4 mb-8 flex gap-2 overflow-x-auto px-4 pb-1">
      {LINKS.map(([href, label]) => {
        const on = href === "/admin" ? path === href : path.startsWith(href);
        return (
          <Link key={href} href={href} className={cx("inline-flex h-10 shrink-0 items-center rounded-full border px-4 text-sm font-semibold", on ? "border-ink bg-ink text-flax" : "border-ink/25 hover:border-ink/50")}>
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
