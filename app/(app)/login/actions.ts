"use server";

import { requestOtp, verifyOtp } from "@/lib/auth";

export type LoginState = { step: "phone" | "code"; phone?: string; error?: string; devCode?: string; isNew?: boolean; done?: boolean };

export async function sendCode(_prev: LoginState, fd: FormData): Promise<LoginState> {
  const raw = String(fd.get("phone") ?? "");
  const res = await requestOtp(raw);
  if (!res.ok) return { step: fd.get("resend") ? "code" : "phone", phone: raw, error: res.error };
  return { step: "code", phone: res.phone, devCode: res.devCode };
}

export async function checkCode(_prev: LoginState, fd: FormData): Promise<LoginState> {
  const phone = String(fd.get("phone") ?? "");
  const code = String(fd.get("code") ?? "").replace(/\D/g, "");
  const res = await verifyOtp(phone, code);
  if (!res.ok) return { step: "code", phone, error: res.error };
  return { step: "code", phone, done: true, isNew: res.isNew };
}
