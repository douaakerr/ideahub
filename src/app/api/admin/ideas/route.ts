import { handleListAdminIdeas } from "@/features/ideas/controllers/idea.controller";

export async function GET(request: Request) {
  return handleListAdminIdeas(request);
}
