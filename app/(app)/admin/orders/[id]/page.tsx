import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { naira, qty } from "@/lib/format";
import OrderTimeline from "@/components/app/OrderTimeline";
import { ActionForm, Submit } from "@/components/app/forms";
import { BackLink, Card, cx, Field, inputCls, PageTitle, StatusBadge } from "@/components/app/ui";
import { resolveOrder } from "../../actions";

export default async function AdminOrder({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const o = await db.order.findUnique({
    where: { id },
    include: {
      listing: { select: { id: true, title: true } },
      buyer: { select: { id: true, name: true, businessName: true, phone: true } },
      seller: { select: { id: true, name: true, businessName: true, phone: true } },
      events: { orderBy: { createdAt: "asc" }, include: { actor: { select: { name: true, businessName: true, isAdmin: true } } } },
    },
  });
  if (!o) notFound();
  const conv = await db.conversation.findUnique({
    where: { listingId_buyerId: { listingId: o.listingId, buyerId: o.buyerId } },
    include: { messages: { orderBy: { createdAt: "asc" }, take: 100 } },
  });
  const canResolve = ["DISPUTED", "FUNDED", "DISPATCHED"].includes(o.status);

  return (
    <div>
      <BackLink href="/admin/orders">Orders</BackLink>
      <PageTitle eyebrow={`Order ${o.ref}`} title={o.listing.title}><StatusBadge status={o.status} /></PageTitle>
      <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        <div className="space-y-6">
          {o.disputeReason && <Card className="!border-tomato/40"><p className="font-semibold text-tomato">Dispute</p><p className="mt-1 text-sm">{o.disputeReason}</p></Card>}
          <Card><OrderTimeline status={o.status} events={o.events} /></Card>
          {conv && conv.messages.length > 0 && (
            <Card>
              <h2 className="mb-3 font-mono text-[11px] uppercase tracking-[0.16em] text-ink/60">Messages between the parties</h2>
              <ol className="max-h-80 space-y-2 overflow-y-auto text-sm">
                {conv.messages.map((m) => (
                  <li key={m.id}><b>{m.authorId === o.buyerId ? "Buyer" : "Seller"}:</b> {m.body}</li>
                ))}
              </ol>
            </Card>
          )}
        </div>
        <aside className="space-y-5">
          <Card>
            <dl className="space-y-2 text-sm">
              {[
                ["Seller", `${o.seller.businessName ?? o.seller.name} · ${o.seller.phone}`],
                ["Buyer", `${o.buyer.businessName ?? o.buyer.name} · ${o.buyer.phone}`],
                ["Quantity", qty(o.quantity, o.unit)],
                ["Subtotal (to seller)", naira(o.subtotal)],
                ["Escrow fee", naira(o.fee)],
                ["Total paid", naira(o.total)],
                ["Escrow", o.escrowStatus],
                ["Payment ref", o.paymentRef ?? "—"],
              ].map(([k, v]) => <div key={k} className="flex justify-between gap-3"><dt className="text-ink/55">{k}</dt><dd className="text-right font-medium">{v}</dd></div>)}
            </dl>
            <Link href={`/listings/${o.listing.id}`} className="mt-3 inline-block text-sm underline-offset-4 hover:underline">View listing</Link>
          </Card>
          {canResolve && (
            <Card chamfer>
              <h2 className="font-display text-3xl">Resolve.</h2>
              <p className="mt-1 text-sm text-ink/65">Record the decision here, then make the payout or refund in the Paystack dashboard.</p>
              <ActionForm action={resolveOrder.bind(null, o.id)} className="mt-4 space-y-4">
                <Field label="Resolution note" hint="Both sides see this on their timeline."><textarea name="note" rows={3} className={cx(inputCls, "h-auto py-3")} /></Field>
                <div className="flex flex-wrap gap-2">
                  <Submit variant="moss" name="action" value="release">Release to seller</Submit>
                  <Submit variant="danger" name="action" value="refund">Refund buyer</Submit>
                </div>
              </ActionForm>
            </Card>
          )}
        </aside>
      </div>
    </div>
  );
}
