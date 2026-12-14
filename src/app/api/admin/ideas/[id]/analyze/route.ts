import { NextResponse } from "next/server";
import { requireAdmin } from "@/server/auth";
import { enforceRateLimit, rateLimitResponse } from "@/server/security/rate-limit";
import { analyzeIdeaWithAi } from "@/features/ideas/services/idea-ai.service";

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { session, error } = await requireAdmin();
  if (error) return error;

  const { id } = await context.params;
  if (!id || id.length > 100) {
    return NextResponse.json({ error: "Invalid idea ID." }, { status: 400 });
  }

  const rate = await enforceRateLimit("idea:ai:" + session.user.id, 8);
  if (!rate.allowed) {
    return rateLimitResponse(rate.resetAt, "AI analysis limit reached. Please try again shortly.");
  }

  try {
    const result = await analyzeIdeaWithAi(id);
    if (result.status === "not_found") {
      return NextResponse.json({ error: "Idea not found." }, { status: 404 });
    }
    return NextResponse.json(result);
  } catch (cause) {
    console.error("Idea AI analysis failed:", cause);
    const message = cause instanceof Error ? cause.message : "AI analysis failed.";
    const status =
      message === "NVIDIA_API_KEY is not configured." ||
      message.startsWith("NVIDIA is temporarily unreachable")
        ? 503
        : 502;
    return NextResponse.json(
      { error: status === 503 ? "AI analysis is not configured yet." : message },
      { status }
    );
  }
}
