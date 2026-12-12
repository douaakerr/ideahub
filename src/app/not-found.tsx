import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
      <h2 className="text-lg font-semibold text-primary">Page not found</h2>
      <p className="text-sm text-muted">
        The page you are looking for does not exist.
      </p>
      <Link
        href="/"
        className="text-sm font-medium text-brand-blue hover:underline"
      >
        Return home
      </Link>
    </div>
  );
}
