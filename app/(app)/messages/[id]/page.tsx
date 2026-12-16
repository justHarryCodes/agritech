import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { dateTime } from "@/lib/format";
import { ActionForm, Submit } from "@/components/app/forms";
import { BackLink, Card, cx, inputCls } from "@/components/app/ui";
import { sendMessage } from "../actions";

export const metadata = { title: "Messages · Agritech" };

export default async function ThreadPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser(`/messages/${id}`);
  const c = await db.conversation.findUnique({
    where: { id },
    include: {
      listing: { select: { id: true, title: true } },
      buyer: { select: { name: true, businessName: true } },
      seller: { select: { name: true, businessName: true } },
      messages: { orderBy: { createdAt: "asc" } },
    },
  });
  if (!c || (c.buyerId !== user.id && c.sellerId !== user.id)) notFound();
  const other = c.buyerId === user.id ? c.seller : c.buyer;

  return (
    <div className="mx-auto max-w-3xl">
      <BackLink href="/messages">Messages</BackLink>
      <Card chamfer className="!p-0">
        <div className="border-b border-ink/10 px-6 py-4">
          <p className="font-display text-3xl">{other.businessName ?? other.name}</p>
          <Link href={`/listings/${c.listing.id}`} className="text-sm text-ink/65 underline-offset-4 hover:underline">{c.listing.title}</Link>
        </div>
        <ol className="max-h-[55svh] space-y-3 overflow-y-auto px-6 py-5">
          {c.messages.map((m) => {
            const mine = m.authorId === user.id;
            return (
              <li key={m.id} className={cx("flex", mine ? "justify-end" : "justify-start")}>
                <div className={cx("max-w-[80%] rounded-3xl px-4 py-2.5 text-sm", mine ? "rounded-br-md bg-moss text-flax" : "rounded-bl-md bg-flax/70 text-ink")}>
                  <p className="whitespace-pre-line">{m.body}</p>
                  <p className="mt-1 text-[10px] opacity-60">{dateTime(m.createdAt)}</p>
                </div>
              </li>
            );
          })}
        </ol>
        <ActionForm action={sendMessage.bind(null, c.id)} resetOnOk className="border-t border-ink/10 px-6 py-4">
          <div className="flex gap-2">
            <textarea name="body" rows={1} required placeholder="Write a message…" className={cx(inputCls, "h-auto min-h-11 py-3")} />
            <Submit>Send</Submit>
          </div>
          <p className="mt-2 text-[11px] text-ink/50">Phone numbers and emails are hidden automatically. Keep payment inside escrow.</p>
        </ActionForm>
      </Card>
    </div>
  );
}
