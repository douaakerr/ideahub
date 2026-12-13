import { redirect } from "next/navigation";
import { ProfileSettings } from "@/components/shared/ProfileSettings";
import { getSession } from "@/server/auth";
import { prisma } from "@/server/database";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const session = await getSession();
  if (!session?.user) {
    redirect("/login");
  }

  const accounts = await prisma.account.findMany({
    where: { userId: session.user.id },
    select: { providerId: true },
  });
  const hasPassword = accounts.some((account) => account.providerId === "credential");

  return (
    <main className="page-container py-10">
      <div className="mb-8">
        <p className="hero-kicker">Your Account</p>
        <h1 className="section-title mt-1">Profile settings</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted">
          Update your personal information, profile photo and account password.
        </p>
      </div>

      <ProfileSettings
        name={session.user.name}
        username={session.user.username ?? ""}
        bio={session.user.bio ?? ""}
        image={session.user.image ?? null}
        hasPassword={hasPassword}
      />
    </main>
  );
}
