import Link from "next/link";
import { ArrowBigUp, ArrowRight, Lightbulb, MessageSquare } from "lucide-react";
import { AddIdeaButton } from "@/components/shared/AddIdeaButton";
import type { IdeaCategory } from "@/generated/prisma/enums";
import { listPublicIdeas } from "@/features/ideas/services/idea.service";
import {
  IDEA_CATEGORIES,
  IDEA_CATEGORY_DESCRIPTIONS,
  IDEA_CATEGORY_LABELS,
} from "@/features/ideas/types/idea.types";

export const dynamic = "force-dynamic";

function isValidCategory(value: string | undefined): value is IdeaCategory {
  return Boolean(
    value && (IDEA_CATEGORIES as readonly string[]).includes(value)
  );
}

function buildFeedHref(page: number, category?: IdeaCategory) {
  const params = new URLSearchParams();
  if (category) params.set("category", category);
  if (page > 1) params.set("page", String(page));
  const query = params.toString();
  return query ? `/?${query}` : "/";
}

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; category?: string }>;
}) {
  const { page: rawPage, category: rawCategory } = await searchParams;
  const parsedPage = Number(rawPage);
  const page = Number.isInteger(parsedPage) && parsedPage >= 1 ? parsedPage : 1;
  const activeCategory = isValidCategory(rawCategory) ? rawCategory : undefined;

  const { data: ideas, pagination } = await listPublicIdeas(
    page,
    10,
    activeCategory
  );

  return (
    <main className="flex-1">
      <section className="hero-band">
        <div className="hero-grid">
          <div className="lg:col-span-8">
            <p className="hero-kicker">CSCC • University of Blida 1</p>
            <h1 className="hero-title">
              Where club ideas become community projects.
            </h1>
            <p className="hero-subtitle">
              Propose workshops, hackathons, and technical initiatives for the
              Computer Science Community Club. Approved proposals are open for
              member votes and discussion.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 lg:col-span-4 lg:justify-end">
            <AddIdeaButton label="Propose an Idea" />
            <Link href="/my-ideas" className="btn-secondary">
              My Submissions
            </Link>
          </div>
        </div>
      </section>

      <section className="page-container py-10">
        <div className="mb-5 flex items-baseline justify-between gap-4">
          <h2 className="section-title">Approved Proposals</h2>
          <span className="font-mono text-xs text-muted">
            {pagination.total} {pagination.total === 1 ? "idea" : "ideas"}
          </span>
        </div>

        <nav className="filter-bar" aria-label="Filter by category">
          <Link
            href="/"
            className={`filter-pill ${!activeCategory ? "filter-pill-active" : ""}`}
          >
            All
          </Link>
          {IDEA_CATEGORIES.map((category) => (
            <Link
              key={category}
              href={buildFeedHref(1, category)}
              title={IDEA_CATEGORY_DESCRIPTIONS[category]}
              className={`filter-pill ${
                activeCategory === category ? "filter-pill-active" : ""
              }`}
            >
              {IDEA_CATEGORY_LABELS[category]}
            </Link>
          ))}
        </nav>

        {activeCategory && (
          <p className="mb-6 text-sm text-muted">
            {IDEA_CATEGORY_DESCRIPTIONS[activeCategory]}
          </p>
        )}

        {ideas.length === 0 ? (
          <div className="empty-state">
            <Lightbulb className="h-8 w-8 text-brand-blue" />
            <h3 className="mt-3 text-base font-semibold text-primary">
              {activeCategory
                ? `No approved ideas in ${IDEA_CATEGORY_LABELS[activeCategory]}`
                : "No approved ideas yet"}
            </h3>
            <p className="mt-1 max-w-sm text-sm text-muted">
              Be the first CSCC member to propose a workshop, event, or project.
            </p>
            <div className="mt-5">
              <AddIdeaButton label="Submit an Idea" />
            </div>
          </div>
        ) : (
          <div className="idea-list">
            {ideas.map((idea) => (
              <article key={idea.id} className="idea-row">
                <div className="min-w-0 flex-1">
                  <div className="mb-1.5 flex flex-wrap items-center gap-2">
                    <span className="badge badge-category">
                      {IDEA_CATEGORY_LABELS[idea.category]}
                    </span>
                  </div>
                  <Link
                    href={`/ideas/${idea.id}`}
                    className="group inline-flex items-center gap-1.5 text-lg font-semibold text-primary hover:text-brand-blue"
                  >
                    <span>{idea.title}</span>
                    <ArrowRight className="h-4 w-4 opacity-0 transition-opacity group-hover:opacity-100" />
                  </Link>
                  <p className="mt-1.5 line-clamp-2 text-sm text-muted">
                    {idea.description}
                  </p>
                  <div className="idea-meta mt-3">
                    <span>By {idea.author.name}</span>
                    <span>•</span>
                    <span>{new Date(idea.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-4 text-xs font-medium text-muted">
                  <span className="inline-flex items-center gap-1 rounded-md border border-border bg-background px-2.5 py-1">
                    <ArrowBigUp className="h-4 w-4 text-brand-blue" />
                    {idea._count.votes}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-md border border-border bg-background px-2.5 py-1">
                    <MessageSquare className="h-3.5 w-3.5" />
                    {idea._count.comments}
                  </span>
                </div>
              </article>
            ))}
          </div>
        )}

        {pagination.totalPages > 1 && (
          <nav
            className="mt-8 flex items-center justify-between"
            aria-label="Pagination"
          >
            <Link
              href={buildFeedHref(
                Math.max(1, pagination.page - 1),
                activeCategory
              )}
              aria-disabled={pagination.page <= 1}
              className={`btn-secondary ${
                pagination.page <= 1 ? "pointer-events-none opacity-50" : ""
              }`}
            >
              Previous
            </Link>
            <span className="font-mono text-xs text-muted">
              Page {pagination.page} of {pagination.totalPages}
            </span>
            <Link
              href={buildFeedHref(
                Math.min(pagination.totalPages, pagination.page + 1),
                activeCategory
              )}
              aria-disabled={pagination.page >= pagination.totalPages}
              className={`btn-secondary ${
                pagination.page >= pagination.totalPages
                  ? "pointer-events-none opacity-50"
                  : ""
              }`}
            >
              Next
            </Link>
          </nav>
        )}
      </section>
    </main>
  );
}
