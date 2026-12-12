import { NextResponse } from "next/server";
import { forbiddenResponse, getSession, requireAuth } from "@/server/auth";
import {
  createComment,
  deleteComment,
  listIdeaComments,
  updateComment,
} from "../services/comment.service";
import {
  createCommentSchema,
  updateCommentSchema,
} from "../validators/comment.validator";

async function parseJsonBody(request: Request) {
  try {
    return { data: await request.json(), error: null };
  } catch {
    return {
      data: null,
      error: NextResponse.json(
        { error: "Invalid JSON request body" },
        { status: 400 }
      ),
    };
  }
}

export async function handleListComments(ideaId: string) {
  const session = await getSession();
  const viewer = session
    ? { id: session.user.id, role: session.user.role ?? "MEMBER" }
    : null;

  const result = await listIdeaComments(ideaId, viewer);

  if (result.status === "not_found") {
    return NextResponse.json({ error: "Idea not found" }, { status: 404 });
  }
  if (result.status === "forbidden") {
    return forbiddenResponse(
      "You do not have permission to view comments for this idea"
    );
  }

  return NextResponse.json({ comments: result.comments });
}

export async function handleCreateComment(request: Request, ideaId: string) {
  const { session, error: authError } = await requireAuth();
  if (authError) return authError;

  const { data: body, error: jsonError } = await parseJsonBody(request);
  if (jsonError) return jsonError;

  const parsed = createCommentSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const result = await createComment(
    ideaId,
    session.user.id,
    parsed.data.content
  );

  if (result.status === "not_found") {
    return NextResponse.json({ error: "Idea not found" }, { status: 404 });
  }
  if (result.status === "not_approved") {
    return NextResponse.json(
      { error: "You can only comment on approved ideas" },
      { status: 400 }
    );
  }

  return NextResponse.json({ comment: result.comment }, { status: 201 });
}

export async function handleUpdateComment(request: Request, commentId: string) {
  const { session, error: authError } = await requireAuth();
  if (authError) return authError;

  const { data: body, error: jsonError } = await parseJsonBody(request);
  if (jsonError) return jsonError;

  const parsed = updateCommentSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const result = await updateComment(
    commentId,
    { id: session.user.id, role: session.user.role ?? "MEMBER" },
    parsed.data.content
  );

  if (result.status === "not_found") {
    return NextResponse.json({ error: "Comment not found" }, { status: 404 });
  }
  if (result.status === "forbidden") {
    return forbiddenResponse("You can only edit your own comments");
  }

  return NextResponse.json({ comment: result.comment });
}

export async function handleDeleteComment(commentId: string) {
  const { session, error: authError } = await requireAuth();
  if (authError) return authError;

  const result = await deleteComment(commentId, {
    id: session.user.id,
    role: session.user.role ?? "MEMBER",
  });

  if (result.status === "not_found") {
    return NextResponse.json({ error: "Comment not found" }, { status: 404 });
  }
  if (result.status === "forbidden") {
    return forbiddenResponse("You do not have permission to delete this comment");
  }

  return NextResponse.json({ deleted: true });
}
