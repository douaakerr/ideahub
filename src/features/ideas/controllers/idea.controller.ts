import { NextResponse } from "next/server";
import { parseJsonBody } from "@/server/http/request";
import { enforceRateLimit, rateLimitResponse } from "@/server/security/rate-limit";
import {
  forbiddenResponse,
  getSession,
  requireAdmin,
  requireAuth,
} from "@/server/auth";
import {
  createIdea,
  deleteIdea,
  getIdeaById,
  listAdminIdeas,
  listMyIdeas,
  listPublicIdeas,
  moderateIdea,
  updateIdea,
} from "../services/idea.service";
import {
  adminIdeasQuerySchema,
  createIdeaSchema,
  listIdeasQuerySchema,
  moderateIdeaSchema,
  updateIdeaSchema,
} from "../validators/idea.validator";


export async function handleListIdeas(request: Request) {
  const { searchParams } = new URL(request.url);
  const scope = searchParams.get("scope");

  const parsedQuery = listIdeasQuerySchema.safeParse({
    page: searchParams.get("page") ?? undefined,
    limit: searchParams.get("limit") ?? undefined,
    category: searchParams.get("category") ?? undefined,
  });

  if (!parsedQuery.success) {
    return NextResponse.json(
      {
        error: "Invalid query parameters",
        details: parsedQuery.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const { page, limit, category } = parsedQuery.data;

  if (scope === "mine") {
    const { session, error } = await requireAuth();
    if (error) return error;
    const result = await listMyIdeas(session.user.id, page, limit);
    return NextResponse.json(result);
  }

  const result = await listPublicIdeas(page, limit, category);
  return NextResponse.json(result);
}

export async function handleCreateIdea(request: Request) {
  const { session, error: authError } = await requireAuth();
  if (authError) return authError;
  const rate = await enforceRateLimit(`idea:create:${session.user.id}`, 5);
  if (!rate.allowed) return rateLimitResponse(rate.resetAt, "You are submitting ideas too quickly.");

  const { data: body, error: jsonError } = await parseJsonBody(request);
  if (jsonError) return jsonError;

  const parsed = createIdeaSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const idea = await createIdea(session.user.id, parsed.data);
  return NextResponse.json({ idea }, { status: 201 });
}

export async function handleGetIdea(id: string) {
  const session = await getSession();
  const viewer = session
    ? { id: session.user.id, role: session.user.role ?? "MEMBER" }
    : null;

  const result = await getIdeaById(id, viewer);
  if (result.status === "not_found") {
    return NextResponse.json({ error: "Idea not found" }, { status: 404 });
  }
  if (result.status === "forbidden") {
    return forbiddenResponse("You do not have permission to view this idea");
  }

  return NextResponse.json({ idea: result.idea });
}

export async function handleUpdateIdea(request: Request, id: string) {
  const { session, error: authError } = await requireAuth();
  if (authError) return authError;
  const rate = await enforceRateLimit(`idea:update:${session.user.id}`, 15);
  if (!rate.allowed) return rateLimitResponse(rate.resetAt);

  const { data: body, error: jsonError } = await parseJsonBody(request);
  if (jsonError) return jsonError;

  const parsed = updateIdeaSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const result = await updateIdea(
    id,
    { id: session.user.id, role: session.user.role ?? "MEMBER" },
    parsed.data
  );

  if (result.status === "not_found") {
    return NextResponse.json({ error: "Idea not found" }, { status: 404 });
  }
  if (result.status === "forbidden") {
    return forbiddenResponse("You can only edit your own ideas");
  }

  return NextResponse.json({ idea: result.idea });
}

export async function handleDeleteIdea(id: string) {
  const { session, error: authError } = await requireAuth();
  if (authError) return authError;
  const rate = await enforceRateLimit(`idea:delete:${session.user.id}`, 10);
  if (!rate.allowed) return rateLimitResponse(rate.resetAt);

  const result = await deleteIdea(id, {
    id: session.user.id,
    role: session.user.role ?? "MEMBER",
  });

  if (result.status === "not_found") {
    return NextResponse.json({ error: "Idea not found" }, { status: 404 });
  }
  if (result.status === "forbidden") {
    return forbiddenResponse("You can only delete your own ideas");
  }

  return NextResponse.json({ deleted: true });
}

export async function handleModerateIdea(request: Request, id: string) {
  const { error: adminError } = await requireAdmin();
  if (adminError) return adminError;
  const adminSession = await requireAdmin();
  const rate = await enforceRateLimit(`idea:moderate:${adminSession.session!.user.id}`, 30);
  if (!rate.allowed) return rateLimitResponse(rate.resetAt);

  const { data: body, error: jsonError } = await parseJsonBody(request);
  if (jsonError) return jsonError;

  const parsed = moderateIdeaSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const result = await moderateIdea(id, parsed.data);
  if (result.status === "not_found") {
    return NextResponse.json({ error: "Idea not found" }, { status: 404 });
  }

  return NextResponse.json({ idea: result.idea });
}

export async function handleListAdminIdeas(request: Request) {
  const { error: adminError } = await requireAdmin();
  if (adminError) return adminError;

  const { searchParams } = new URL(request.url);
  const parsed = adminIdeasQuerySchema.safeParse({
    status: searchParams.get("status") ?? undefined,
    page: searchParams.get("page") ?? undefined,
    limit: searchParams.get("limit") ?? undefined,
  });

  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Invalid admin query parameters",
        details: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const { status, page, limit } = parsed.data;
  const result = await listAdminIdeas(page, limit, status);
  return NextResponse.json(result);
}
