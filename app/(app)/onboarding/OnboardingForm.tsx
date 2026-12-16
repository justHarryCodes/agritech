"use client";

import { useState } from "react";
import { ActionForm, Submit } from "@/components/app/forms";
import { Field, inputCls, cx, Arrow } from "@/components/app/ui";
import { BUYER_TYPES, NG_STATES, SELLER_TYPES } from "@/lib/constants";
import { completeOnboarding } from "./actions";

export default function OnboardingForm({ defaults }: { defaults: { name?: string | null; state?: string | null } }) {
  const [role, setRole] = useState<"BUYER" | "SELLER">("BUYER");
  const types = role === "SELLER" ? SELLER_TYPES : BUYER_TYPES;

  return (
    <ActionForm action={completeOnboarding} className="space-y-6">
      <fieldset>
        <legend className="mb-2 font-mono text-[11px] uppercase tracking-[0.16em] text-ink/65">I am here to</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {([
            ["BUYER", "Buy", "Traders, refiners, mill owners, soap makers"],
            ["SELLER", "Sell", "Farmers selling palm fruit, mills selling palm oil"],
          ] as const).map(([key, title, hint]) => (
            <label key={key} className={cx("cursor-pointer rounded-3xl border-2 p-5 transition", role === key ? "border-moss bg-moss text-flax" : "border-ink/15 bg-cream hover:border-ink/40")}>
              <input type="radio" name="accountType" value={key} checked={role === key} onChange={() => setRole(key)} className="sr-only" />
              <span className="font-display block text-4xl">{title}</span>
              <span className="mt-1 block text-sm opacity-75">{hint}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-2 font-mono text-[11px] uppercase tracking-[0.16em] text-ink/65">Which describes you</legend>
        <div className="flex flex-wrap gap-2">
          {types.map((t, i) => (
            <label key={t.key} className="cursor-pointer">
              <input type="radio" name="businessType" value={t.key} defaultChecked={i === 0} className="peer sr-only" />
              <span className="inline-flex h-10 items-center rounded-full border border-ink/25 px-4 text-sm font-medium transition peer-checked:border-ink peer-checked:bg-ink peer-checked:text-flax peer-focus-visible:ring-2 peer-focus-visible:ring-moss">{t.label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Your name"><input name="name" required defaultValue={defaults.name ?? ""} className={inputCls} placeholder="Amina Bello" /></Field>
        <Field label="Business name" hint="Optional"><input name="businessName" className={inputCls} placeholder={role === "SELLER" ? "Okomu Valley Mill" : "Bello Soaps Ltd"} /></Field>
        <Field label="State">
          <select name="state" required defaultValue={defaults.state ?? ""} className={inputCls}>
            <option value="" disabled>Choose state</option>
            {NG_STATES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </Field>
      </div>

      <Submit>{role === "SELLER" ? "Continue to verification" : "Start browsing"} <Arrow /></Submit>
    </ActionForm>
  );
}
