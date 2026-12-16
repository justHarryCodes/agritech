import { redirect } from "next/navigation";
import { getUser } from "@/lib/auth";
import { Card, PageTitle } from "@/components/app/ui";
import OnboardingForm from "./OnboardingForm";

export const metadata = { title: "Get started · Agritech" };

export default async function OnboardingPage() {
  const user = await getUser();
  if (!user) redirect("/login");
  if (user.accountType) redirect("/dashboard");

  return (
    <div className="mx-auto max-w-3xl">
      <PageTitle eyebrow="Step 1 of 2 · your account" title="Buyer or seller?" />
      <Card chamfer className="!p-7">
        <OnboardingForm defaults={{ name: user.name, state: user.state }} />
      </Card>
    </div>
  );
}
