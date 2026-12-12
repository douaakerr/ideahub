import { NextResponse } from "next/server";
import { prisma } from "@/server/database";

type RateLimitResult = { allowed: boolean; remaining: number; resetAt: Date };

export async function enforceRateLimit(key: string, limit: number, windowSeconds = 60): Promise<RateLimitResult> {
  const rows = await prisma.$queryRaw<Array<{ count: number; resetAt: Date }>>`
    INSERT INTO "RateLimitBucket" ("key", "count", "resetAt")
    VALUES (${key}, 1, NOW() + (${windowSeconds} * INTERVAL '1 second'))
    ON CONFLICT ("key") DO UPDATE
    SET "count" = CASE WHEN "RateLimitBucket"."resetAt" <= NOW() THEN 1 ELSE "RateLimitBucket"."count" + 1 END,
        "resetAt" = CASE WHEN "RateLimitBucket"."resetAt" <= NOW() THEN NOW() + (${windowSeconds} * INTERVAL '1 second') ELSE "RateLimitBucket"."resetAt" END
    RETURNING "count", "resetAt"
  `;
  const count = rows[0]?.count ?? limit + 1;
  return { allowed: count <= limit, remaining: Math.max(0, limit - count), resetAt: rows[0]?.resetAt ?? new Date(Date.now() + windowSeconds * 1000) };
}

export function rateLimitResponse(resetAt: Date, message = "Too many requests. Please try again shortly.") {
  const retryAfter = Math.max(1, Math.ceil((resetAt.getTime() - Date.now()) / 1000));
  return NextResponse.json(
    { error: message },
    { status: 429, headers: { "Retry-After": String(retryAfter) } }
  );
}
