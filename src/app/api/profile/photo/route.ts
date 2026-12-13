import { NextResponse } from "next/server";
import { getSession } from "@/server/auth";
import { prisma } from "@/server/database";
import { enforceRateLimit, rateLimitResponse } from "@/server/security/rate-limit";

const allowedTypes = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);

export async function POST(request: Request) {
  const session = await getSession();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const rate = await enforceRateLimit(`profile-photo:${session.user.id}`, 5);
  if (!rate.allowed) {
    return rateLimitResponse(rate.resetAt, "Too many photo uploads. Please try again later.");
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Invalid photo upload." }, { status: 400 });
  }

  const file = formData.get("photo");
  if (!(file instanceof File) || file.size === 0) {
    return NextResponse.json({ error: "Choose an image to upload." }, { status: 400 });
  }
  if (!allowedTypes.has(file.type)) {
    return NextResponse.json({ error: "Only JPG, PNG, WebP and GIF images are supported." }, { status: 400 });
  }

  const bytes = Buffer.from(await file.arrayBuffer());
  const image = `data:${file.type};base64,${bytes.toString("base64")}`;

  await prisma.user.update({
    where: { id: session.user.id },
    data: { image },
  });

  return NextResponse.json({ image });
}
