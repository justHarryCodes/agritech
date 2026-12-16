import Link from "next/link";
import { db } from "@/lib/db";
import { naira } from "@/lib/format";
import { Arrow, Card, PageTitle, Stat } from "@/components/app/ui";

export const metadata = { title: "Admin · Agritech" };

export default async function AdminHome() {
  const [pending, sellers, buyers, live, disputes, held, gmv, waitlist, contact] = await Promise.all([
    db.sellerProfile.count({ where: { status: "PENDING" } }),
    db.user.count({ where: { accountType: "SELLER" } }),
    db.user.count({ where: { accountType: "BUYER" } }),
    db.listing.count({ where: { status: "ACTIVE" } }),
    db.order.count({ where: { status: "DISPUTED" } }),
    db.order.aggregate({ where: { escrowStatus: "HELD" }, _sum: { total: true } }),
    db.order.aggregate({ where: { status: "COMPLETED" }, _sum: { subtotal: true } }),
    db.waitlistEntry.count(),
    db.contactMessage.count({ where: { handled: false } }),
  ]);

  const queues = [
    { href: "/admin/sellers?status=PENDING", label: "Sellers waiting for approval", n: pending },
    { href: "/admin/orders?status=DISPUTED", label: "Open disputes", n: disputes },
    { href: "/admin/waitlist", label: "Unanswered contact messages", n: contact },
  ];

  return (
    <div>
      <PageTitle eyebrow="Admin" title="Control room." />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Sellers / buyers" value={`${sellers} / ${buyers}`} />
        <Stat label="Live listings" value={live} />
        <Stat label="Held in escrow" value={naira(held._sum.total ?? 0)} />
        <Stat label="Completed volume" value={naira(gmv._sum.subtotal ?? 0)} hint={`${waitlist} on the waitlist`} />
      </div>
      <div className="mt-8 grid gap-3 md:grid-cols-3">
        {queues.map((q) => (
          <Link key={q.href} href={q.href}>
            <Card chamfer className={q.n ? "!bg-ink text-flax" : ""}>
              <p className="font-display text-6xl leading-none">{q.n}</p>
              <p className="mt-2 flex items-center justify-between text-sm font-medium">{q.label} <Arrow /></p>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
