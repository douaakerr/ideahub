"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { MessageSquare, Pencil, Send, Trash2, UserRound } from "lucide-react";

export interface CommentItem {
  id: string;
  content: string;
  authorId: string;
  createdAt: string;
  author: {
    id: string;
    username: string | null;
    name: string;
    image: string | null;
  };
}

interface CommentsSectionProps {
  ideaId: string;
  isApproved: boolean;
  currentUserId: string | null;
  isAdmin: boolean;
  initialComments: CommentItem[];
  initialHasMore?: boolean;
  initialPage?: number;
  onCountChange?: (count: number) => void;
}

export function CommentsSection({
  ideaId,
  isApproved,
  currentUserId,
  isAdmin,
  initialComments,
  initialHasMore = false,
  initialPage = 1,
  onCountChange,
}: CommentsSectionProps) {
  const [comments, setComments] = useState<CommentItem[]>(initialComments);
  const [page, setPage] = useState(initialPage);
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [loadingMore, setLoadingMore] = useState(false);
  const [content, setContent] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function loadMore() {
    if (loadingMore || !hasMore) return;
    setLoadingMore(true);
    setError(null);
    try {
      const nextPage = page + 1;
      const res = await fetch(`/api/ideas/${ideaId}/comments?page=${nextPage}&limit=20`);
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Failed to load more comments");
        return;
      }
      setComments((prev) => [...prev, ...(data.comments ?? [])]);
      setPage(nextPage);
      setHasMore(Boolean(data.pagination?.hasMore));
    } catch {
      setError("Network error while loading comments.");
    } finally {
      setLoadingMore(false);
    }
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!content.trim()) return;
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch(`/api/ideas/${ideaId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: content.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Failed to post comment");
        return;
      }
      const nextComments = [
        ...comments,
        {
          ...data.comment,
          createdAt: new Date(data.comment.createdAt).toISOString(),
        },
      ];
      setComments(nextComments);
      onCountChange?.(nextComments.length);
      setContent("");
    } catch {
      setError("Network error while posting comment.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleUpdate(commentId: string) {
    if (!editContent.trim()) return;
    setError(null);
    const res = await fetch(`/api/comments/${commentId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: editContent.trim() }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? "Failed to update comment");
      return;
    }
    setComments((prev) =>
      prev.map((c) =>
        c.id === commentId ? { ...c, content: data.comment.content } : c
      )
    );
    setEditingId(null);
    setEditContent("");
  }

  async function handleDelete(commentId: string) {
    if (!window.confirm("Delete this comment?")) return;
    setError(null);
    const res = await fetch(`/api/comments/${commentId}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      const data = await res.json();
      setError(data.error ?? "Failed to delete comment");
      return;
    }
    const nextComments = comments.filter((c) => c.id !== commentId);
    setComments(nextComments);
    onCountChange?.(nextComments.length);
  }

  return (
    <section className="mt-10 border-t border-border pt-8">
      <div className="flex items-center gap-2">
        <MessageSquare className="h-5 w-5 text-primary" />
        <h2 className="text-lg font-semibold text-primary">
          Discussion ({comments.length})
        </h2>
      </div>

      {error && <div className="form-error mt-4">{error}</div>}

      {isApproved ? (
        currentUserId ? (
          <form onSubmit={handleCreate} className="mt-4 flex flex-col gap-3">
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Share constructive feedback or technical thoughts..."
              required
              className="form-textarea min-h-24"
            />
            <div className="flex justify-end">
              <button type="submit" disabled={submitting} className="btn-primary">
                <Send className="h-4 w-4" />
                {submitting ? "Posting..." : "Post comment"}
              </button>
            </div>
          </form>
        ) : (
          <p className="mt-4 text-sm text-muted">
            <Link href="/login" className="font-medium text-brand-blue hover:underline">Sign in</Link>{" "}
            to join the discussion.
          </p>
        )
      ) : (
        <p className="mt-4 text-sm text-muted">Comments are only open on approved ideas.</p>
      )}

      <div className="mt-6 flex flex-col gap-3">
        {comments.length === 0 ? (
          <p className="text-sm text-muted">No comments yet.</p>
        ) : (
          comments.map((comment) => {
            const isOwner = currentUserId === comment.authorId;
            const canDelete = isOwner || isAdmin;
            const isEditing = editingId === comment.id;
            const displayName = comment.author.username || comment.author.name || "Member";

            return (
              <div key={comment.id} className="card">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <Link href={`/members/${comment.author.id}`} className="flex min-w-0 items-center gap-2 rounded-full hover:text-brand-blue">
                      {comment.author.image ? (
                        <Image src={comment.author.image} alt="" width={36} height={36} unoptimized className="h-9 w-9 shrink-0 rounded-full object-cover" />
                      ) : (
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-surface text-muted">
                          <UserRound className="h-4 w-4" />
                        </span>
                      )}
                      <span className="truncate text-sm font-semibold text-primary hover:text-brand-blue">{displayName}</span>
                    </Link>
                  </div>
                  <span className="shrink-0 text-xs text-muted">{new Date(comment.createdAt).toLocaleDateString()}</span>
                </div>

                {isEditing ? (
                  <div className="mt-3 flex flex-col gap-2">
                    <textarea value={editContent} onChange={(e) => setEditContent(e.target.value)} className="form-textarea min-h-20" />
                    <div className="flex justify-end gap-2">
                      <button type="button" onClick={() => setEditingId(null)} className="btn-secondary">Cancel</button>
                      <button type="button" onClick={() => handleUpdate(comment.id)} className="btn-primary">Save</button>
                    </div>
                  </div>
                ) : (
                  <p className="mt-2 whitespace-pre-wrap text-sm text-foreground">{comment.content}</p>
                )}

                {!isEditing && (isOwner || canDelete) && (
                  <div className="mt-3 flex items-center gap-3 text-xs">
                    {isOwner && (
                      <button type="button" onClick={() => { setEditingId(comment.id); setEditContent(comment.content); }} className="inline-flex items-center gap-1 text-muted hover:text-primary">
                        <Pencil className="h-3.5 w-3.5" />Edit
                      </button>
                    )}
                    {canDelete && (
                      <button type="button" onClick={() => handleDelete(comment.id)} className="inline-flex items-center gap-1 text-muted hover:text-error">
                        <Trash2 className="h-3.5 w-3.5" />Delete
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
        {hasMore && (
          <div className="flex justify-center pt-2">
            <button type="button" onClick={loadMore} disabled={loadingMore} className="btn-secondary">
              {loadingMore ? "Loading..." : "Load older comments"}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
