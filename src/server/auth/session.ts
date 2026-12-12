import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { auth } from "./auth";

export async function getSession() {
  return auth.api.getSession({
    headers: await headers(),
  });
}

export async function requireAuth() {
  const session = await getSession();
  if (!session) {
    return { session: null, error: unauthorizedResponse() };
  }
  return { session, error: null };
}

export async function requireAdmin() {
  const session = await getSession();
  if (!session) {
    return { session: null, error: unauthorizedResponse() };
  }
  if (session.user.role !== "ADMIN") {
    return { session: null, error: forbiddenResponse() };
  }
  return { session, error: null };
}

export function unauthorizedResponse(message = "Unauthorized") {
  return NextResponse.json({ error: message }, { status: 401 });
}

export function forbiddenResponse(message = "Forbidden") {
  return NextResponse.json({ error: message }, { status: 403 });
}
