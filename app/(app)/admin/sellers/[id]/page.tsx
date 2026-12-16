import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { businessTypeLabel, ID_TYPES } from "@/lib/constants";
import { dateShort, dateTime } from "@/lib/format";
import { ActionForm, Submit } from "@/components/app/forms";
import { BackLink, Badge, btn, Card, cx, Field, inputCls, PageTitle } from "@/components/app/ui";
import { reviewSeller } from "../../actions";

export default async function AdminSeller({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await db.user.findUnique({ where: { id }, include: { seller: true, _count: { select: { listings: true, sellerOrders: true } } } });
  if (!user?.seller) notFound();
  const s = user.seller;
  const docs = await db.fileUpload.findMany({ where: { id: { in: [s.idDocId, s.cacDocId].filter(Boolean) as string[] } } });

  return (
    <div>
      <BackLink href="/admin/sellers">Sellers</BackLink>
      <PageTitle eyebrow={`${businessTypeLabel(user.businessType)} · joined ${dateShort(user.createdAt)}`} title={s.businessName}>
        <Badge tone={s.status === "APPROVED" ? "moss" : s.status === "REJECTED" ? "tomato" : "flax"}>{s.status.toLowerCase()}</Badge>
      </PageTitle>
      <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <Card>
          <dl className="grid gap-x-6 sm:grid-cols-2">
            {[
              ["Contact name", user.name],
              ["Phone", user.phone],
              ["CAC number", s.cacNumber ?? "Not given"],
              ["ID type", ID_TYPES.find((t) => t.key === s.idType)?.label ?? s.idType],
              ["State / LGA", `${s.state} / ${s.lga}`],
              ["Submitted", dateTime(s.submittedAt)],
              ["Listings", String(user._count.listings)],
              ["Orders", String(user._count.sellerOrders)],
            ].map(([k, v]) => (
              <div key={k} className="border-b border-ink/10 py-2.5 text-sm"><dt className="text-ink/55">{k}</dt><dd className="font-medium">{v}</dd></div>
            ))}
          </dl>
          <p className="mt-4 text-sm"><span className="text-ink/55">Address:</span> {s.address}</p>
          <p className="mt-2 text-xs text-ink/50">Check the CAC number on the CAC public search and match the ID name to the account name before approving.</p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {docs.map((d) => (
              <a key={d.id} href={`/api/files/${d.id}`} target="_blank" rel="noreferrer" className="block overflow-hidden rounded-2xl border border-ink/15">
                {d.mime.startsWith("image/") ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={`/api/files/${d.id}`} alt={d.kind === "ID_DOC" ? "ID document" : "CAC certificate"} className="aspect-[4/3] w-full object-cover" />
                ) : (
                  <div className="flex aspect-[4/3] items-center justify-center bg-ink/5 text-sm font-semibold">PDF · open</div>
                )}
                <p className="px-3 py-2 font-mono text-[10px] uppercase tracking-[0.14em]">{d.kind === "ID_DOC" ? "ID document" : "CAC certificate"}</p>
              </a>
            ))}
          </div>
        </Card>
        <Card chamfer className="self-start">
          <h2 className="font-display text-3xl">Decision.</h2>
          {s.reviewNote && <p className="mt-2 text-sm text-ink/70">Last note: {s.reviewNote}</p>}
          <ActionForm action={reviewSeller.bind(null, user.id)} className="mt-4 space-y-4">
            <Field label="Note to seller" hint="Required when rejecting. Sent by SMS / WhatsApp.">
              <textarea name="note" rows={3} className={cx(inputCls, "h-auto py-3")} />
            </Field>
            <div className="flex flex-wrap gap-2">
              <Submit variant="moss" name="decision" value="APPROVED">Approve</Submit>
              <Submit variant="danger" name="decision" value="REJECTED">Reject</Submit>
            </div>
          </ActionForm>
          <Link href={`/admin/listings?seller=${user.id}`} className={cx(btn.base, btn.sm, btn.light, "mt-5")}>View their listings</Link>
        </Card>
      </div>
    </div>
  );
}
