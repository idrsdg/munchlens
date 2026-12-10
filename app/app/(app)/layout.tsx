import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import AppShell from "@/components/app-shell";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user?.id) redirect("/giris");

  const [user] = await db
    .select({ age: users.age, isPro: users.isPro })
    .from(users)
    .where(eq(users.id, session.user.id));

  if (!user?.age) redirect("/onboarding");

  return <AppShell isPro={user?.isPro ?? false}>{children}</AppShell>;
}
