import { notFound, redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { isMockPayments } from "@/lib/payments";
import { naira } from "@/lib/format";
import { Arrow, btn, Card, cx, Eyebrow } from "@/components/app/ui";
import { completeMockPayment } from "../../actions";

// Development-only checkout. With PAYMENT_PROVIDER=paystack buyers go to Paystack instead.
export default async function MockPayPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ reference?: string }> }) {
  const { id } = await params;
  const { reference } = await searchParams;
  if (!isMockPayments()) redirect(`/orders/${id}`);
  const user = await requireUser();
  const o = await db.order.findUnique({ where: { id } });
  if (!o || o.buyerId !== user.id) notFound();
  if (o.status !== "ACCEPTED") redirect(`/orders/${id}`);

  return (
    <div className="mx-auto max-w-md pt-6">
      <Card chamfer className="!bg-ink !p-7 text-flax">
        <Eyebrow className="!text-flax/70">Test checkout · no real money</Eyebrow>
        <p className="mt-3 text-sm opacity-75">Order {o.ref}</p>
        <p className="font-display text-5xl">{naira(o.total)}</p>
        <p className="mt-2 text-sm opacity-70">In production this step is Paystack. Here you can simulate a successful payment into escrow.</p>
        <form action={completeMockPayment.bind(null, o.id)} className="mt-6">
          <input type="hidden" name="reference" value={reference ?? ""} />
          <button className={cx(btn.base, "w-full bg-flax text-ink")}>Pay {naira(o.total)} <Arrow /></button>
        </form>
      </Card>
    </div>
  );
}
