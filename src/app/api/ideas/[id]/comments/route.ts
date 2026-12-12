import {
  handleCreateComment,
  handleListComments,
} from "@/features/comments/controllers/comment.controller";

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  return handleListComments(request, id);
}

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  return handleCreateComment(request, id);
}
