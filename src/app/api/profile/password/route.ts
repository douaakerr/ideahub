import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { z } from "zod";
import { getSession, auth } from "@/server/auth";
import { parseJsonBody } from "@/server/http/request";
import { enforceRateLimit, rateLimitResponse } from "@/server/security/rate-limit";

const passwordSchema = z.object({
  newPassword: z.string().min(8).max(128),
});

export async function POST(request: Request) {
  const session = await getSession();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const limit = await enforceRateLimit(`profile-password:${session.user.id}`, 3);
  if (!limit.allowed) {
    return rateLimitResponse(limit.resetAt, "Too many password attempts. Please try again shortly.");
  }

  const parsedBody = await parseJsonBody(request, 2 * 1024);
  if (parsedBody.error) return parsedBody.error;

  const validation = passwordSchema.safeParse(parsedBody.data);
  if (!validation.success) {
    return NextResponse.json(
      { error: "Password must be between 8 and 128 characters." },
      { status: 400 },
    );
  }

  try {
    await auth.api.setPassword({
      body: { newPassword: validation.data.newPassword },
      headers: await headers(),
    });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "Could not create your password. Please try again." },
      { status: 400 },
    );
  }
}
