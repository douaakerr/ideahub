import {
  handleAddVote,
  handleRemoveVote,
} from "@/features/votes/controllers/vote.controller";

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  return handleAddVote(id);
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  return handleRemoveVote(id);
}
