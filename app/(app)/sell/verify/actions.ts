"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireSeller } from "@/lib/auth";
import { db } from "@/lib/db";
import { saveUpload } from "@/lib/uploads";
import { notifyAdmins } from "@/lib/notify";
import { ID_TYPES, NG_STATES } from "@/lib/constants";
import type { FormState } from "@/components/app/forms";

const schema = z.object({
  businessName: z.string().trim().min(2, "Enter your farm or mill name.").max(120),
  cacNumber: z.string().trim().max(20).regex(/^((RC|BN|IT)?\s?\d{4,10})?$/i, "CAC number looks wrong, e.g. RC 1234567 or BN 3456789.").optional(),
  idType: z.enum(ID_TYPES.map((t) => t.key) as [string, ...string[]]),
  state: z.enum(NG_STATES as [string, ...string[]], { message: "Choose your state." }),
  lga: z.string().trim().min(2, "Enter your LGA.").max(60),
  address: z.string().trim().min(5, "Enter the farm or mill address.").max(240),
});

export async function submitVerification(_prev: FormState, fd: FormData): Promise<FormState> {
  const user = await requireSeller();
  if (user.seller?.status === "APPROVED") return { error: "You are already verified." };

  const parsed = schema.safeParse({
    businessName: fd.get("businessName"),
    cacNumber: fd.get("cacNumber") || undefined,
    idType: fd.get("idType"),
    state: fd.get("state"),
    lga: fd.get("lga"),
    address: fd.get("address"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const d = parsed.data;

  // Mills are companies and must give a CAC number; smallholder farmers may not have one.
  if (user.businessType === "MILL" && !d.cacNumber) return { error: "Mills need a CAC registration number." };

  let idDocId = user.seller?.idDocId ?? null;
  let cacDocId = user.seller?.cacDocId ?? null;
  try {
    const idDoc = await saveUpload(fd.get("idDoc") as File | null, user.id, "ID_DOC");
    const cacDoc = await saveUpload(fd.get("cacDoc") as File | null, user.id, "CAC_DOC");
    if (idDoc) idDocId = idDoc.id;
    if (cacDoc) cacDocId = cacDoc.id;
  } catch (e) {
    return { error: (e as Error).message };
  }
  if (!idDocId) return { error: "Upload a photo of your ID." };

  const data = {
    businessName: d.businessName,
    cacNumber: d.cacNumber ? d.cacNumber.toUpperCase().replace(/\s+/g, " ") : null,
    idType: d.idType,
    idDocId,
    cacDocId,
    state: d.state,
    lga: d.lga,
    address: d.address,
    status: "PENDING",
    reviewNote: null,
    submittedAt: new Date(),
    reviewedAt: null,
  };
  await db.sellerProfile.upsert({ where: { userId: user.id }, create: { userId: user.id, ...data }, update: data });
  await db.user.update({ where: { id: user.id }, data: { businessName: d.businessName } });
  await notifyAdmins({ title: "Seller awaiting verification", body: d.businessName, href: `/admin/sellers/${user.id}` });

  revalidatePath("/sell/verify");
  return { ok: "Submitted. We'll text you when your account is approved, usually within one working day." };
}
