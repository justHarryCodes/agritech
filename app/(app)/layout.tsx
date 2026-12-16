import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import AppHeader from "@/components/app/AppHeader";
import { getUser, endSession } from "@/lib/auth";
import { hasPreviewAccess, PREVIEW_COOKIE } from "@/lib/access";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

async function signOut() {
  "use server";
  await endSession();
  redirect("/login");
}

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  // Second line of defence behind middleware: the market stays hidden until launch.
  if (!hasPreviewAccess((await cookies()).get(PREVIEW_COOKIE)?.value)) redirect("/#join");

  const user = await getUser();
  const unread = user ? await db.notification.count({ where: { userId: user.id, readAt: null } }) : 0;

  return (
    <div className="min-h-svh bg-flax text-ink">
      <AppHeader user={user ? { name: user.name, accountType: user.accountType, isAdmin: user.isAdmin } : null} unread={unread} signOut={signOut} />
      <main className="mx-auto max-w-7xl px-4 pb-24 pt-8 md:px-8 md:pt-12">{children}</main>
    </div>
  );
}
