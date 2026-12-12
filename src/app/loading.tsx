import { Loader2 } from "lucide-react";

export default function Loading() {
  return (
    <main className="page-container flex flex-1 items-center justify-center py-16">
      <div className="flex items-center gap-2 text-sm text-muted">
        <Loader2 className="h-4 w-4 animate-spin text-brand-blue" />
        <span>Loading...</span>
      </div>
    </main>
  );
}
