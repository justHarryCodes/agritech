"use server";

import { z } from "zod";
import { db } from "@/lib/db";
import { normalizePhone } from "@/lib/phone";
import { headers } from "next/headers";
import { notifyAdmins, sendText } from "@/lib/notify";
import { checkOtp, requestOtp } from "@/lib/auth";
import { CATEGORY_CHOICES, categoryLabel, isRole, painFor } from "@/lib/join";

export type PublicFormState = { ok?: string; error?: string } | undefined;

const email = z.string().email();

function contactValue(raw: string) {
  const t = raw.trim();
  const phone = normalizePhone(t);
  if (phone) return phone;
  if (email.safeParse(t).success) return t.toLowerCase();
  return null;
}

// ---- Join flow: questions, then a phone number checked by OTP, then the waitlist ----

// Codes sent from the public page, per IP address, per hour (on top of the per-number limits).
const CODES_PER_IP_HOUR = 8;
const ipLog = new Map<string, number[]>();

async function clientIp() {
  const h = await headers();
  return (h.get("x-forwarded-for")?.split(",")[0] ?? h.get("x-real-ip") ?? "unknown").trim();
}

function ipAllowed(ip: string) {
  const hourAgo = Date.now() - 60 * 60 * 1000;
  const recent = (ipLog.get(ip) ?? []).filter((t) => t > hourAgo);
  if (recent.length >= CODES_PER_IP_HOUR) return false;
  recent.push(Date.now());
  ipLog.set(ip, recent);
  if (ipLog.size > 5000) ipLog.clear(); // keep memory bounded
  return true;
}

export type JoinCodeResult = { ok: true; devCode?: string } | { ok: false; error: string };

export async function sendJoinCode(rawPhone: string, website?: string): Promise<JoinCodeResult> {
  if (website) return { ok: true }; // honeypot
  if (!normalizePhone(rawPhone)) return { ok: false, error: "That doesn't look like a Nigerian number. Try 0803 123 4567." };
  if (!ipAllowed(await clientIp())) return { ok: false, error: "Too many codes from this connection. Try again in an hour." };
  const r = await requestOtp(rawPhone);
  return r.ok ? { ok: true, devCode: r.devCode } : { ok: false, error: r.error };
}

export type JoinAnswers = { role: string; category: string; pain: string; name: string; phone: string; code: string };
export type JoinResult = { ok: true; position: number; firstName: string; returning: boolean } | { ok: false; error: string; step?: "name" | "phone" | "code" };

export async function confirmJoin(a: JoinAnswers): Promise<JoinResult> {
  if (!isRole(a.role)) return { ok: false, error: "Choose buy or sell first." };
  const role = a.role;
  if (!CATEGORY_CHOICES[role].some((c) => c.key === a.category)) return { ok: false, error: "Choose what you trade." };
  const pain = painFor(role, a.pain) ? a.pain : null;
  const name = a.name.trim().replace(/\s+/g, " ").slice(0, 80);
  if (name.length < 2) return { ok: false, error: "Tell us your name.", step: "name" };

  const checked = await checkOtp(a.phone, a.code.trim());
  if (!checked.ok) return { ok: false, error: checked.error, step: "code" };
  const phone = checked.phone;

  const existing = await db.waitlistEntry.findUnique({ where: { contact: phone } });
  const entry = existing
    ? await db.waitlistEntry.update({
        where: { id: existing.id },
        data: { role, name, category: a.category, pain, verifiedAt: existing.verifiedAt ?? new Date() },
      })
    : await db.waitlistEntry.create({ data: { contact: phone, role, name, category: a.category, pain, verifiedAt: new Date() } });

  const position = await db.waitlistEntry.count({
    where: { role, verifiedAt: { not: null }, createdAt: { lte: entry.createdAt } },
  });
  const firstName = name.split(" ")[0];
  const what = categoryLabel(role, a.category).toLowerCase();

  if (!existing) {
    await sendText(
      phone,
      role === "SELLER"
        ? `Welcome to Agritech, ${firstName}. You're on the list to sell ${what}. We'll call to verify you before launch, so you can list on day one.`
        : `Welcome to Agritech, ${firstName}. You're on the list to buy ${what}. We'll text you the day verified listings go live.`,
    ).catch(() => {});
    await notifyAdmins({ title: "New waitlist sign-up", body: `${name} · ${role === "SELLER" ? "sells" : "buys"} ${what}`, href: "/admin/waitlist" }).catch(() => {});
  }
  return { ok: true, position, firstName, returning: !!existing?.verifiedAt };
}

export async function sendContact(_prev: PublicFormState, fd: FormData): Promise<PublicFormState> {
  if (fd.get("website")) return { ok: "Thanks, we'll reply soon." };
  const name = String(fd.get("name") ?? "").trim().slice(0, 80);
  const contact = contactValue(String(fd.get("contact") ?? ""));
  const message = String(fd.get("message") ?? "").trim().slice(0, 2000);
  if (name.length < 2) return { error: "Enter your name." };
  if (!contact) return { error: "Enter a phone number or email so we can reply." };
  if (message.length < 5) return { error: "Write a message." };

  const recent = await db.contactMessage.count({ where: { contact, createdAt: { gt: new Date(Date.now() - 10 * 60 * 1000) } } });
  if (recent >= 3) return { error: "Thanks, we already have your messages. We'll reply soon." };
  await db.contactMessage.create({ data: { name, contact, message } });
  await notifyAdmins({ title: "New contact message", body: `${name}: ${message.slice(0, 120)}`, href: "/admin/waitlist" }).catch(() => {});
  return { ok: "Thanks, we'll reply soon." };
}
