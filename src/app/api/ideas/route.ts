import {
  handleCreateIdea,
  handleListIdeas,
} from "@/features/ideas/controllers/idea.controller";

export async function GET(request: Request) {
  return handleListIdeas(request);
}

export async function POST(request: Request) {
  return handleCreateIdea(request);
}
