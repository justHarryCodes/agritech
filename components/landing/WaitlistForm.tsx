"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { sendContact, type PublicFormState } from "@/app/actions";

const input =
  "h-12 w-full rounded-full border-2 border-black/80 bg-transparent px-5 text-sm text-black placeholder:text-black/45 outline-none focus:border-black focus:bg-white/30";

function Go({ children }: { children: React.ReactNode }) {
  const { pending } = useFormStatus();
  return (
    <button disabled={pending} className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-black px-7 text-sm font-semibold text-[#EDE383] transition-transform duration-300 hover:scale-[1.02] disabled:opacity-60">
      {pending ? "Sending…" : children}
    </button>
  );
}

function Message({ state }: { state: PublicFormState }) {
  if (state?.error) return <p role="alert" className="text-sm font-medium text-[#C9402A]">{state.error}</p>;
  if (state?.ok) return <p role="status" className="text-sm font-semibold">{state.ok}</p>;
  return null;
}

export function ContactForm() {
  const [state, action] = useActionState(sendContact, undefined);
  return (
    <form action={action} className="space-y-3" id="contact">
      <p className="font-mono text-[11px] uppercase tracking-widest text-black/60">Questions? Partnerships?</p>
      <div className="grid gap-3 sm:grid-cols-2">
        <input name="name" required placeholder="Your name" className={input} aria-label="Your name" />
        <input name="contact" required placeholder="Phone or email" className={input} aria-label="Phone or email" />
      </div>
      <textarea name="message" required rows={3} placeholder="Message" className={`${input} h-auto rounded-3xl py-3`} aria-label="Message" />
      <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <Go>Send message</Go>
      <Message state={state} />
    </form>
  );
}
