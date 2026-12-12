"use client";

import { Plus } from "lucide-react";
import { useIdeaModalStore } from "@/store/idea-modal.store";

interface AddIdeaButtonProps {
  label?: string;
  className?: string;
  showIcon?: boolean;
}

export function AddIdeaButton({
  label = "Propose Idea",
  className = "btn-primary",
  showIcon = true,
}: AddIdeaButtonProps) {
  const open = useIdeaModalStore((s) => s.open);

  return (
    <button type="button" onClick={open} className={className}>
      {showIcon && <Plus className="h-4 w-4" />}
      <span>{label}</span>
    </button>
  );
}
