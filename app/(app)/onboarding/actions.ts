"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { getUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { BUYER_TYPES, NG_STATES, SELLER_TYPES } from "@/lib/constants";
import type { FormState } from "@/components/app/forms";

const schema = z.object({
  accountType: z.enum(["BUYER", "SELLER"]),
  name: z.string().trim().min(2, "Enter your name.").max(80),
  businessType: z.string(),
  businessName: z.string().trim().max(120).optional(),
  state: z.enum(NG_STATES as [string, ...string[]], { message: "Choose your state." }),
});

export async function completeOnboarding(_prev: FormState, fd: FormData): Promise<FormState> {
  const user = await getUser();
  if (!user) redirect("/login");

  const parsed = schema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const d = parsed.data;
  const types = (d.accountType === "SELLER" ? SELLER_TYPES : BUYER_TYPES).map((t) => t.key as string);
  if (!types.includes(d.businessType)) return { error: "Choose what best describes you." };

  await db.user.update({
    where: { id: user.id },
    data: { accountType: d.accountType, name: d.name, businessType: d.businessType, businessName: d.businessName || null, state: d.state },
  });
  redirect(d.accountType === "SELLER" ? "/sell/verify" : "/market");
}
