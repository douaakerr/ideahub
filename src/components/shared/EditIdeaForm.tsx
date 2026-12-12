"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Save } from "lucide-react";
import type { IdeaCategory } from "@/generated/prisma/enums";
import {
  IDEA_CATEGORIES,
  IDEA_CATEGORY_DESCRIPTIONS,
  IDEA_CATEGORY_LABELS,
} from "@/features/ideas/types/idea.types";

interface EditIdeaFormProps {
  ideaId: string;
  initialTitle: string;
  initialDescription: string;
  initialCategory: IdeaCategory;
  currentStatus: string;
}

export function EditIdeaForm({
  ideaId,
  initialTitle,
  initialDescription,
  initialCategory,
  currentStatus,
}: EditIdeaFormProps) {
  const router = useRouter();
  const [title, setTitle] = useState(initialTitle);
  const [description, setDescription] = useState(initialDescription);
  const [category, setCategory] = useState<IdeaCategory>(initialCategory);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);

    try {
      const res = await fetch(`/api/ideas/${ideaId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          category,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Failed to update idea");
        return;
      }
      router.push("/my-ideas");
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
      {currentStatus !== "PENDING" && (
        <p className="rounded-md border border-border bg-background px-3.5 py-2.5 text-xs text-muted">
          Note: Editing an {currentStatus.toLowerCase()} idea returns it to{" "}
          <strong>PENDING</strong> for admin review.
        </p>
      )}

      {error && <div className="form-error">{error}</div>}

      <div className="form-group">
        <label htmlFor="title" className="form-label">
          Title
        </label>
        <input
          id="title"
          type="text"
          required
          minLength={3}
          maxLength={120}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="form-input"
        />
      </div>

      <div className="form-group">
        <label htmlFor="category" className="form-label">
          Category
        </label>
        <select
          id="category"
          value={category}
          onChange={(e) => setCategory(e.target.value as IdeaCategory)}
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
        <label htmlFor="description" className="form-label">
          Description
        </label>
        <textarea
          id="description"
          required
          minLength={10}
          maxLength={5000}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="form-textarea min-h-40"
        />
      </div>

      <div className="mt-2 flex justify-end gap-3">
        <Link href="/my-ideas" className="btn-secondary">
          Cancel
        </Link>
        <button type="submit" disabled={saving} className="btn-primary">
          <Save className="h-4 w-4" />
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </div>
    </form>
  );
}
