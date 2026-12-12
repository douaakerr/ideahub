import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { EditIdeaForm } from "@/components/shared/EditIdeaForm";
import { getIdeaById } from "@/features/ideas/services/idea.service";
import { getSession } from "@/server/auth";

export const dynamic = "force-dynamic";

export default async function EditIdeaPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getSession();
  if (!session?.user) {
    redirect("/login");
  }

  const { id } = await params;
  const result = await getIdeaById(id, {
    id: session.user.id,
    role: session.user.role ?? "MEMBER",
  });

  if (result.status !== "ok" || !result.idea) {
    notFound();
  }

  if (
    result.idea.authorId !== session.user.id &&
    session.user.role !== "ADMIN"
  ) {
    redirect("/my-ideas");
  }

  return (
    <main className="page-container max-w-2xl py-10">
      <Link
        href="/my-ideas"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-primary"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to My Ideas
      </Link>

      <div className="card mt-6 p-6 sm:p-8">
        <p className="hero-kicker">Edit Proposal</p>
        <h1 className="mt-1 text-2xl font-bold text-primary">
          Update Idea
        </h1>
        <EditIdeaForm
          ideaId={result.idea.id}
          initialTitle={result.idea.title}
          initialDescription={result.idea.description}
          initialCategory={result.idea.category}
          currentStatus={result.idea.status}
        />
      </div>
    </main>
  );
}
