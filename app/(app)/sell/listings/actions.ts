"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireApprovedSeller, requireSeller } from "@/lib/auth";
import { db } from "@/lib/db";
import { saveUpload } from "@/lib/uploads";
import { NG_STATES, UNITS_FOR, type ProductKey } from "@/lib/constants";
import type { FormState } from "@/components/app/forms";

const num = (min: number, max: number) =>
  z.preprocess((v) => (v === "" || v == null ? undefined : Number(v)), z.number().min(min).max(max).optional());

const schema = z.object({
  product: z.enum(["PALM_OIL", "PALM_FRUIT"]),
  title: z.string().trim().min(4, "Give the listing a short title.").max(90),
  grade: z.enum(["A", "B", "C"]),
  unit: z.enum(["TONNE", "DRUM", "KEG"]),
  price: z.preprocess((v) => Number(String(v).replace(/[,\s₦]/g, "")), z.number({ message: "Enter a price." }).positive("Enter a price.").max(1_000_000_000)),
  quantity: z.preprocess(Number, z.number().positive("Enter how much is available.").max(1_000_000)),
  minOrder: z.preprocess((v) => (v === "" ? 1 : Number(v)), z.number().positive().max(1_000_000)),
  state: z.enum(NG_STATES as [string, ...string[]], { message: "Choose a state." }),
  lga: z.string().trim().min(2, "Enter the LGA.").max(60),
  ffa: num(0, 100),
  moisture: num(0, 100),
  dobi: num(0, 10),
  colour: z.string().trim().max(40).optional(),
  ripeness: num(0, 100),
  bunchWeight: num(0, 100),
  oer: num(0, 100),
  variety: z.string().trim().max(30).optional(),
  readyDate: z.preprocess((v) => (v ? new Date(String(v)) : undefined), z.date().optional()),
  description: z.string().trim().max(1500).optional(),
});

async function parse(fd: FormData, sellerId: string) {
  const raw = Object.fromEntries([...fd.entries()].filter(([, v]) => typeof v === "string"));
  const parsed = schema.safeParse(raw);
  if (!parsed.success) return { error: parsed.error.issues[0].message } as const;
  const d = parsed.data;
  if (!UNITS_FOR[d.product as ProductKey].includes(d.unit)) return { error: "That unit isn't available for this product." } as const;
  if (d.minOrder > d.quantity) return { error: "Minimum order can't be more than what's available." } as const;

  const photos: string[] = [];
  try {
    for (const f of fd.getAll("photos").slice(0, 4)) {
      const saved = await saveUpload(f as File, sellerId, "LISTING_PHOTO", { imagesOnly: true });
      if (saved) photos.push(saved.id);
    }
  } catch (e) {
    return { error: (e as Error).message } as const;
  }

  const isOil = d.product === "PALM_OIL";
  return {
    data: {
      product: d.product,
      title: d.title,
      grade: d.grade,
      unit: d.unit,
      pricePerUnit: Math.round(d.price * 100),
      quantity: d.quantity,
      minOrder: d.minOrder,
      state: d.state,
      lga: d.lga,
      ffa: isOil ? d.ffa ?? null : null,
      moisture: isOil ? d.moisture ?? null : null,
      dobi: isOil ? d.dobi ?? null : null,
      colour: isOil ? d.colour || null : null,
      ripeness: !isOil ? d.ripeness ?? null : null,
      bunchWeight: !isOil ? d.bunchWeight ?? null : null,
      oer: !isOil ? d.oer ?? null : null,
      variety: !isOil ? d.variety || null : null,
      readyDate: d.readyDate ?? null,
      description: d.description || null,
    },
    photos,
  } as const;
}

export async function createListing(_prev: FormState, fd: FormData): Promise<FormState> {
  const user = await requireApprovedSeller();
  const r = await parse(fd, user.id);
  if ("error" in r) return { error: r.error };
  const listing = await db.listing.create({ data: { ...r.data, sellerId: user.id, photoIds: r.photos.join(",") } });
  revalidatePath("/market");
  redirect(`/listings/${listing.id}?created=1`);
}

export async function updateListing(id: string, _prev: FormState, fd: FormData): Promise<FormState> {
  const user = await requireApprovedSeller();
  const existing = await db.listing.findFirst({ where: { id, sellerId: user.id } });
  if (!existing) return { error: "Listing not found." };
  const r = await parse(fd, user.id);
  if ("error" in r) return { error: r.error };
  const keep = existing.photoIds.split(",").filter((p) => p && fd.get(`keep_${p}`) === "on");
  await db.listing.update({
    where: { id },
    data: { ...r.data, photoIds: [...keep, ...r.photos].slice(0, 4).join(","), status: existing.status === "SOLD" && r.data.quantity > 0 ? "ACTIVE" : existing.status },
  });
  revalidatePath("/market");
  redirect(`/listings/${id}`);
}

export async function setListingStatus(fd: FormData) {
  const user = await requireSeller();
  const id = String(fd.get("id"));
  const status = String(fd.get("status"));
  if (!["ACTIVE", "PAUSED", "SOLD"].includes(status)) return;
  if (status === "ACTIVE" && user.seller?.status !== "APPROVED") return;
  await db.listing.updateMany({ where: { id, sellerId: user.id, status: { not: "REMOVED" } }, data: { status } });
  revalidatePath("/sell/listings");
  revalidatePath("/market");
  revalidatePath(`/listings/${id}`);
}
