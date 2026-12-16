import { ORDER_FLOW, ORDER_STATUS } from "@/lib/constants";
import { dateTime } from "@/lib/format";
import { cx } from "./ui";

type Event = { id: string; status: string; note: string | null; createdAt: Date; actor: { name: string | null; businessName: string | null; isAdmin: boolean } | null };

const STEP_LABEL: Record<string, string> = {
  REQUESTED: "Requested",
  ACCEPTED: "Accepted",
  FUNDED: "In escrow",
  DISPATCHED: "Dispatched",
  DELIVERED: "Delivered",
  COMPLETED: "Paid out",
};

export default function OrderTimeline({ status, events }: { status: string; events: Event[] }) {
  const reached = new Set(events.map((e) => e.status));
  const off = !ORDER_FLOW.includes(status);
  const currentIdx = off ? -1 : ORDER_FLOW.indexOf(status);

  return (
    <div>
      {/* step bar */}
      <ol className="grid grid-cols-6 gap-1.5" aria-label="Order progress">
        {ORDER_FLOW.map((s, i) => {
          const done = reached.has(s) && (off || i <= currentIdx);
          return (
            <li key={s} className="min-w-0">
              <div className={cx("h-2 rounded-full", done ? "bg-moss" : "bg-ink/15", i === currentIdx && status !== "COMPLETED" && "animate-pulse")} />
              <p className={cx("mt-2 truncate font-mono text-[10px] uppercase tracking-[0.12em]", done ? "text-ink" : "text-ink/40")}>{STEP_LABEL[s]}</p>
            </li>
          );
        })}
      </ol>
      {off && <p className="mt-3 rounded-2xl bg-ink/5 px-4 py-2 text-sm font-medium">{ORDER_STATUS[status]?.label ?? status}</p>}

      {/* event log */}
      <ol className="mt-6 space-y-0">
        {events.map((e, i) => (
          <li key={e.id} className="relative flex gap-4 pb-5 last:pb-0">
            {i < events.length - 1 && <span className="absolute left-[7px] top-5 h-full w-px bg-ink/15" aria-hidden />}
            <span className={cx("mt-1 h-[15px] w-[15px] shrink-0 rounded-full border-2", e.status === "DISPUTED" ? "border-tomato bg-tomato" : "border-moss bg-moss")} aria-hidden />
            <div className="min-w-0">
              <p className="text-sm font-semibold">{ORDER_STATUS[e.status]?.label ?? e.status}</p>
              {e.note && <p className="text-sm text-ink/70">{e.note}</p>}
              <p className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-ink/45">
                {dateTime(e.createdAt)}{e.actor ? ` · ${e.actor.isAdmin ? "Agritech admin" : e.actor.businessName ?? e.actor.name ?? ""}` : " · Agritech"}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
