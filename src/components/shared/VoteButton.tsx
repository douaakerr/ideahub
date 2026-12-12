"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowBigUp } from "lucide-react";

interface VoteButtonProps {
  ideaId: string;
  initialCount: number;
  initialVoted: boolean;
  isAuthenticated: boolean;
  disabled?: boolean;
}

export function VoteButton({
  ideaId,
  initialCount,
  initialVoted,
  isAuthenticated,
  disabled = false,
}: VoteButtonProps) {
  const router = useRouter();
  const [count, setCount] = useState(initialCount);
  const [voted, setVoted] = useState(initialVoted);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleToggle() {
    const loginUrl = `/login?next=${encodeURIComponent(`/ideas/${ideaId}`)}`;
    if (!isAuthenticated) {
      router.push(loginUrl);
      return;
    }
    if (pending || disabled) return;

    const prevCount = count;
    const prevVoted = voted;
    const nextVoted = !prevVoted;
    const nextCount = Math.max(0, prevCount + (nextVoted ? 1 : -1));

    setError(null);
    setVoted(nextVoted);
    setCount(nextCount);
    setPending(true);

    const method = prevVoted ? "DELETE" : "POST";

    try {
      const res = await fetch(`/api/ideas/${ideaId}/vote`, { method });
      if (res.status === 401) {
        setVoted(prevVoted);
        setCount(prevCount);
        router.push(loginUrl);
        return;
      }
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setVoted(prevVoted);
        setCount(prevCount);
        setError(data.error ?? "Vote failed");
        return;
      }

      const data = await res.json();
      setCount(data.count);
      setVoted(data.voted);
      router.refresh();
    } catch {
      setVoted(prevVoted);
      setCount(prevCount);
      setError("Network error");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        type="button"
        onClick={handleToggle}
        disabled={pending || disabled}
        className={voted ? "btn-primary" : "btn-secondary"}
        aria-pressed={voted}
      >
        <ArrowBigUp className="h-4 w-4" />
        <span>{voted ? "Voted" : "Upvote"}</span>
        <span className="font-mono text-xs">({count})</span>
      </button>
      {error && <span className="text-xs text-error">{error}</span>}
    </div>
  );
}
