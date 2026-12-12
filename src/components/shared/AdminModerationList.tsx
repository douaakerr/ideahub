"use client";

import { useState } from "react";
import { Check, ShieldCheck, X } from "lucide-react";
import type { IdeaCategory } from "@/generated/prisma/enums";
import { IDEA_CATEGORY_LABELS } from "@/features/ideas/types/idea.types";

export interface PendingIdeaItem {
  id: string;
  title: string;
  description: string;
  category: IdeaCategory;
  createdAt: string;
  author: {
    id: string;
    name: string;
    email: string;
  };
}

export function AdminModerationList({
  initialIdeas,
}: {
  initialIdeas: PendingIdeaItem[];
}) {
  const [ideas, setIdeas] = useState<PendingIdeaItem[]>(initialIdeas);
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
      setIdeas((prev) => prev.filter((item) => item.id !== id));
      setFeedback("Idea approved and published to the public feed.");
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
      const res = await fetch(`/api/ideas/${id}/moderate`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: "REJECTED",
          rejectionReason: reason.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Failed to reject idea");
        return;
      }
      setIdeas((prev) => prev.filter((item) => item.id !== id));
      setRejectingId(null);
      setReason("");
      setFeedback("Idea rejected with feedback for the author.");
    } finally {
      setBusyId(null);
    }
  }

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
            All caught up
          </h2>
          <p className="mt-1 text-sm text-muted">
            There are no pending ideas waiting for review.
          </p>
        </div>
      ) : (
        ideas.map((idea) => {
          const isRejecting = rejectingId === idea.id;
          const isBusy = busyId === idea.id;

          return (
            <article key={idea.id} className="card">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="badge badge-pending">PENDING</span>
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

                {!isRejecting && (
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

              {isRejecting && (
                <div className="mt-4 border-t border-border pt-4">
                  <label
                    htmlFor={`reason-${idea.id}`}
                    className="form-label"
                  >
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
