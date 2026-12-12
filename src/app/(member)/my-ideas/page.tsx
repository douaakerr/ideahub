import Link from "next/link";
import { redirect } from "next/navigation";
import { Lightbulb, Pencil } from "lucide-react";
import { AddIdeaButton } from "@/components/shared/AddIdeaButton";
import { DeleteIdeaButton } from "@/components/shared/DeleteIdeaButton";
import { LinkedAccountsCard } from "@/components/shared/LinkedAccountsCard";
import { listMyIdeas } from "@/features/ideas/services/idea.service";
import { IDEA_CATEGORY_LABELS } from "@/features/ideas/types/idea.types";
import { getSession } from "@/server/auth";

export const dynamic = "force-dynamic";

export default async function MyIdeasPage() {
  const session = await getSession();
  if (!session?.user) {
    redirect("/login");
  }

  const { data: ideas } = await listMyIdeas(session.user.id, 1, 50);

  return (
    <main className="page-container py-10">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="hero-kicker">Member Workspace</p>
          <h1 className="section-title mt-1">My Ideas</h1>
        </div>
        <AddIdeaButton label="Propose Idea" />
      </div>

      {ideas.length === 0 ? (
        <div className="empty-state">
          <Lightbulb className="h-8 w-8 text-brand-blue" />
          <h2 className="mt-3 text-base font-semibold text-primary">
            You haven&apos;t submitted any ideas yet
          </h2>
          <p className="mt-1 max-w-sm text-sm text-muted">
            Share a project, workshop, or improvement idea with CSCC.
          </p>
          <div className="mt-5">
            <AddIdeaButton label="Propose your first idea" />
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {ideas.map((idea) => (
            <article key={idea.id} className="card">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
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
                  <Link
                    href={`/ideas/${idea.id}`}
                    className="mt-2 block text-lg font-semibold text-primary hover:text-brand-blue"
                  >
                    {idea.title}
                  </Link>
                  <p className="mt-1 line-clamp-2 text-sm text-muted">
                    {idea.description}
                  </p>
                  <div className="idea-meta mt-3">
                    <span>Submitted {new Date(idea.createdAt).toLocaleDateString()}</span>
                    <span>•</span>
                    <span>{idea._count.votes} votes</span>
                    <span>•</span>
                    <span>{idea._count.comments} comments</span>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <Link href={`/ideas/${idea.id}/edit`} className="btn-secondary">
                    <Pencil className="h-4 w-4" />
                    Edit
                  </Link>
                  <DeleteIdeaButton ideaId={idea.id} />
                </div>
              </div>

              {idea.status === "REJECTED" && idea.rejectionReason && (
                <div className="rejection-box">
                  <strong>Rejection reason:</strong> {idea.rejectionReason}
                </div>
              )}
            </article>
          ))}
        </div>
      )}

      <LinkedAccountsCard />
    </main>
  );
}
