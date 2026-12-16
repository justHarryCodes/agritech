"use client";

import { useState } from "react";
import { ActionForm, Submit, type FormAction } from "@/components/app/forms";
import { Field, inputCls, cx, Arrow } from "@/components/app/ui";
import { NG_STATES } from "@/lib/constants";
import { naira } from "@/lib/format";

type Props = {
  action: FormAction;
  pricePerUnit: number;
  unitShort: string;
  min: number;
  max: number;
  feePercent: number;
  grade: string;
  defaultState?: string | null;
};

/** "Build a deal": pick a quantity and destination, see the total held in escrow. */
export default function OrderBuilder({ action, pricePerUnit, unitShort, min, max, feePercent, grade, defaultState }: Props) {
  const step = max - min > 50 ? 1 : 0.5;
  const [q, setQ] = useState(Math.min(max, Math.max(min, Math.ceil(min))));
  const subtotal = Math.round(pricePerUnit * q);
  const fee = Math.round((subtotal * feePercent) / 100);

  return (
    <ActionForm action={action} className="space-y-5">
      <div>
        <div className="mb-2 flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.16em] text-ink/65">
          <span>Quantity</span>
          <span className="flex items-center gap-1 text-ink">
            <input name="quantity" type="number" min={min} max={max} step="any" value={q} onChange={(e) => setQ(Math.min(max, Math.max(0, Number(e.target.value))))} className="w-20 rounded-lg border border-ink/20 bg-cream px-2 py-1 text-right font-mono text-sm" aria-label="Quantity" />
            {unitShort}
          </span>
        </div>
        <input type="range" min={min} max={max} step={step} value={q} onChange={(e) => setQ(Number(e.target.value))} className="w-full accent-[#365004]" aria-label="Quantity slider" />
        <div className="mt-1 flex justify-between text-xs text-ink/50"><span>min {min} {unitShort}</span><span>{max} {unitShort} available</span></div>
      </div>

      <Field label="Deliver to">
        <select name="deliveryState" required defaultValue={defaultState ?? ""} className={inputCls}>
          <option value="" disabled>Choose state</option>
          {NG_STATES.map((s) => <option key={s}>{s}</option>)}
        </select>
      </Field>
      <Field label="Note to seller" hint="Optional: packaging, pickup or delivery timing">
        <textarea name="deliveryNote" rows={2} className={cx(inputCls, "h-auto py-3")} />
      </Field>

      <div className="rounded-3xl bg-ink p-5 text-flax">
        <p className="font-mono text-[10px] uppercase tracking-[0.18em] opacity-70">Total · held in escrow</p>
        <p className="font-display mt-1 text-4xl leading-none">{naira(subtotal + fee)}</p>
        <p className="mt-1.5 text-xs opacity-70">{q} {unitShort} × {naira(pricePerUnit)} · Grade {grade} · escrow fee {feePercent}% ({naira(fee)})</p>
        <Submit className="mt-4 w-full !bg-flax !text-ink">Request order <Arrow /></Submit>
        <p className="mt-2 text-center text-[11px] opacity-60">You pay only after the seller accepts. Money is released when you confirm delivery.</p>
      </div>
    </ActionForm>
  );
}
