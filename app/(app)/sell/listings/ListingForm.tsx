"use client";

import { useState } from "react";
import { ActionForm, Submit, type FormAction } from "@/components/app/forms";
import { Arrow, Field, inputCls, cx } from "@/components/app/ui";
import { GRADES, NG_STATES, UNITS, UNITS_FOR, LIVE_PRODUCTS, type ProductKey } from "@/lib/constants";

type Defaults = Partial<{
  product: string; title: string; grade: string; unit: string; pricePerUnit: number; quantity: number; minOrder: number;
  state: string; lga: string; ffa: number | null; moisture: number | null; dobi: number | null; colour: string | null;
  ripeness: number | null; bunchWeight: number | null; oer: number | null; variety: string | null; readyDate: Date | null;
  description: string | null; photoIds: string;
}>;

const n = (v: number | null | undefined) => (v == null ? "" : String(v));

export default function ListingForm({ action, defaults = {}, submitLabel, defaultProduct }: { action: FormAction; defaults?: Defaults; submitLabel: string; defaultProduct: ProductKey }) {
  const [product, setProduct] = useState<ProductKey>((defaults.product as ProductKey) ?? defaultProduct);
  const isOil = product === "PALM_OIL";
  const photos = defaults.photoIds?.split(",").filter(Boolean) ?? [];

  return (
    <ActionForm action={action} className="space-y-7">
      <fieldset>
        <legend className="mb-2 font-mono text-[11px] uppercase tracking-[0.16em] text-ink/65">Product</legend>
        <div className="flex flex-wrap gap-2">
          {LIVE_PRODUCTS.map((p) => (
            <label key={p.key} className="cursor-pointer">
              <input type="radio" name="product" value={p.key} checked={product === p.key} onChange={() => setProduct(p.key)} className="peer sr-only" />
              <span className="inline-flex h-11 items-center rounded-full border border-ink/25 px-5 text-sm font-semibold transition peer-checked:bg-ink peer-checked:text-flax peer-focus-visible:ring-2 peer-focus-visible:ring-moss">{p.name} <span className="ml-1.5 font-mono text-[10px] opacity-60">{p.short}</span></span>
            </label>
          ))}
        </div>
      </fieldset>

      <Field label="Title"><input name="title" required defaultValue={defaults.title} placeholder={isOil ? "Fresh special palm oil, low FFA" : "Tenera FFB, harvested this week"} className={inputCls} /></Field>

      <fieldset>
        <legend className="mb-2 font-mono text-[11px] uppercase tracking-[0.16em] text-ink/65">Grade</legend>
        <div className="flex flex-wrap gap-2">
          {GRADES[product].map((g, i) => (
            <label key={g.key} className="cursor-pointer">
              <input type="radio" name="grade" value={g.key} defaultChecked={defaults.grade ? defaults.grade === g.key : i === 0} className="peer sr-only" />
              <span className="inline-flex h-10 items-center gap-2 rounded-full border border-ink/25 px-4 text-sm font-medium transition peer-checked:bg-ink peer-checked:text-flax peer-focus-visible:ring-2 peer-focus-visible:ring-moss">{g.label}<span className="text-xs opacity-60">{g.hint}</span></span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-4">
        <Field label="Price (₦)"><input name="price" required inputMode="decimal" defaultValue={defaults.pricePerUnit ? defaults.pricePerUnit / 100 : ""} placeholder="1650000" className={inputCls} /></Field>
        <Field label="Per">
          <select key={product} name="unit" defaultValue={defaults.unit ?? UNITS_FOR[product][0]} className={inputCls}>
            {UNITS_FOR[product].map((u) => <option key={u} value={u}>{UNITS[u].label}</option>)}
          </select>
        </Field>
        <Field label="Available"><input name="quantity" type="number" step="any" min="0" required defaultValue={n(defaults.quantity)} placeholder="20" className={inputCls} /></Field>
        <Field label="Minimum order"><input name="minOrder" type="number" step="any" min="0" defaultValue={n(defaults.minOrder ?? 1)} className={inputCls} /></Field>
      </div>

      <div>
        <p className="mb-2 font-mono text-[11px] uppercase tracking-[0.16em] text-ink/65">Quality details · shown to buyers</p>
        {isOil ? (
          <div className="grid gap-4 sm:grid-cols-4">
            <Field label="FFA %" hint="Free fatty acid"><input name="ffa" type="number" step="0.1" min="0" max="100" defaultValue={n(defaults.ffa)} placeholder="3.5" className={inputCls} /></Field>
            <Field label="M&I %" hint="Moisture & impurities"><input name="moisture" type="number" step="0.01" min="0" max="100" defaultValue={n(defaults.moisture)} placeholder="0.25" className={inputCls} /></Field>
            <Field label="DOBI" hint="Bleachability"><input name="dobi" type="number" step="0.1" min="0" max="10" defaultValue={n(defaults.dobi)} placeholder="2.4" className={inputCls} /></Field>
            <Field label="Colour"><input name="colour" defaultValue={defaults.colour ?? ""} placeholder="Deep orange-red" className={inputCls} /></Field>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-4">
            <Field label="Variety">
              <select name="variety" defaultValue={defaults.variety ?? "Tenera"} className={inputCls}>
                {["Tenera", "Dura", "Pisifera", "Mixed"].map((v) => <option key={v}>{v}</option>)}
              </select>
            </Field>
            <Field label="Ripe bunches %"><input name="ripeness" type="number" step="1" min="0" max="100" defaultValue={n(defaults.ripeness)} placeholder="92" className={inputCls} /></Field>
            <Field label="Avg bunch kg"><input name="bunchWeight" type="number" step="0.1" min="0" defaultValue={n(defaults.bunchWeight)} placeholder="18" className={inputCls} /></Field>
            <Field label="OER %" hint="Oil extraction rate"><input name="oer" type="number" step="0.1" min="0" max="100" defaultValue={n(defaults.oer)} placeholder="22" className={inputCls} /></Field>
          </div>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="State">
          <select name="state" required defaultValue={defaults.state ?? ""} className={inputCls}>
            <option value="" disabled>Choose state</option>
            {NG_STATES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </Field>
        <Field label="LGA"><input name="lga" required defaultValue={defaults.lga} className={inputCls} /></Field>
        <Field label="Ready from" hint="Optional"><input name="readyDate" type="date" defaultValue={defaults.readyDate ? new Date(defaults.readyDate).toISOString().slice(0, 10) : ""} className={inputCls} /></Field>
      </div>

      <Field label="Description" hint="Storage, packaging, loading, anything a buyer should know."><textarea name="description" rows={4} defaultValue={defaults.description ?? ""} className={cx(inputCls, "h-auto py-3")} /></Field>

      <div>
        <p className="mb-2 font-mono text-[11px] uppercase tracking-[0.16em] text-ink/65">Photos · up to 4</p>
        {photos.length > 0 && (
          <div className="mb-3 flex flex-wrap gap-3">
            {photos.map((p) => (
              <label key={p} className="relative block">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/api/files/${p}`} alt="" className="h-20 w-20 rounded-2xl object-cover" />
                <span className="mt-1 flex items-center gap-1 text-xs"><input type="checkbox" name={`keep_${p}`} defaultChecked /> Keep</span>
              </label>
            ))}
          </div>
        )}
        <input name="photos" type="file" multiple accept="image/jpeg,image/png,image/webp" className="block w-full text-sm file:mr-3 file:h-10 file:rounded-full file:border-0 file:bg-ink file:px-4 file:text-sm file:font-semibold file:text-flax" />
      </div>

      <Submit>{submitLabel} <Arrow /></Submit>
    </ActionForm>
  );
}
