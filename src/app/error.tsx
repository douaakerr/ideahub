"use client";

import { AlertCircle, RotateCcw } from "lucide-react";

export default function Error({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="page-container flex flex-1 items-center justify-center py-16">
      <div className="empty-state max-w-md">
        <AlertCircle className="h-8 w-8 text-error" />
        <h2 className="mt-3 text-lg font-semibold text-primary">
          Something went wrong
        </h2>
        <p className="mt-1 text-sm text-muted">
          An unexpected error occurred while loading this page.
        </p>
        <button type="button" onClick={reset} className="btn-primary mt-5">
          <RotateCcw className="h-4 w-4" />
          Try again
        </button>
      </div>
    </main>
  );
}
