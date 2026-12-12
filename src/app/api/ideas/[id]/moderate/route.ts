import { handleModerateIdea } from "@/features/ideas/controllers/idea.controller";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  return handleModerateIdea(request, id);
}
