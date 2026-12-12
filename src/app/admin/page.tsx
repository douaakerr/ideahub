import { redirect } from "next/navigation";
import { AdminModerationList } from "@/components/shared/AdminModerationList";
import { getSession } from "@/server/auth";
import { prisma } from "@/server/database";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await getSession();
  if (!session?.user) {
    redirect("/login");
  }
  if (session.user.role !== "ADMIN") {
    redirect("/");
  }

  const pendingIdeas = await prisma.idea.findMany({
    where: { status: "PENDING" },
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      title: true,
      description: true,
      category: true,
      createdAt: true,
      author: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  });

  const serialized = pendingIdeas.map((idea) => ({
    ...idea,
    createdAt: idea.createdAt.toISOString(),
  }));

  return (
    <main className="page-container py-10">
      <div className="mb-8">
        <p className="hero-kicker">Administration</p>
        <h1 className="section-title mt-1">Moderation Queue</h1>
        <p className="mt-1 text-sm text-muted">
          Review pending member proposals before they appear on the public feed.
        </p>
      </div>

      <AdminModerationList initialIdeas={serialized} />
    </main>
  );
}
