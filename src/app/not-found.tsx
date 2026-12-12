import Link from "next/link";
import { ArrowLeft, FileQuestion } from "lucide-react";

export default function NotFound() {
  return (
    <main className="page-container flex flex-1 items-center justify-center py-16">
      <div className="empty-state max-w-md">
        <FileQuestion className="h-8 w-8 text-brand-blue" />
        <h2 className="mt-3 text-lg font-semibold text-primary">
          Page not found
        </h2>
        <p className="mt-1 text-sm text-muted">
          The page you are looking for does not exist or may have been moved.
        </p>
        <Link href="/" className="btn-primary mt-5">
          <ArrowLeft className="h-4 w-4" />
          Return home
        </Link>
      </div>
    </main>
  );
}
