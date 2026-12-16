import "server-only";
import { db } from "./db";

type Channel = "sms" | "whatsapp";

/**
 * Send a text to a phone number. NOTIFY_PROVIDER=console only logs (development);
 * NOTIFY_PROVIDER=termii sends through Termii (SMS via the "generic" route,
 * WhatsApp via the "whatsapp" channel, which needs a WhatsApp-enabled Termii sender).
 */
export async function sendText(to: string, text: string, channel: Channel = "sms") {
  const provider = process.env.NOTIFY_PROVIDER ?? "console";

  if (provider === "termii") {
    const base = process.env.TERMII_BASE_URL ?? "https://api.ng.termii.com";
    const res = await fetch(`${base}/api/sms/send`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        api_key: process.env.TERMII_API_KEY,
        to: to.replace(/^\+/, ""),
        from: process.env.TERMII_SENDER_ID ?? "Agritech",
        sms: text,
        type: "plain",
        channel: channel === "whatsapp" ? "whatsapp" : "generic",
      }),
    });
    if (!res.ok) {
      console.error(`[notify] termii ${channel} failed`, res.status, await res.text().catch(() => ""));
      return false;
    }
    return true;
  }

  console.log(`[notify:${channel}] to ${to}: ${text}`);
  return true;
}

/**
 * Notify a user: stored in-app, plus SMS and WhatsApp. Failures to send never
 * break the action that triggered them.
 */
export async function notify(
  userId: string,
  n: { title: string; body: string; href?: string },
) {
  const user = await db.user.findUnique({ where: { id: userId }, select: { phone: true } });
  if (!user) return;
  await db.notification.create({ data: { userId, ...n } });

  const link = n.href ? ` ${(process.env.APP_URL ?? "").replace(/\/$/, "")}${n.href}` : "";
  const text = `${n.title}: ${n.body}${link}`;
  await Promise.allSettled([sendText(user.phone, text, "sms"), sendText(user.phone, text, "whatsapp")]);
}

export async function notifyAdmins(n: { title: string; body: string; href?: string }) {
  const admins = await db.user.findMany({ where: { isAdmin: true }, select: { id: true } });
  await Promise.allSettled(admins.map((a) => notify(a.id, n)));
}
