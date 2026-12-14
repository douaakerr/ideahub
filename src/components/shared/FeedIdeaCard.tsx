"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ArrowRight, MessageSquare, UserRound } from "lucide-react";
import { CommentsModal } from "@/components/shared/CommentsModal";
import { VoteButton } from "@/components/shared/VoteButton";
import type { IdeaCategory } from "@/generated/prisma/enums";
import { IDEA_CATEGORY_LABELS } from "@/features/ideas/types/idea.types";

interface FeedIdeaCardProps {
  idea: {
    id: string;
    title: string;
    description: string;
    category: IdeaCategory;
    createdAt: string;
    author: {
      id: string;
      username: string | null;
      name: string;
      image: string | null;
    };
    _count: {
      votes: number;
      comments: number;
    };
  };
  initialVoted: boolean;
  currentUserId: string | null;
  isAdmin: boolean;
}

export function FeedIdeaCard({
  idea,
  initialVoted,
  currentUserId,
  isAdmin,
}: FeedIdeaCardProps) {
  const router = useRouter();
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [commentCount, setCommentCount] = useState(idea._count.comments);

  function handleCommentClick() {
    if (!currentUserId) {
      router.push(`/login?next=${encodeURIComponent(`/ideas/${idea.id}`)}`);
      return;
    }
    setCommentsOpen(true);
  }

  return (
    <>
      <article className="idea-row">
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
            <Link href={`/members/${idea.author.id}`} className="inline-flex items-center gap-2 font-medium hover:text-brand-blue">
              {idea.author.image ? (
                <Image src={idea.author.image} alt="" width={24} height={24} unoptimized className="h-6 w-6 rounded-full object-cover" />
              ) : (
                <UserRound className="h-4 w-4" />
              )}
              <span>{idea.author.username || idea.author.name || "Member"}</span>
            </Link>
            <span>•</span>
            <span>{new Date(idea.createdAt).toLocaleDateString()}</span>
            <span>•</span>
            <Link
              href={`/ideas/${idea.id}`}
              className="font-medium text-brand-blue hover:underline"
            >
              Read details
            </Link>
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <VoteButton
            ideaId={idea.id}
            initialCount={idea._count.votes}
            initialVoted={initialVoted}
            isAuthenticated={Boolean(currentUserId)}
          />
          <button
            type="button"
            onClick={handleCommentClick}
            className="btn-secondary"
          >
            <MessageSquare className="h-4 w-4" />
            <span>Comment</span>
            <span className="font-mono text-xs">({commentCount})</span>
          </button>
        </div>
      </article>

      {commentsOpen && (
        <CommentsModal
          ideaId={idea.id}
          ideaTitle={idea.title}
          currentUserId={currentUserId}
          isAdmin={isAdmin}
          onClose={() => setCommentsOpen(false)}
          onCountChange={setCommentCount}
        />
      )}
    </>
  );
}
