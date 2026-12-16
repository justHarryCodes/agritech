import Link from "next/link";
import { db } from "@/lib/db";
import { businessTypeLabel } from "@/lib/constants";
import { dateShort } from "@/lib/format";
import { Badge, btn, Card, cx, EmptyState, PageTitle } from "@/components/app/ui";

export default async function AdminSellers({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status = "PENDING" } = await searchParams;
  const profiles = await db.sellerProfile.findMany({
    where: status === "ALL" ? {} : { status },
    orderBy: { submittedAt: status === "PENDING" ? "asc" : "desc" },
    include: { user: { select: { id: true, name: true, businessType: true } } },
  });
  return (
    <div>
      <PageTitle eyebrow="Seller verification" title="Sellers.">
        {["PENDING", "APPROVED", "REJECTED", "ALL"].map((s) => (
          <Link key={s} href={`/admin/sellers?status=${s}`} className={cx(btn.base, btn.sm, s === status ? btn.dark : btn.light)}>{s.toLowerCase()}</Link>
        ))}
      </PageTitle>
      {profiles.length === 0 ? <EmptyState title="Queue is clear" /> : (
        <div className="space-y-2">
          {profiles.map((p) => (
            <Link key={p.id} href={`/admin/sellers/${p.userId}`} className="block">
              <Card className="flex flex-col gap-2 !p-4 transition hover:border-ink/30 md:flex-row md:items-center md:justify-between">
                <div>
                  <p className="font-semibold">{p.businessName}</p>
                  <p className="text-sm text-ink/65">{p.user.name} · {businessTypeLabel(p.user.businessType)} · {p.lga}, {p.state} · CAC {p.cacNumber ?? "none"}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink/50">Submitted {dateShort(p.submittedAt)}</span>
                  <Badge tone={p.status === "APPROVED" ? "moss" : p.status === "REJECTED" ? "tomato" : "flax"}>{p.status.toLowerCase()}</Badge>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
