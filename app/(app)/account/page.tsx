import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { businessTypeLabel, NG_STATES } from "@/lib/constants";
import { maskPhone } from "@/lib/format";
import { ActionForm, Submit, type FormState } from "@/components/app/forms";
import { Card, Field, inputCls, PageTitle } from "@/components/app/ui";

export const metadata = { title: "Account · Agritech" };

async function saveAccount(_prev: FormState, fd: FormData): Promise<FormState> {
  "use server";
  const user = await requireUser();
  const name = String(fd.get("name") ?? "").trim();
  const businessName = String(fd.get("businessName") ?? "").trim();
  const state = String(fd.get("state") ?? "");
  if (name.length < 2) return { error: "Enter your name." };
  if (!NG_STATES.includes(state)) return { error: "Choose a state." };
  await db.user.update({ where: { id: user.id }, data: { name: name.slice(0, 80), businessName: businessName.slice(0, 120) || null, state } });
  revalidatePath("/", "layout");
  return { ok: "Saved." };
}

export default async function AccountPage() {
  const user = await requireUser("/account");
  return (
    <div className="mx-auto max-w-2xl">
      <PageTitle eyebrow={`${user.accountType === "SELLER" ? "Seller" : "Buyer"} · ${businessTypeLabel(user.businessType)}`} title="Account." />
      <Card chamfer className="!p-7">
        <p className="mb-5 text-sm text-ink/65">Signed in as {maskPhone(user.phone)}. Your number is never shown to other users.</p>
        <ActionForm action={saveAccount} className="space-y-4">
          <Field label="Name"><input name="name" defaultValue={user.name ?? ""} className={inputCls} /></Field>
          <Field label="Business name"><input name="businessName" defaultValue={user.businessName ?? ""} className={inputCls} /></Field>
          <Field label="State">
            <select name="state" defaultValue={user.state ?? ""} className={inputCls}>{NG_STATES.map((s) => <option key={s}>{s}</option>)}</select>
          </Field>
          <Submit>Save</Submit>
        </ActionForm>
      </Card>
    </div>
  );
}
