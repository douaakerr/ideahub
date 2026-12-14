"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, ShieldCheck, X } from "lucide-react";
import { IdeaAiReview } from "@/components/shared/IdeaAiReview";
import type { IdeaCategory, IdeaStatus } from "@/generated/prisma/enums";
import type { AdminIdeaFilterStatus } from "@/features/ideas/services/idea.service";
import { IDEA_CATEGORY_LABELS } from "@/features/ideas/types/idea.types";

export interface AdminIdeaItem {
  id: string;
  title: string;
  description: string;
  category: IdeaCategory;
  status: IdeaStatus;
  rejectionReason: string | null;
  createdAt: string;
  author: {
    id: string;
    name: string;
    email: string;
  };
}

const EMPTY_MESSAGES: Record<AdminIdeaFilterStatus, { title: string; body: string }> = {
  PENDING: {
    title: "All caught up",
    body: "There are no pending ideas waiting for review.",
  },
  APPROVED: {
    title: "No approved ideas",
    body: "Approved member proposals will appear here.",
  },
  REJECTED: {
    title: "No rejected ideas",
    body: "Ideas rejected with feedback will appear here.",
  },
  ALL: {
    title: "No ideas yet",
    body: "No ideas have been submitted to IdeaHub yet.",
  },
};

export function AdminModerationList({
  initialIdeas,
  activeStatus,
}: {
  initialIdeas: AdminIdeaItem[];
  activeStatus: AdminIdeaFilterStatus;
}) {
  const router = useRouter();
  const [ideas, setIdeas] = useState<AdminIdeaItem[]>(initialIdeas);
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  async function handleApprove(id: string) {
    setError(null);
    setFeedback(null);
    setBusyId(id);

    try {
      const res = await fetch(`/api/ideas/${id}/moderate`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "APPROVED" }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Failed to approve idea");
        return;
      }

      if (activeStatus === "PENDING") {
        setIdeas((prev) => prev.filter((item) => item.id !== id));
      } else {
        setIdeas((prev) =>
          prev.map((item) =>
            item.id === id
              ? { ...item, status: "APPROVED", rejectionReason: null }
              : item
          )
        );
      }
      setFeedback("Idea approved and published to the public feed.");
      router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  async function handleReject(id: string) {
    if (reason.trim().length < 5) {
      setError("Rejection reason must be at least 5 characters.");
      return;
    }

    setError(null);
    setFeedback(null);
    setBusyId(id);

    try {
      const trimmedReason = reason.trim();
      const res = await fetch(`/api/ideas/${id}/moderate`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: "REJECTED",
          rejectionReason: trimmedReason,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Failed to reject idea");
        return;
      }

      if (activeStatus === "PENDING") {
        setIdeas((prev) => prev.filter((item) => item.id !== id));
      } else {
        setIdeas((prev) =>
          prev.map((item) =>
            item.id === id
              ? { ...item, status: "REJECTED", rejectionReason: trimmedReason }
              : item
          )
        );
      }
      setRejectingId(null);
      setReason("");
      setFeedback("Idea rejected with feedback for the author.");
      router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  const emptyCopy = EMPTY_MESSAGES[activeStatus];

  return (
    <div className="flex flex-col gap-4">
      {error && <div className="form-error">{error}</div>}
      {feedback && (
        <div className="rounded-md border border-success/30 bg-success/10 px-3.5 py-2.5 text-sm text-success">
          {feedback}
        </div>
      )}

      {ideas.length === 0 ? (
        <div className="empty-state">
          <ShieldCheck className="h-8 w-8 text-success" />
          <h2 className="mt-3 text-base font-semibold text-primary">
            {emptyCopy.title}
          </h2>
          <p className="mt-1 text-sm text-muted">{emptyCopy.body}</p>
        </div>
      ) : (
        ideas.map((idea) => {
          const isRejecting = rejectingId === idea.id;
          const isBusy = busyId === idea.id;
          const isPending = idea.status === "PENDING";

          return (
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
                  <h2 className="mt-2 text-lg font-semibold text-primary">
                    {idea.title}
                  </h2>
                  <p className="mt-1 whitespace-pre-wrap text-sm text-foreground">
                    {idea.description}
                  </p>
                  <div className="idea-meta mt-3">
                    <span>
                      By {idea.author.name} ({idea.author.email})
                    </span>
                    <span>•</span>
                    <span>{new Date(idea.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>

                {isPending && !isRejecting && (
                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleApprove(idea.id)}
                      className="btn-primary"
                    >
                      <Check className="h-4 w-4" />
                      Approve
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => {
                        setRejectingId(idea.id);
                        setReason("");
                        setError(null);
                      }}
                      className="btn-secondary text-error hover:border-error/40"
                    >
                      <X className="h-4 w-4" />
                      Reject
                    </button>
                  </div>
                )}
              </div>

              <IdeaAiReview ideaId={idea.id} />

              {idea.status === "REJECTED" && idea.rejectionReason && (
                <div className="rejection-box">
                  <strong>Rejection reason:</strong> {idea.rejectionReason}
                </div>
              )}

              {isPending && isRejecting && (
                <div className="mt-4 border-t border-border pt-4">
                  <label htmlFor={`reason-${idea.id}`} className="form-label">
                    Rejection reason (required)
                  </label>
                  <textarea
                    id={`reason-${idea.id}`}
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="Explain why this idea was not approved..."
                    className="form-textarea mt-1.5 min-h-24"
                  />
                  <div className="mt-3 flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setRejectingId(null);
                        setReason("");
                      }}
                      className="btn-secondary"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleReject(idea.id)}
                      className="btn-primary bg-error hover:bg-error/90"
                    >
                      Confirm Rejection
                    </button>
                  </div>
                </div>
              )}
            </article>
          );
        })
      )}
    </div>
  );
}
