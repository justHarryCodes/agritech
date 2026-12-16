import "server-only";
import { createHmac, randomBytes, randomInt, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { db } from "./db";
import { normalizePhone } from "./phone";
import { sendText } from "./notify";

const SESSION_COOKIE = "ag_session";
const SESSION_DAYS = 30;
const OTP_MINUTES = 10;
const OTP_MAX_ATTEMPTS = 5;
const OTP_PER_HOUR = 5;
const OTP_COOLDOWN_S = 45;

function secret() {
  const s = process.env.AUTH_SECRET;
  if (!s || s === "change-me") {
    if (process.env.NODE_ENV === "production") throw new Error("AUTH_SECRET is not set");
    return "dev-secret";
  }
  return s;
}

function hash(value: string) {
  return createHmac("sha256", secret()).update(value).digest("hex");
}

export type OtpResult = { ok: true; phone: string; devCode?: string } | { ok: false; error: string };

/** Create and send a one-time code to a phone number. */
export async function requestOtp(raw: string): Promise<OtpResult> {
  const phone = normalizePhone(raw);
  if (!phone) return { ok: false, error: "Enter a valid Nigerian phone number." };

  const hourAgo = new Date(Date.now() - 60 * 60 * 1000);
  const recent = await db.otpCode.findMany({
    where: { phone, createdAt: { gt: hourAgo } },
    orderBy: { createdAt: "desc" },
  });
  if (recent.length >= OTP_PER_HOUR) {
    return { ok: false, error: "Too many codes requested. Try again in an hour." };
  }
  if (recent[0] && Date.now() - recent[0].createdAt.getTime() < OTP_COOLDOWN_S * 1000) {
    return { ok: false, error: `Wait ${OTP_COOLDOWN_S} seconds before asking for a new code.` };
  }

  const code = randomInt(0, 1_000_000).toString().padStart(6, "0");
  await db.otpCode.create({
    data: {
      phone,
      codeHash: hash(`${phone}:${code}`),
      expiresAt: new Date(Date.now() + OTP_MINUTES * 60 * 1000),
    },
  });

  await sendText(phone, `Your Agritech code is ${code}. It expires in ${OTP_MINUTES} minutes. Never share it.`);

  const devCode = (process.env.NOTIFY_PROVIDER ?? "console") === "console" && process.env.NODE_ENV !== "production" ? code : undefined;
  return { ok: true, phone, devCode };
}

/** Check and use up a code, without signing anyone in. */
export async function checkOtp(raw: string, code: string): Promise<{ ok: true; phone: string } | { ok: false; error: string }> {
  const phone = normalizePhone(raw);
  if (!phone || !/^\d{6}$/.test(code)) return { ok: false, error: "Enter the 6-digit code." };

  const otp = await db.otpCode.findFirst({
    where: { phone, usedAt: null, expiresAt: { gt: new Date() } },
    orderBy: { createdAt: "desc" },
  });
  if (!otp) return { ok: false, error: "This code has expired. Request a new one." };
  if (otp.attempts >= OTP_MAX_ATTEMPTS) return { ok: false, error: "Too many wrong attempts. Request a new code." };

  const a = Buffer.from(otp.codeHash, "hex");
  const b = Buffer.from(hash(`${phone}:${code}`), "hex");
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    await db.otpCode.update({ where: { id: otp.id }, data: { attempts: { increment: 1 } } });
    return { ok: false, error: "That code is not right." };
  }
  // guard against the same code being used twice at once
  const used = await db.otpCode.updateMany({ where: { id: otp.id, usedAt: null }, data: { usedAt: new Date() } });
  if (used.count !== 1) return { ok: false, error: "This code was already used. Request a new one." };
  return { ok: true, phone };
}

/** Check a code; on success create the user if needed and start a session. */
export async function verifyOtp(raw: string, code: string): Promise<{ ok: true; isNew: boolean } | { ok: false; error: string }> {
  const checked = await checkOtp(raw, code);
  if (!checked.ok) return checked;
  const phone = checked.phone;

  const adminPhones = (process.env.ADMIN_PHONES ?? "")
    .split(",")
    .map((p) => normalizePhone(p.trim()))
    .filter(Boolean);

  let user = await db.user.findUnique({ where: { phone } });
  const isNew = !user;
  if (!user) {
    user = await db.user.create({ data: { phone, isAdmin: adminPhones.includes(phone) } });
  } else if (!user.isAdmin && adminPhones.includes(phone)) {
    user = await db.user.update({ where: { id: user.id }, data: { isAdmin: true } });
  }

  await startSession(user.id);
  return { ok: true, isNew: isNew || !user.accountType };
}

async function startSession(userId: string) {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
  await db.session.create({ data: { userId, tokenHash: hash(token), expiresAt } });
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

export async function endSession() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) await db.session.deleteMany({ where: { tokenHash: hash(token) } });
  jar.delete(SESSION_COOKIE);
}

/** The signed-in user, or null. Cached per request. */
export const getUser = cache(async () => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const session = await db.session.findUnique({
    where: { tokenHash: hash(token) },
    include: { user: { include: { seller: true } } },
  });
  if (!session || session.expiresAt < new Date()) return null;
  return session.user;
});

export type CurrentUser = NonNullable<Awaited<ReturnType<typeof getUser>>>;

/** Signed in and onboarded, else redirect. */
export async function requireUser(next?: string) {
  const user = await getUser();
  if (!user) redirect(`/login${next ? `?next=${encodeURIComponent(next)}` : ""}`);
  if (!user.accountType) redirect("/onboarding");
  return user;
}

export async function requireSeller() {
  const user = await requireUser();
  if (user.accountType !== "SELLER") redirect("/dashboard");
  return user;
}

export async function requireApprovedSeller() {
  const user = await requireSeller();
  if (user.seller?.status !== "APPROVED") redirect("/sell/verify");
  return user;
}

export async function requireAdmin() {
  const user = await getUser();
  if (!user) redirect("/login?next=/admin");
  if (!user.isAdmin) redirect("/dashboard");
  return user;
}
