import Link from "next/link";
import { requireSeller } from "@/lib/auth";
import { ID_TYPES, NG_STATES } from "@/lib/constants";
import { dateShort } from "@/lib/format";
import { ActionForm, Submit } from "@/components/app/forms";
import { Arrow, Badge, btn, Card, cx, Field, inputCls, PageTitle } from "@/components/app/ui";
import { submitVerification } from "./actions";

export const metadata = { title: "Seller verification · Agritech" };

export default async function VerifyPage() {
  const user = await requireSeller();
  const s = user.seller;
  const status = s?.status;

  return (
    <div className="mx-auto max-w-4xl">
      <PageTitle eyebrow="Verification · required to list" title={status === "APPROVED" ? "You're verified." : "Get verified."} />

      {status === "APPROVED" && (
        <Card chamfer className="!bg-moss text-flax">
          <p className="text-lg">Your seller account was approved on {dateShort(s!.reviewedAt ?? s!.submittedAt)}. Buyers see the <b>Seller ID verified</b> badge on all your listings.</p>
          <Link href="/sell/listings/new" className={cx(btn.base, "mt-5 bg-flax text-ink")}>Create a listing <Arrow /></Link>
        </Card>
      )}

      {status === "PENDING" && (
        <Card chamfer className="mb-6">
          <div className="flex flex-wrap items-center gap-3"><Badge tone="flax">Under review</Badge><span className="text-sm text-ink/70">Submitted {dateShort(s!.submittedAt)}</span></div>
          <p className="mt-3 text-ink/75">Our team is checking your ID{ s!.cacNumber ? " and CAC registration" : ""}. You'll get an SMS and WhatsApp message when it's done. You can update the details below while you wait.</p>
        </Card>
      )}

      {status === "REJECTED" && (
        <Card chamfer className="mb-6 !border-tomato/40">
          <Badge tone="tomato">Not approved</Badge>
          <p className="mt-3 text-ink/80">{s!.reviewNote ?? "Some details could not be confirmed."} Fix the details below and submit again.</p>
        </Card>
      )}

      {status !== "APPROVED" && (
        <div className="grid gap-6 md:grid-cols-[1fr_300px]">
          <Card chamfer className="!p-7">
            <ActionForm action={submitVerification} className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label={user.businessType === "MILL" ? "Mill name" : "Farm or business name"}>
                  <input name="businessName" required defaultValue={s?.businessName ?? user.businessName ?? ""} className={inputCls} />
                </Field>
                <Field label="CAC number" hint={user.businessType === "MILL" ? "Required for mills" : "Optional for farmers"}>
                  <input name="cacNumber" defaultValue={s?.cacNumber ?? ""} placeholder="RC 1234567" className={inputCls} />
                </Field>
                <Field label="ID type">
                  <select name="idType" defaultValue={s?.idType ?? "NIN"} className={inputCls}>
                    {ID_TYPES.map((t) => <option key={t.key} value={t.key}>{t.label}</option>)}
                  </select>
                </Field>
                <Field label="ID photo or scan" hint={s?.idDocId ? "Uploaded. Choose a file only to replace it." : "JPG, PNG or PDF, under 6 MB"}>
                  <input name="idDoc" type="file" accept="image/jpeg,image/png,image/webp,application/pdf" required={!s?.idDocId} className="block w-full text-sm file:mr-3 file:h-10 file:rounded-full file:border-0 file:bg-ink file:px-4 file:text-sm file:font-semibold file:text-flax" />
                </Field>
                <Field label="CAC certificate" hint={s?.cacDocId ? "Uploaded. Choose a file only to replace it." : "Optional"}>
                  <input name="cacDoc" type="file" accept="image/jpeg,image/png,image/webp,application/pdf" className="block w-full text-sm file:mr-3 file:h-10 file:rounded-full file:border-0 file:bg-cream file:px-4 file:text-sm file:font-semibold file:text-ink file:ring-1 file:ring-ink/20" />
                </Field>
                <Field label="State">
                  <select name="state" required defaultValue={s?.state ?? user.state ?? ""} className={inputCls}>
                    <option value="" disabled>Choose state</option>
                    {NG_STATES.map((st) => <option key={st}>{st}</option>)}
                  </select>
                </Field>
                <Field label="LGA"><input name="lga" required defaultValue={s?.lga ?? ""} placeholder="Ovia North-East" className={inputCls} /></Field>
              </div>
              <Field label="Farm or mill address"><textarea name="address" required rows={2} defaultValue={s?.address ?? ""} className={cx(inputCls, "h-auto py-3")} /></Field>
              <Submit>{status ? "Update and resubmit" : "Submit for review"} <Arrow /></Submit>
            </ActionForm>
          </Card>
          <aside className="space-y-3 text-sm text-ink/75">
            {[
              ["ID kept private", "Your ID is checked by our team and never shown to buyers."],
              ["Admin approval", "A person reviews every seller before their listings go live."],
              ["Escrow until delivery", "Buyers pay into escrow; you're paid when they confirm delivery."],
            ].map(([t, b]) => (
              <Card key={t} className="!p-4"><p className="font-semibold text-ink">✓ {t}</p><p className="mt-1">{b}</p></Card>
            ))}
          </aside>
        </div>
      )}
    </div>
  );
}
