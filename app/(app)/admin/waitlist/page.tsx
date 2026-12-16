import { db } from "@/lib/db";
import { dateTime } from "@/lib/format";
import { Badge, btn, Card, cx, EmptyState, PageTitle } from "@/components/app/ui";
import { markContactHandled } from "../actions";
import { categoryLabel, isRole, painFor } from "@/lib/join";

export default async function AdminWaitlist() {
  const [entries, messages] = await Promise.all([
    db.waitlistEntry.findMany({ orderBy: { createdAt: "desc" }, take: 500 }),
    db.contactMessage.findMany({ orderBy: [{ handled: "asc" }, { createdAt: "desc" }], take: 200 }),
  ]);
  const sellers = entries.filter((e) => e.role === "SELLER").length;
  const verified = entries.filter((e) => e.verifiedAt).length;
  // the pain points people pick most, to guide what we build first
  const pains = new Map<string, number>();
  for (const e of entries) {
    if (!e.pain || !isRole(e.role)) continue;
    const label = painFor(e.role, e.pain)?.label ?? e.pain;
    pains.set(label, (pains.get(label) ?? 0) + 1);
  }
  const topPains = [...pains.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6);

  return (
    <div>
      <PageTitle eyebrow={`${entries.length} people · ${verified} phone-verified · ${sellers} sellers · ${entries.length - sellers} buyers`} title="Waitlist." />
      {topPains.length > 0 && (
        <Card className="mb-6">
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink/55">Biggest problems people told us</p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {topPains.map(([label, n]) => (
              <li key={label} className="rounded-full bg-ink/5 px-3 py-1.5 text-sm"><strong>{n}</strong> · {label}</li>
            ))}
          </ul>
        </Card>
      )}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="!p-0">
          {entries.length === 0 ? <div className="p-6"><EmptyState title="No sign-ups yet" /></div> : (
            <div className="max-h-[70svh] overflow-y-auto">
              <table className="w-full text-left text-sm">
                <thead className="sticky top-0 bg-cream"><tr className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink/55"><th className="p-3">Person</th><th className="p-3">Wants to</th><th className="p-3">Problem</th><th className="p-3">Joined</th></tr></thead>
                <tbody>
                  {entries.map((e) => (
                    <tr key={e.id} className="border-t border-ink/10">
                      <td className="p-3">
                        <p className="font-medium">{e.name ?? e.business ?? "—"}</p>
                        <p className="text-xs text-ink/60">{e.contact} {e.verifiedAt ? "· verified" : "· not verified"}</p>
                      </td>
                      <td className="p-3">
                        <Badge tone={e.role === "SELLER" ? "moss" : "flax"}>{e.role === "SELLER" ? "sell" : "buy"}</Badge>
                        {e.category && isRole(e.role) && <p className="mt-1 text-xs text-ink/65">{categoryLabel(e.role, e.category)}</p>}
                      </td>
                      <td className="p-3 text-xs text-ink/70">{(e.pain && isRole(e.role) && painFor(e.role, e.pain)?.label) || "—"}</td>
                      <td className="p-3 text-xs text-ink/55">{dateTime(e.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
        <div className="space-y-2">
          <h2 className="font-display text-3xl">Contact messages.</h2>
          {messages.length === 0 ? <EmptyState title="No messages" /> : messages.map((m) => (
            <Card key={m.id} className={cx("!p-4", m.handled && "opacity-60")}>
              <div className="flex items-baseline justify-between gap-3"><p className="font-semibold">{m.name} · <span className="font-normal text-ink/65">{m.contact}</span></p><span className="font-mono text-[10px] text-ink/50">{dateTime(m.createdAt)}</span></div>
              <p className="mt-1 whitespace-pre-line text-sm">{m.message}</p>
              {!m.handled && (
                <form action={markContactHandled} className="mt-2"><input type="hidden" name="id" value={m.id} /><button className={cx(btn.base, btn.sm, btn.light)}>Mark handled</button></form>
              )}
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
