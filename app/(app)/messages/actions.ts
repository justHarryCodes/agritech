"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { notify } from "@/lib/notify";
import { scrubContacts } from "@/lib/format";
import type { FormState } from "@/components/app/forms";

export async function sendMessage(conversationId: string, _prev: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser();
  const conv = await db.conversation.findUnique({ where: { id: conversationId }, include: { listing: { select: { title: true } } } });
  if (!conv || (conv.buyerId !== user.id && conv.sellerId !== user.id)) return { error: "Conversation not found." };
  const body = scrubContacts(String(fd.get("body") ?? "").trim());
  if (!body) return { error: "Write a message." };
  if (body.length > 2000) return { error: "Keep it under 2000 characters." };

  await db.message.create({ data: { conversationId, authorId: user.id, body } });
  await db.conversation.update({ where: { id: conversationId }, data: { updatedAt: new Date() } });
  const to = conv.buyerId === user.id ? conv.sellerId : conv.buyerId;
  await notify(to, { title: `Message from ${user.businessName ?? user.name ?? "a trader"}`, body: `${conv.listing.title}: ${body.slice(0, 120)}`, href: `/messages/${conversationId}` });
  revalidatePath(`/messages/${conversationId}`);
  return { ok: "Sent." };
}
