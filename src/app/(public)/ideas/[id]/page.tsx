import Link from "next/link";
import Image from "next/image";
import { UserRound } from "lucide-react";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { CommentsSection } from "@/components/shared/CommentsSection";
import { VoteButton } from "@/components/shared/VoteButton";
import { listIdeaComments } from "@/features/comments/services/comment.service";
import { getIdeaById } from "@/features/ideas/services/idea.service";
import { IDEA_CATEGORY_LABELS } from "@/features/ideas/types/idea.types";
import { getSession } from "@/server/auth";
import { prisma } from "@/server/database";

export const dynamic = "force-dynamic";

export default async function IdeaDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await getSession();
  const viewer = session
    ? { id: session.user.id, role: session.user.role ?? "MEMBER" }
    : null;

  const result = await getIdeaById(id, viewer);
  if (result.status === "not_found" || result.status === "forbidden" || !result.idea) {
    notFound();
  }

  const idea = result.idea;
  const isApproved = idea.status === "APPROVED";

  const [existingVote, commentsResult] = await Promise.all([
    viewer
      ? prisma.vote.findUnique({
          where: { userId_ideaId: { userId: viewer.id, ideaId: idea.id } },
          select: { id: true },
        })
      : Promise.resolve(null),
    listIdeaComments(idea.id, viewer),
  ]);

  const serializedComments = commentsResult.comments.map((c) => ({
    id: c.id,
    content: c.content,
    authorId: c.authorId,
    createdAt: c.createdAt.toISOString(),
    author: c.author,
  }));

  return (
    <main className="page-container py-10">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-primary"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to feed
      </Link>

      <article className="card mt-6 p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`badge ${
                  idea.status === "APPROVED"
                    ? "badge-approved"
                    : idea.status === "REJECTED"
                      ? "badge-rejected"
                      : "badge-pending"
                }`}
              >
                {idea.status}
              </span>
              <span className="badge badge-category">
                {IDEA_CATEGORY_LABELS[idea.category]}
              </span>
            </div>
            <h1 className="mt-3 text-2xl font-bold text-primary sm:text-3xl">
              {idea.title}
            </h1>
            <div className="idea-meta mt-2">
              {idea.author.image ? (
                <Image src={idea.author.image} alt="" width={28} height={28} unoptimized className="h-7 w-7 rounded-full object-cover" />
              ) : (
                <UserRound className="h-4 w-4" />
              )}
              <Link href={`/members/${idea.author.id}`} className="font-medium hover:text-brand-blue">{idea.author.username || idea.author.name || "Member"}</Link>
              <span>•</span>
              <span>{new Date(idea.createdAt).toLocaleDateString()}</span>
            </div>
          </div>

          <VoteButton
            ideaId={idea.id}
            initialCount={idea._count.votes}
            initialVoted={Boolean(existingVote)}
            isAuthenticated={Boolean(viewer)}
            disabled={!isApproved}
          />
        </div>

        <p className="mt-6 whitespace-pre-wrap text-base leading-relaxed text-foreground">
          {idea.description}
        </p>

        {idea.status === "REJECTED" && idea.rejectionReason && (
          <div className="rejection-box mt-6">
            <strong>Rejection reason:</strong> {idea.rejectionReason}
          </div>
        )}
      </article>

      <CommentsSection
        ideaId={idea.id}
        isApproved={isApproved}
        currentUserId={viewer?.id ?? null}
        isAdmin={viewer?.role === "ADMIN"}
        initialComments={serializedComments}
        initialHasMore={commentsResult.pagination.hasMore}
      />
    </main>
  );
}
