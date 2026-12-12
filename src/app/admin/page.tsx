import Link from "next/link";
import { redirect } from "next/navigation";
import { AdminModerationList } from "@/components/shared/AdminModerationList";
import {
  type AdminIdeaFilterStatus,
  listAdminIdeas,
} from "@/features/ideas/services/idea.service";
import { getSession } from "@/server/auth";

export const dynamic = "force-dynamic";

const ADMIN_FILTERS: { value: AdminIdeaFilterStatus; label: string }[] = [
  { value: "ALL", label: "All" },
  { value: "PENDING", label: "Pending" },
  { value: "APPROVED", label: "Approved" },
  { value: "REJECTED", label: "Rejected" },
];

function parseStatus(raw: string | undefined): AdminIdeaFilterStatus {
  if (
    raw === "ALL" ||
    raw === "PENDING" ||
    raw === "APPROVED" ||
    raw === "REJECTED"
  ) {
    return raw;
  }
  return "PENDING";
}

function buildAdminHref(status: AdminIdeaFilterStatus, page = 1) {
  const params = new URLSearchParams();
  if (status !== "PENDING") params.set("status", status);
  if (page > 1) params.set("page", String(page));
  const query = params.toString();
  return query ? `/admin?${query}` : "/admin";
}

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; page?: string }>;
}) {
  const session = await getSession();
  if (!session?.user) {
    redirect("/login");
  }
  if (session.user.role !== "ADMIN") {
    redirect("/");
  }

  const { status: rawStatus, page: rawPage } = await searchParams;
  const activeStatus = parseStatus(rawStatus);
  const parsedPage = Number(rawPage);
  const page = Number.isInteger(parsedPage) && parsedPage >= 1 && parsedPage <= 1000 ? parsedPage : 1;

  const { data: ideas, counts, pagination } = await listAdminIdeas(
    page,
    10,
    activeStatus
  );

  const serialized = ideas.map((idea) => ({
    ...idea,
    createdAt: idea.createdAt.toISOString(),
  }));

  return (
    <main className="page-container py-10">
      <div className="mb-6">
        <p className="hero-kicker">Administration</p>
        <h1 className="section-title mt-1">Moderation Queue</h1>
        <p className="mt-1 text-sm text-muted">
          Review member proposals and monitor moderation status across IdeaHub.
        </p>
      </div>

      <nav className="filter-bar" aria-label="Filter ideas by status">
        {ADMIN_FILTERS.map((filter) => (
          <Link
            key={filter.value}
            href={buildAdminHref(filter.value, 1)}
            className={`filter-pill gap-1.5 ${
              activeStatus === filter.value ? "filter-pill-active" : ""
            }`}
          >
            <span>{filter.label}</span>
            <span className="font-mono text-[11px] opacity-80">
              ({counts[filter.value]})
            </span>
          </Link>
        ))}
      </nav>

      <AdminModerationList
        key={`${activeStatus}-${page}`}
        initialIdeas={serialized}
        activeStatus={activeStatus}
      />

      {pagination.totalPages > 1 && (
        <nav
          className="mt-8 flex items-center justify-between"
          aria-label="Admin pagination"
        >
          <Link
            href={buildAdminHref(
              activeStatus,
              Math.max(1, pagination.page - 1)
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
            href={buildAdminHref(
              activeStatus,
              Math.min(pagination.totalPages, pagination.page + 1)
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
    </main>
  );
}
