import Link from "next/link";
import { Lightbulb } from "lucide-react";
import { AddIdeaButton } from "@/components/shared/AddIdeaButton";
import { FeedIdeaCard } from "@/components/shared/FeedIdeaCard";
import type { IdeaCategory } from "@/generated/prisma/enums";
import { listPublicIdeas } from "@/features/ideas/services/idea.service";
import {
  IDEA_CATEGORIES,
  IDEA_CATEGORY_DESCRIPTIONS,
  IDEA_CATEGORY_LABELS,
} from "@/features/ideas/types/idea.types";
import { getSession } from "@/server/auth";
import { prisma } from "@/server/database";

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
  const page = Number.isInteger(parsedPage) && parsedPage >= 1 && parsedPage <= 1000 ? parsedPage : 1;
  const activeCategory = isValidCategory(rawCategory) ? rawCategory : undefined;

  const [session, { data: ideas, pagination }] = await Promise.all([
    getSession(),
    listPublicIdeas(page, 10, activeCategory),
  ]);

  const currentUserId = session?.user?.id ?? null;
  const isAdmin = session?.user?.role === "ADMIN";

  const userVotes =
    currentUserId && ideas.length > 0
      ? await prisma.vote.findMany({
          where: {
            userId: currentUserId,
            ideaId: { in: ideas.map((i) => i.id) },
          },
          select: { ideaId: true },
        })
      : [];

  const votedIdeaIds = new Set(userVotes.map((v) => v.ideaId));

  return (
    <main className="flex-1">
      <section className="hero-band">
        <div className="hero-grid">
          <div className="lg:col-span-7">
            <p className="hero-kicker">CSCC • University of Blida 1</p>
            <h1 className="hero-title">
              Where club ideas become community projects.
            </h1>
            <p className="hero-subtitle">
              Propose workshops, hackathons, and technical initiatives for the
              Computer Science Community Club. Approved proposals are open for
              member votes and discussion.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <AddIdeaButton label="Share an Idea" />
              <a href="#proposals" className="btn-secondary">
                Explore Proposals
              </a>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="hero-visual-card">
              <p className="text-xs font-semibold uppercase tracking-wider text-brand-blue">
                How IdeaHub Works
              </p>
              <ol className="mt-4 flex flex-col gap-3 text-sm text-foreground">
                <li className="flex items-start gap-3">
                  <span className="badge badge-category font-mono">01</span>
                  <span>Members propose club initiatives and workshops.</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="badge badge-category font-mono">02</span>
                  <span>CSCC admins review and approve proposals.</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="badge badge-category font-mono">03</span>
                  <span>The community votes and discusses top ideas.</span>
                </li>
              </ol>
            </div>
          </div>
        </div>
      </section>

      <section id="proposals" className="page-container animate-enter py-10">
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
              <FeedIdeaCard
                key={idea.id}
                idea={{
                  ...idea,
                  createdAt: idea.createdAt.toISOString(),
                }}
                initialVoted={votedIdeaIds.has(idea.id)}
                currentUserId={currentUserId}
                isAdmin={isAdmin}
              />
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
