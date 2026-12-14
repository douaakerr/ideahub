import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays, Lightbulb, UserRound } from "lucide-react";
import { IDEA_CATEGORY_LABELS } from "@/features/ideas/types/idea.types";
import { prisma } from "@/server/database";

export const dynamic = "force-dynamic";

export default async function MemberProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const member = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      username: true,
      bio: true,
      image: true,
      createdAt: true,
    },
  });

  if (!member) notFound();

  const [ideas, ideaCount] = await Promise.all([
    prisma.idea.findMany({
      where: { authorId: member.id, status: "APPROVED" },
      orderBy: { createdAt: "desc" },
      take: 10,
      select: {
        id: true,
        title: true,
        description: true,
        category: true,
        createdAt: true,
      },
    }),
    prisma.idea.count({
      where: { authorId: member.id, status: "APPROVED" },
    }),
  ]);

  const displayName = member.username || member.name || "Member";

  return (
    <main className="page-container py-10">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-primary"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to feed
      </Link>

      <section className="card mt-6 p-6 sm:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-background">
            {member.image ? (
              <Image
                src={member.image}
                alt={displayName}
                width={96}
                height={96}
                unoptimized
                className="h-full w-full object-cover"
              />
            ) : (
              <UserRound className="h-10 w-10 text-muted" />
            )}
          </div>

          <div className="min-w-0">
            <p className="hero-kicker">CSCC member</p>
            <h1 className="mt-1 break-words text-2xl font-bold text-primary sm:text-3xl">
              {displayName}
            </h1>
            {member.username && member.name && member.username !== member.name && (
              <p className="mt-1 text-sm text-muted">{member.name}</p>
            )}
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted">
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays className="h-3.5 w-3.5" />
                Joined {new Date(member.createdAt).toLocaleDateString()}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Lightbulb className="h-3.5 w-3.5" />
                {ideaCount} approved {ideaCount === 1 ? "idea" : "ideas"}
              </span>
            </div>
          </div>
        </div>

        <div className="mt-6 border-t border-border pt-5">
          <h2 className="text-sm font-semibold text-primary">About</h2>
          <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-foreground">
            {member.bio?.trim() || "This member hasn't added a bio yet."}
          </p>
        </div>
      </section>

      <section className="mt-8">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="section-title">Approved ideas</h2>
          <span className="text-xs text-muted">{ideaCount} total</span>
        </div>

        {ideas.length === 0 ? (
          <div className="empty-state">
            <Lightbulb className="h-8 w-8 text-brand-blue" />
            <p className="mt-3 text-sm text-muted">No approved ideas to show yet.</p>
          </div>
        ) : (
          <div className="idea-list">
            {ideas.map((idea) => (
              <article key={idea.id} className="card">
                <span className="badge badge-category">
                  {IDEA_CATEGORY_LABELS[idea.category]}
                </span>
                <Link
                  href={`/ideas/${idea.id}`}
                  className="mt-2 block text-lg font-semibold text-primary hover:text-brand-blue"
                >
                  {idea.title}
                </Link>
                <p className="mt-1 line-clamp-3 text-sm text-muted">
                  {idea.description}
                </p>
                <p className="mt-3 text-xs text-muted">
                  {new Date(idea.createdAt).toLocaleDateString()}
                </p>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
