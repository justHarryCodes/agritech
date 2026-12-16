"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { notify } from "@/lib/notify";
import { newOrderRef, priceOrder } from "@/lib/orders";
import { NG_STATES } from "@/lib/constants";
import { naira, qty, scrubContacts } from "@/lib/format";
import type { FormState } from "@/components/app/forms";

const orderSchema = z.object({
  quantity: z.preprocess(Number, z.number().positive("Enter a quantity.")),
  deliveryState: z.enum(NG_STATES as [string, ...string[]], { message: "Choose where it should be delivered." }),
  deliveryNote: z.string().trim().max(500).optional(),
});

export async function requestOrder(listingId: string, _prev: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser(`/listings/${listingId}`);
  if (user.accountType !== "BUYER") return { error: "Only buyer accounts can place orders." };

  const listing = await db.listing.findUnique({ where: { id: listingId }, include: { seller: { include: { seller: true } } } });
  if (!listing || listing.status !== "ACTIVE" || listing.seller.seller?.status !== "APPROVED") return { error: "This listing is not available." };
  if (listing.sellerId === user.id) return { error: "You can't order your own listing." };

  const parsed = orderSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const d = parsed.data;
  if (d.quantity < listing.minOrder) return { error: `Minimum order is ${qty(listing.minOrder, listing.unit)}.` };
  if (d.quantity > listing.quantity) return { error: `Only ${qty(listing.quantity, listing.unit)} available.` };

  const price = priceOrder(listing.pricePerUnit, d.quantity);
  let ref = newOrderRef();
  while (await db.order.findUnique({ where: { ref } })) ref = newOrderRef();

  const order = await db.order.create({
    data: {
      ref,
      listingId,
      buyerId: user.id,
      sellerId: listing.sellerId,
      quantity: d.quantity,
      unit: listing.unit,
      pricePerUnit: listing.pricePerUnit,
      ...price,
      deliveryState: d.deliveryState,
      deliveryNote: d.deliveryNote || null,
      events: { create: { actorId: user.id, status: "REQUESTED", note: d.deliveryNote || "Order requested." } },
    },
  });
  await notify(listing.sellerId, {
    title: "New order request",
    body: `${ref} · ${qty(d.quantity, listing.unit)} of ${listing.title} · ${naira(price.subtotal)} to ${d.deliveryState}`,
    href: `/orders/${order.id}`,
  });
  redirect(`/orders/${order.id}`);
}

export async function sendEnquiry(listingId: string, _prev: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser(`/listings/${listingId}`);
  const body = String(fd.get("body") ?? "").trim();
  if (body.length < 2) return { error: "Write a message." };
  if (body.length > 2000) return { error: "Keep it under 2000 characters." };

  const listing = await db.listing.findUnique({ where: { id: listingId } });
  if (!listing || listing.status === "REMOVED") return { error: "This listing is not available." };
  if (listing.sellerId === user.id) return { error: "This is your own listing." };

  const conv = await db.conversation.upsert({
    where: { listingId_buyerId: { listingId, buyerId: user.id } },
    create: { listingId, buyerId: user.id, sellerId: listing.sellerId },
    update: {},
  });
  await db.message.create({ data: { conversationId: conv.id, authorId: user.id, body: scrubContacts(body) } });
  await db.conversation.update({ where: { id: conv.id }, data: { updatedAt: new Date() } });
  await notify(listing.sellerId, { title: "New enquiry", body: `About “${listing.title}”: ${body.slice(0, 120)}`, href: `/messages/${conv.id}` });
  redirect(`/messages/${conv.id}`);
}
