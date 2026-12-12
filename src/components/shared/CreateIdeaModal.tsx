"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, Send, X } from "lucide-react";
import type { IdeaCategory } from "@/generated/prisma/enums";
import {
  IDEA_CATEGORIES,
  IDEA_CATEGORY_DESCRIPTIONS,
  IDEA_CATEGORY_LABELS,
} from "@/features/ideas/types/idea.types";
import { useSession } from "@/lib/auth-client";
import { useIdeaModalStore } from "@/store/idea-modal.store";

export function CreateIdeaModal() {
  const router = useRouter();
  const { data: session } = useSession();
  const isOpen = useIdeaModalStore((s) => s.isOpen);
  const close = useIdeaModalStore((s) => s.close);
  const successMessage = useIdeaModalStore((s) => s.successMessage);
  const setSuccessMessage = useIdeaModalStore((s) => s.setSuccessMessage);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<IdeaCategory>("CLUB_DEVELOPMENT");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const titleInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    titleInputRef.current?.focus();

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && !submitting) {
        close();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, submitting, close]);

  useEffect(() => {
    if (!successMessage) return;
    const timer = window.setTimeout(() => setSuccessMessage(null), 5000);
    return () => window.clearTimeout(timer);
  }, [successMessage, setSuccessMessage]);

  function resetAndClose() {
    if (submitting) return;
    setError(null);
    close();
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (submitting) return;

    const trimmedTitle = title.trim();
    const trimmedDesc = description.trim();

    if (trimmedTitle.length < 3) {
      setError("Title must be at least 3 characters.");
      return;
    }
    if (trimmedDesc.length < 10) {
      setError("Description must be at least 10 characters.");
      return;
    }

    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/ideas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: trimmedTitle,
          description: trimmedDesc,
          category,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Failed to submit idea.");
        return;
      }

      setTitle("");
      setDescription("");
      setCategory("CLUB_DEVELOPMENT");
      close();
      setSuccessMessage("Idea submitted! It is pending admin review.");
      router.refresh();
    } catch {
      setError("Network error while submitting idea.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      {isOpen && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="create-idea-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              resetAndClose();
            }
          }}
        >
          <div className="modal-panel">
            <div className="modal-header">
              <div>
                <p className="hero-kicker">New Proposal</p>
                <h2
                  id="create-idea-modal-title"
                  className="mt-1 text-xl font-bold text-primary"
                >
                  Propose an Idea
                </h2>
              </div>
              <button
                type="button"
                onClick={resetAndClose}
                disabled={submitting}
                className="modal-close-btn"
                aria-label="Close modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {!session?.user ? (
              <div className="mt-5 flex flex-col gap-4">
                <p className="text-sm text-muted">
                  You need to sign in as a CSCC member before proposing an idea.
                </p>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={resetAndClose}
                    className="btn-secondary"
                  >
                    Cancel
                  </button>
                  <Link
                    href="/login"
                    onClick={resetAndClose}
                    className="btn-primary"
                  >
                    Sign in
                  </Link>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="mt-5 flex flex-col gap-4"
              >
                {error && <div className="form-error">{error}</div>}

                <div className="form-group">
                  <label htmlFor="modal-idea-title" className="form-label">
                    Title
                  </label>
                  <input
                    ref={titleInputRef}
                    id="modal-idea-title"
                    type="text"
                    required
                    minLength={3}
                    maxLength={120}
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g., Monthly Coding Workshop"
                    className="form-input"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="modal-idea-category" className="form-label">
                    Category
                  </label>
                  <select
                    id="modal-idea-category"
                    value={category}
                    onChange={(e) =>
                      setCategory(e.target.value as IdeaCategory)
                    }
                    className="form-input"
                  >
                    {IDEA_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {IDEA_CATEGORY_LABELS[cat]}
                      </option>
                    ))}
                  </select>
                  <p className="text-xs text-muted">
                    {IDEA_CATEGORY_DESCRIPTIONS[category]}
                  </p>
                </div>

                <div className="form-group">
                  <label
                    htmlFor="modal-idea-description"
                    className="form-label"
                  >
                    Description
                  </label>
                  <textarea
                    id="modal-idea-description"
                    required
                    minLength={10}
                    maxLength={5000}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe the goal, target audience, and what resources are needed..."
                    className="form-textarea min-h-32"
                  />
                </div>

                <div className="mt-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={resetAndClose}
                    disabled={submitting}
                    className="btn-secondary"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn-primary"
                  >
                    <Send className="h-4 w-4" />
                    {submitting ? "Submitting..." : "Submit Idea"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {successMessage && (
        <div className="toast-success" role="status" aria-live="polite">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{successMessage}</span>
          <button
            type="button"
            onClick={() => setSuccessMessage(null)}
            className="modal-close-btn h-6 w-6"
            aria-label="Dismiss notification"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </>
  );
}
