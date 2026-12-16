import Image from "next/image";
import { redirect } from "next/navigation";
import { getUser } from "@/lib/auth";
import { Card, Eyebrow } from "@/components/app/ui";
import LoginForm from "./LoginForm";

export const metadata = { title: "Sign in · Agritech" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  const safeNext = next?.startsWith("/") && !next.startsWith("//") ? next : undefined;
  const user = await getUser();
  if (user) redirect(user.accountType ? safeNext ?? "/dashboard" : "/onboarding");

  return (
    <div className="mx-auto grid max-w-5xl items-center gap-10 md:grid-cols-[1.1fr_1fr]">
      <div>
        <Eyebrow>Buyers and sellers · one sign-in</Eyebrow>
        <h1 className="font-display mt-3 text-[clamp(3rem,8vw,6rem)] leading-[0.9]">Farm to<br /><span className="text-moss">buyer.</span></h1>
        <p className="mt-4 max-w-md text-ink/70">Sign in with your phone number. Sellers get verified before listing; every trade is paid through escrow.</p>
        <div className="chamfer relative mt-8 hidden aspect-[16/9] overflow-hidden rounded-3xl md:block">
          <Image quality={90} src="/images/photos/plantation-harvest.webp" alt="Harvested palm fruit beside oil palms" fill sizes="50vw" className="object-cover" priority />
        </div>
      </div>
      <Card chamfer className="!p-7">
        <h2 className="font-display mb-5 text-3xl">Sign in</h2>
        <LoginForm next={safeNext} />
      </Card>
    </div>
  );
}
