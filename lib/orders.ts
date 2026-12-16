import "server-only";
import { randomBytes } from "node:crypto";
import { db } from "./db";
import { notify, notifyAdmins } from "./notify";
import { ORDER_STATUS, escrowFeePercent } from "./constants";
import { naira, qty } from "./format";

export function newOrderRef() {
  const alphabet = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
  const bytes = randomBytes(6);
  return "AG-" + Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("");
}

export function priceOrder(pricePerUnit: number, quantity: number) {
  const subtotal = Math.round(pricePerUnit * quantity);
  const fee = Math.round((subtotal * escrowFeePercent()) / 100);
  return { subtotal, fee, total: subtotal + fee };
}

export type OrderAction =
  | "accept"
  | "decline"
  | "cancel"
  | "fund"
  | "dispatch"
  | "confirm"
  | "dispute"
  | "release"
  | "refund";

type Actor = { id: string; isAdmin: boolean } | "system";

type Rule = {
  from: string[];
  to: string;
  who: "buyer" | "seller" | "party" | "admin" | "system";
  escrow?: string;
};

const RULES: Record<OrderAction, Rule> = {
  accept: { from: ["REQUESTED"], to: "ACCEPTED", who: "seller", escrow: "PENDING" },
  decline: { from: ["REQUESTED"], to: "DECLINED", who: "seller" },
  cancel: { from: ["REQUESTED", "ACCEPTED"], to: "CANCELLED", who: "buyer", escrow: "NONE" },
  fund: { from: ["ACCEPTED"], to: "FUNDED", who: "system", escrow: "HELD" },
  dispatch: { from: ["FUNDED"], to: "DISPATCHED", who: "seller" },
  confirm: { from: ["DISPATCHED"], to: "COMPLETED", who: "buyer", escrow: "RELEASED" },
  dispute: { from: ["FUNDED", "DISPATCHED"], to: "DISPUTED", who: "party" },
  release: { from: ["DISPUTED", "FUNDED", "DISPATCHED"], to: "COMPLETED", who: "admin", escrow: "RELEASED" },
  refund: { from: ["DISPUTED", "FUNDED", "DISPATCHED"], to: "REFUNDED", who: "admin", escrow: "REFUNDED" },
};

/** Which actions this user may take on this order right now (drives the buttons). */
export function allowedActions(
  order: { status: string; buyerId: string; sellerId: string },
  user: { id: string; isAdmin: boolean },
): OrderAction[] {
  return (Object.keys(RULES) as OrderAction[]).filter((a) => {
    const r = RULES[a];
    if (!r.from.includes(order.status)) return false;
    if (r.who === "buyer") return user.id === order.buyerId;
    if (r.who === "seller") return user.id === order.sellerId;
    if (r.who === "party") return user.id === order.buyerId || user.id === order.sellerId;
    if (r.who === "admin") return user.isAdmin;
    return false;
  });
}

/**
 * Move an order along its lifecycle. Every change writes an OrderEvent (the
 * timeline) and notifies the other side by in-app, SMS and WhatsApp.
 */
export async function transition(orderId: string, action: OrderAction, actor: Actor, note?: string) {
  const order = await db.order.findUnique({ where: { id: orderId }, include: { listing: true } });
  if (!order) throw new Error("Order not found.");
  const rule = RULES[action];

  if (actor === "system") {
    if (rule.who !== "system") throw new Error("Not allowed.");
  } else if (!allowedActions(order, actor).includes(action)) {
    throw new Error("That action is not available for this order.");
  }
  if (!rule.from.includes(order.status)) throw new Error("That action is not available for this order.");

  const actorId = actor === "system" ? null : actor.id;
  const href = `/orders/${order.id}`;

  await db.$transaction(async (tx) => {
    // Accepting reserves nothing yet; stock leaves the listing when escrow is funded.
    if (action === "accept" && order.quantity > order.listing.quantity) {
      throw new Error("Not enough stock left on the listing to accept this order.");
    }
    if (action === "fund") {
      const left = Math.max(0, order.listing.quantity - order.quantity);
      await tx.listing.update({
        where: { id: order.listingId },
        data: { quantity: left, status: left <= 0 ? "SOLD" : order.listing.status },
      });
    }
    if (action === "refund") {
      await tx.listing.update({
        where: { id: order.listingId },
        data: {
          quantity: order.listing.quantity + order.quantity,
          status: order.listing.status === "SOLD" ? "ACTIVE" : order.listing.status,
        },
      });
    }

    const updated = await tx.order.updateMany({
      where: { id: order.id, status: order.status }, // guards against double clicks / races
      data: {
        status: rule.to,
        ...(rule.escrow ? { escrowStatus: rule.escrow } : {}),
        ...(action === "dispute" ? { disputeReason: note ?? null } : {}),
      },
    });
    if (updated.count !== 1) throw new Error("This order changed in the meantime. Reload and try again.");

    if (action === "confirm") {
      await tx.orderEvent.create({ data: { orderId: order.id, actorId, status: "DELIVERED", note: "Buyer confirmed delivery." } });
    }
    await tx.orderEvent.create({
      data: {
        orderId: order.id,
        actorId,
        status: rule.to,
        note: note ?? defaultNote(action),
      },
    });
  });

  const label = ORDER_STATUS[rule.to]?.label ?? rule.to;
  const summary = `${order.ref} · ${qty(order.quantity, order.unit)} · ${naira(order.total)}`;
  const toBuyer = { title: `Order ${label}`, body: summary, href };
  const toSeller = { title: `Order ${label}`, body: summary, href };

  if (action === "dispute") {
    await notifyAdmins({ title: "Dispute opened", body: `${summary}. ${note ?? ""}`.trim(), href: `/admin/orders/${order.id}` });
  }
  if (actorId !== order.buyerId) await notify(order.buyerId, toBuyer);
  if (actorId !== order.sellerId) await notify(order.sellerId, toSeller);
}

function defaultNote(action: OrderAction) {
  switch (action) {
    case "accept": return "Seller accepted. Buyer can now pay into escrow.";
    case "decline": return "Seller declined the request.";
    case "cancel": return "Buyer cancelled.";
    case "fund": return "Payment received and held in escrow.";
    case "dispatch": return "Seller dispatched the goods.";
    case "confirm": return "Escrow released to the seller.";
    case "release": return "Admin released escrow to the seller.";
    case "refund": return "Admin refunded the buyer.";
    default: return undefined;
  }
}
