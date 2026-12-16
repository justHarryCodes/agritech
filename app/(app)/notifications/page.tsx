import Link from "next/link";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { dateTime } from "@/lib/format";
import { btn, Card, cx, EmptyState, PageTitle } from "@/components/app/ui";

export const metadata = { title: "Notifications · Agritech" };

async function markAllRead() {
  "use server";
  const user = await requireUser();
  await db.notification.updateMany({ where: { userId: user.id, readAt: null }, data: { readAt: new Date() } });
  revalidatePath("/", "layout");
}

export default async function NotificationsPage() {
  const user = await requireUser("/notifications");
  const notes = await db.notification.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 100 });
  const unread = notes.some((n) => !n.readAt);

  return (
    <div className="mx-auto max-w-3xl">
      <PageTitle eyebrow="Also sent by SMS and WhatsApp" title="Notifications.">
        {unread && <form action={markAllRead}><button className={cx(btn.base, btn.sm, btn.light)}>Mark all read</button></form>}
      </PageTitle>
      {notes.length === 0 ? (
        <EmptyState title="All quiet" body="Order updates, messages and verification news will show up here." />
      ) : (
        <div className="space-y-2">
          {notes.map((n) => (
            <Link key={n.id} href={n.href ?? "#"} className="block">
              <Card className={cx("!p-4 transition hover:border-ink/30", !n.readAt && "!border-moss/40")}>
                <div className="flex items-baseline justify-between gap-3">
                  <p className="flex items-center gap-2 font-semibold">{!n.readAt && <span className="h-2 w-2 rounded-full bg-tomato" aria-label="Unread" />}{n.title}</p>
                  <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.12em] text-ink/50">{dateTime(n.createdAt)}</span>
                </div>
                <p className="mt-0.5 text-sm text-ink/70">{n.body}</p>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
