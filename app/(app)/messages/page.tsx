import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { dateTime } from "@/lib/format";
import { Card, EmptyState, PageTitle } from "@/components/app/ui";

export const metadata = { title: "Messages · Agritech" };

export default async function MessagesPage() {
  const user = await requireUser("/messages");
  const convs = await db.conversation.findMany({
    where: { OR: [{ buyerId: user.id }, { sellerId: user.id }] },
    orderBy: { updatedAt: "desc" },
    include: {
      listing: { select: { title: true } },
      buyer: { select: { name: true, businessName: true } },
      seller: { select: { name: true, businessName: true } },
      messages: { orderBy: { createdAt: "desc" }, take: 1 },
    },
  });

  return (
    <div className="mx-auto max-w-3xl">
      <PageTitle eyebrow="Enquiries · phone numbers stay private" title="Messages." />
      {convs.length === 0 ? (
        <EmptyState title="No messages yet" body="Ask a seller a question from any listing. Chats stay in the app, so numbers never get swapped." />
      ) : (
        <div className="space-y-2">
          {convs.map((c) => {
            const other = c.buyerId === user.id ? c.seller : c.buyer;
            const last = c.messages[0];
            return (
              <Link key={c.id} href={`/messages/${c.id}`} className="block">
                <Card className="!p-4 transition hover:border-ink/30">
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="truncate font-semibold">{other.businessName ?? other.name}</p>
                    {last && <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.12em] text-ink/50">{dateTime(last.createdAt)}</span>}
                  </div>
                  <p className="truncate text-xs text-ink/55">{c.listing.title}</p>
                  {last && <p className="mt-1 truncate text-sm text-ink/75">{last.authorId === user.id ? "You: " : ""}{last.body}</p>}
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
