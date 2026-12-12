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

  async function handleToggle() {
    if (!isAuthenticated) {
      router.push("/login");
      return;
    }
    if (pending || disabled) return;

    setPending(true);
    const method = voted ? "DELETE" : "POST";

    try {
      const res = await fetch(`/api/ideas/${ideaId}/vote`, { method });
      if (res.status === 401) {
        router.push("/login");
        return;
      }
      if (res.ok) {
        const data = await res.json();
        setCount(data.count);
        setVoted(data.voted);
      }
    } finally {
      setPending(false);
    }
  }

  return (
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
  );
}
