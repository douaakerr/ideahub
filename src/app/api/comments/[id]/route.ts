import {
  handleDeleteComment,
  handleUpdateComment,
} from "@/features/comments/controllers/comment.controller";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  return handleUpdateComment(request, id);
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  return handleDeleteComment(id);
}
