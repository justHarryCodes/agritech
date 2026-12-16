"use client";

import { useActionState, useEffect, useRef } from "react";
import { useFormStatus } from "react-dom";
import { btn, cx } from "./ui";

export type FormState = { error?: string; ok?: string; fields?: Record<string, string> } | undefined;
export type FormAction = (prev: FormState, fd: FormData) => Promise<FormState>;

export function Submit({ children, variant = "dark", className, name, value }: { children: React.ReactNode; variant?: "dark" | "moss" | "light" | "danger"; className?: string; name?: string; value?: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" name={name} value={value} disabled={pending} className={cx(btn.base, btn[variant], className)}>
      {pending ? "Working…" : children}
    </button>
  );
}

/** A form bound to a server action, showing its error / success message. */
export function ActionForm({
  action,
  children,
  className,
  resetOnOk,
  confirm,
}: {
  action: FormAction;
  children: React.ReactNode;
  className?: string;
  resetOnOk?: boolean;
  confirm?: string;
}) {
  const [state, formAction] = useActionState(action, undefined);
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state?.ok && resetOnOk) ref.current?.reset();
  }, [state, resetOnOk]);

  return (
    <form
      ref={ref}
      action={formAction}
      className={className}
      onSubmit={(e) => {
        if (confirm && !window.confirm(confirm)) e.preventDefault();
      }}
    >
      {children}
      {state?.error && <p role="alert" className="mt-3 rounded-2xl bg-tomato/10 px-4 py-2.5 text-sm font-medium text-tomato">{state.error}</p>}
      {state?.ok && <p role="status" className="mt-3 rounded-2xl bg-moss/10 px-4 py-2.5 text-sm font-medium text-moss">{state.ok}</p>}
    </form>
  );
}
