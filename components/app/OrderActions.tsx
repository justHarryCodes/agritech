"use client";

import { useState } from "react";
import { ActionForm, Submit, type FormAction } from "./forms";
import { cx, inputCls } from "./ui";

const LABELS: Record<string, { label: string; variant: "dark" | "moss" | "light" | "danger"; confirm?: string; note?: string }> = {
  accept: { label: "Accept order", variant: "moss" },
  decline: { label: "Decline", variant: "light", note: "Reason (optional)" },
  cancel: { label: "Cancel order", variant: "light", confirm: "Cancel this order?" },
  dispatch: { label: "Mark as dispatched", variant: "moss", note: "Truck / waybill details (optional)" },
  confirm: { label: "Confirm delivery · release escrow", variant: "moss", confirm: "Confirm you received the goods as described? The seller will be paid." },
  dispute: { label: "Report a problem", variant: "danger", note: "What went wrong? (required)" },
  release: { label: "Release to seller", variant: "moss", confirm: "Release escrow to the seller?", note: "Resolution note" },
  refund: { label: "Refund buyer", variant: "danger", confirm: "Refund the buyer?", note: "Resolution note" },
};

export default function OrderActions({ action, actions }: { action: FormAction; actions: string[] }) {
  const [open, setOpen] = useState<string | null>(null);
  if (actions.length === 0) return null;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {actions.map((a) =>
          LABELS[a]?.note ? (
            <button key={a} type="button" onClick={() => setOpen(open === a ? null : a)} className={cx("inline-flex h-11 items-center rounded-full px-5 text-sm font-semibold transition", a === "dispute" || a === "refund" ? "bg-tomato text-cream" : LABELS[a].variant === "moss" ? "bg-moss text-flax" : "border border-ink/20 bg-cream", open === a && "ring-2 ring-ink ring-offset-2 ring-offset-cream")}>
              {LABELS[a].label}
            </button>
          ) : (
            <ActionForm key={a} action={action} confirm={LABELS[a]?.confirm}>
              <input type="hidden" name="action" value={a} />
              <Submit variant={LABELS[a]?.variant ?? "dark"}>{LABELS[a]?.label ?? a}</Submit>
            </ActionForm>
          ),
        )}
      </div>
      {open && (
        <ActionForm action={action} confirm={LABELS[open].confirm} className="space-y-3 rounded-3xl border border-ink/15 p-4">
          <input type="hidden" name="action" value={open} />
          <label className="block">
            <span className="mb-1.5 block font-mono text-[11px] uppercase tracking-[0.16em] text-ink/65">{LABELS[open].note}</span>
            <textarea name="note" rows={3} required={open === "dispute"} className={cx(inputCls, "h-auto py-3")} />
          </label>
          <Submit variant={LABELS[open].variant}>{LABELS[open].label}</Submit>
        </ActionForm>
      )}
    </div>
  );
}
