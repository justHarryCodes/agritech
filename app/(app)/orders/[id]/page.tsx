import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { allowedActions } from "@/lib/orders";
import { businessTypeLabel, productName, unitShort } from "@/lib/constants";
import { naira, qty, dateShort } from "@/lib/format";
import OrderTimeline from "@/components/app/OrderTimeline";
import OrderActions from "@/components/app/OrderActions";
import { ActionForm, Submit } from "@/components/app/forms";
import { Arrow, BackLink, btn, Card, cx, Eyebrow, inputCls, StatusBadge, Stars, VerifiedBadge } from "@/components/app/ui";
import { orderAction, payIntoEscrow, leaveReview } from "../actions";

export const metadata = { title: "Order · Agritech" };

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser(`/orders/${id}`);
  const o = await db.order.findUnique({
    where: { id },
    include: {
      listing: true,
      buyer: { select: { id: true, name: true, businessName: true, businessType: true, state: true } },
      seller: { select: { id: true, name: true, businessName: true, businessType: true, seller: { select: { status: true, state: true } } } },
      events: { orderBy: { createdAt: "asc" }, include: { actor: { select: { name: true, businessName: true, isAdmin: true } } } },
      reviews: true,
    },
  });
  if (!o || (o.buyerId !== user.id && o.sellerId !== user.id && !user.isAdmin)) notFound();

  const isBuyer = o.buyerId === user.id;
  const other = isBuyer ? o.seller : o.buyer;
  // admins resolve disputes from /admin/orders
  const actions = allowedActions(o, user).filter((a) => a !== "release" && a !== "refund");
  const conv = await db.conversation.findUnique({ where: { listingId_buyerId: { listingId: o.listingId, buyerId: o.buyerId } } });
  const myReview = o.reviews.find((r) => r.authorId === user.id);
  const theirReview = o.reviews.find((r) => r.authorId !== user.id);

  return (
    <div>
      <BackLink href="/orders">Orders</BackLink>
      <div className="mb-8 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <Eyebrow>Order {o.ref} · {dateShort(o.createdAt)}</Eyebrow>
          <h1 className="font-display mt-2 text-[clamp(2.2rem,5vw,3.8rem)] leading-[0.92]">{o.listing.title}</h1>
        </div>
        <StatusBadge status={o.status} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        <div className="space-y-6">
          <Card chamfer><h2 className="mb-5 font-mono text-[11px] uppercase tracking-[0.16em] text-ink/60">Tracking</h2><OrderTimeline status={o.status} events={o.events} /></Card>

          {o.status === "DISPUTED" && o.disputeReason && (
            <Card className="!border-tomato/40"><p className="font-semibold text-tomato">Dispute</p><p className="mt-1 text-sm">{o.disputeReason}</p><p className="mt-2 text-xs text-ink/60">Escrow stays held while our team reviews. We'll contact both sides.</p></Card>
          )}

          {(actions.length > 0 || (isBuyer && o.status === "ACCEPTED")) && (
            <Card>
              <h2 className="mb-3 font-mono text-[11px] uppercase tracking-[0.16em] text-ink/60">Next step</h2>
              {isBuyer && o.status === "ACCEPTED" && (
                <div className="mb-4 rounded-3xl bg-ink p-5 text-flax">
                  <p className="font-mono text-[10px] uppercase tracking-[0.18em] opacity-70">Pay into escrow</p>
                  <p className="font-display mt-1 text-4xl">{naira(o.total)}</p>
                  <p className="mt-1 text-xs opacity-70">Held safely until you confirm delivery. If something goes wrong, open a dispute.</p>
                  <form action={payIntoEscrow.bind(null, o.id)}><button className={cx(btn.base, "mt-4 bg-flax text-ink")}>Lock in escrow <Arrow /></button></form>
                </div>
              )}
              {!isBuyer && o.status === "REQUESTED" && <p className="mb-3 text-sm text-ink/70">Accept to let the buyer pay into escrow. Stock is reserved when they pay.</p>}
              {!isBuyer && o.status === "FUNDED" && <p className="mb-3 text-sm text-ink/70">Payment is held in escrow. Dispatch the goods, then mark the order as dispatched.</p>}
              {isBuyer && o.status === "DISPATCHED" && <p className="mb-3 text-sm text-ink/70">Check the goods when they arrive. Confirming releases payment to the seller.</p>}
              <OrderActions action={orderAction.bind(null, o.id)} actions={actions} />
            </Card>
          )}

          {o.status === "COMPLETED" && (
            <Card>
              <h2 className="mb-3 font-mono text-[11px] uppercase tracking-[0.16em] text-ink/60">Review</h2>
              {myReview ? (
                <p className="text-sm">You rated this trade <Stars value={myReview.rating} />{myReview.comment && <> · “{myReview.comment}”</>}</p>
              ) : (
                <ActionForm action={leaveReview.bind(null, o.id)} className="space-y-3">
                  <p className="text-sm text-ink/70">How was trading with {other.businessName ?? other.name}?</p>
                  <div className="flex flex-row-reverse justify-end gap-1">
                    {[5, 4, 3, 2, 1].map((n) => (
                      <label key={n} className="cursor-pointer">
                        <input type="radio" name="rating" value={n} required className="peer sr-only" />
                        <span className="text-3xl text-ink/20 transition peer-checked:text-carrot peer-focus-visible:outline peer-focus-visible:outline-2" aria-label={`${n} stars`}>★</span>
                      </label>
                    ))}
                  </div>
                  <textarea name="comment" rows={2} placeholder="Quality, communication, delivery…" className={cx(inputCls, "h-auto py-3")} />
                  <Submit>Submit review</Submit>
                </ActionForm>
              )}
              {theirReview && <p className="mt-3 text-sm text-ink/70">They rated you <Stars value={theirReview.rating} /></p>}
            </Card>
          )}
        </div>

        <aside className="space-y-5">
          <Card>
            <h2 className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink/60">Summary</h2>
            <dl className="mt-3 space-y-2 text-sm">
              {[
                ["Product", productName(o.listing.product)],
                ["Quantity", qty(o.quantity, o.unit)],
                ["Price", `${naira(o.pricePerUnit)}/${unitShort(o.unit)}`],
                ["Subtotal", naira(o.subtotal)],
                ["Escrow fee", naira(o.fee)],
                ["Deliver to", o.deliveryState],
                ["Escrow", o.escrowStatus === "NONE" ? "Not yet paid" : o.escrowStatus === "PENDING" ? "Awaiting payment" : o.escrowStatus === "HELD" ? "Held" : o.escrowStatus === "RELEASED" ? "Released to seller" : "Refunded to buyer"],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-3"><dt className="text-ink/60">{k}</dt><dd className="text-right font-medium">{v}</dd></div>
              ))}
              <div className="flex justify-between gap-3 border-t border-ink/10 pt-3"><dt className="font-semibold">Total</dt><dd className="font-display text-2xl">{naira(o.total)}</dd></div>
            </dl>
            {o.deliveryNote && <p className="mt-3 rounded-2xl bg-ink/5 p-3 text-sm">{o.deliveryNote}</p>}
          </Card>
          <Card>
            <h2 className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink/60">{isBuyer ? "Seller" : "Buyer"}</h2>
            <p className="mt-1 font-semibold">{other.businessName ?? other.name}</p>
            <p className="text-sm text-ink/65">{businessTypeLabel(other.businessType)}</p>
            {isBuyer && o.seller.seller?.status === "APPROVED" && <div className="mt-1"><VerifiedBadge /></div>}
            <div className="mt-4 flex flex-wrap gap-2">
              {conv ? (
                <Link href={`/messages/${conv.id}`} className={cx(btn.base, btn.sm, btn.light)}>Open messages</Link>
              ) : isBuyer ? (
                <Link href={`/listings/${o.listingId}#order`} className={cx(btn.base, btn.sm, btn.light)}>Message seller</Link>
              ) : null}
              <Link href={`/listings/${o.listingId}`} className={cx(btn.base, btn.sm, btn.light)}>View listing</Link>
            </div>
          </Card>
        </aside>
      </div>
    </div>
  );
}
