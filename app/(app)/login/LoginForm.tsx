"use client";

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { sendCode, checkCode, type LoginState } from "./actions";
import { Submit } from "@/components/app/forms";
import { inputCls, Field, Arrow } from "@/components/app/ui";
import { maskPhone } from "@/lib/format";

export default function LoginForm({ next }: { next?: string }) {
  const router = useRouter();
  const [sent, send] = useActionState<LoginState, FormData>(sendCode, { step: "phone" });
  const [checked, check] = useActionState<LoginState, FormData>(checkCode, { step: "code" });
  const [editing, setEditing] = useState(false);

  const onCode = sent.step === "code" && !editing;
  const error = onCode ? checked.error ?? sent.error : sent.error;

  useEffect(() => {
    if (checked.done) router.replace(checked.isNew ? "/onboarding" : next || "/dashboard");
  }, [checked, next, router]);

  if (!onCode) {
    return (
      <form action={(fd) => { setEditing(false); send(fd); }} className="space-y-4">
        <Field label="Phone number" hint="We'll text you a 6-digit code. No email needed.">
          <div className="flex gap-2">
            <span className="flex h-11 items-center rounded-2xl border border-ink/20 bg-cream px-3 text-sm font-medium text-ink/70">🇳🇬 +234</span>
            <input name="phone" type="tel" inputMode="tel" autoComplete="tel" required placeholder="0803 123 4567" defaultValue={sent.phone?.replace(/^\+234/, "0")} className={inputCls} autoFocus />
          </div>
        </Field>
        {error && <p role="alert" className="text-sm font-medium text-tomato">{error}</p>}
        <Submit className="w-full">Send code <Arrow /></Submit>
      </form>
    );
  }

  return (
    <div className="space-y-4">
      <form action={check} className="space-y-4">
        <input type="hidden" name="phone" value={sent.phone} />
        <Field label={`Code sent to ${maskPhone(sent.phone!)}`}>
          <input name="code" inputMode="numeric" autoComplete="one-time-code" pattern="\d{6}" maxLength={6} required placeholder="••••••" className={`${inputCls} text-center font-mono text-2xl tracking-[0.5em]`} autoFocus />
        </Field>
        {sent.devCode && (
          <p className="rounded-2xl bg-moss/10 px-4 py-2.5 font-mono text-xs text-moss">Dev mode · SMS not sent · code: <b>{sent.devCode}</b></p>
        )}
        {error && <p role="alert" className="text-sm font-medium text-tomato">{error}</p>}
        <Submit className="w-full">Verify and continue <Arrow /></Submit>
      </form>
      <div className="flex items-center justify-between text-sm">
        <button type="button" onClick={() => setEditing(true)} className="font-medium text-ink/70 underline-offset-4 hover:underline">Change number</button>
        <form action={send}>
          <input type="hidden" name="phone" value={sent.phone} />
          <input type="hidden" name="resend" value="1" />
          <button className="font-medium text-ink/70 underline-offset-4 hover:underline">Resend code</button>
        </form>
      </div>
    </div>
  );
}
