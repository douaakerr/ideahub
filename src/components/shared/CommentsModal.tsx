"use client";

import { useEffect, useState } from "react";
import { Loader2, X } from "lucide-react";
import {
  type CommentItem,
  CommentsSection,
} from "@/components/shared/CommentsSection";

interface CommentsModalProps {
  ideaId: string;
  ideaTitle: string;
  currentUserId: string | null;
  isAdmin: boolean;
  onClose: () => void;
  onCountChange: (count: number) => void;
}

export function CommentsModal({
  ideaId,
  ideaTitle,
  currentUserId,
  isAdmin,
  onClose,
  onCountChange,
}: CommentsModalProps) {
  const [comments, setComments] = useState<CommentItem[]>([]);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/ideas/${ideaId}/comments?page=1&limit=20`);
        const data = await res.json();
        if (!active) return;
        if (!res.ok) {
          setError(data.error ?? "Failed to load comments.");
          return;
        }
        setComments(data.comments ?? []);
        setHasMore(Boolean(data.pagination?.hasMore));
      } catch {
        if (active) setError("Network error while loading comments.");
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [ideaId]);

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="comments-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-panel max-h-[85vh] overflow-y-auto">
        <div className="modal-header">
          <div className="min-w-0">
            <p className="hero-kicker">Discussion</p>
            <h2
              id="comments-modal-title"
              className="mt-1 truncate text-lg font-bold text-primary"
            >
              {ideaTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="modal-close-btn"
            aria-label="Close comments"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {loading ? (
          <div className="flex items-center gap-2 py-10 text-sm text-muted">
            <Loader2 className="h-4 w-4 animate-spin text-brand-blue" />
            <span>Loading comments...</span>
          </div>
        ) : error ? (
          <div className="form-error mt-5">{error}</div>
        ) : (
          <CommentsSection
            ideaId={ideaId}
            isApproved={true}
            currentUserId={currentUserId}
            isAdmin={isAdmin}
            initialComments={comments}
            initialHasMore={hasMore}
            onCountChange={onCountChange}
          />
        )}
      </div>
    </div>
  );
}
