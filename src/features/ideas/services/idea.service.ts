import type { IdeaCategory } from "@/generated/prisma/enums";
import { prisma } from "@/server/database";
import type {
  CreateIdeaInput,
  IdeaViewer,
  ModerateIdeaInput,
  UpdateIdeaInput,
} from "../types/idea.types";

const ideaSelect = {
  id: true,
  title: true,
  description: true,
  category: true,
  status: true,
  rejectionReason: true,
  authorId: true,
  createdAt: true,
  updatedAt: true,
  author: {
    select: {
      id: true,
      name: true,
    },
  },
  _count: {
    select: {
      votes: true,
      comments: true,
    },
  },
} as const;

export async function listPublicIdeas(
  page = 1,
  limit = 10,
  category?: IdeaCategory
) {
  const where = {
    status: "APPROVED" as const,
    ...(category ? { category } : {}),
  };
  const [data, total] = await Promise.all([
    prisma.idea.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
      select: ideaSelect,
    }),
    prisma.idea.count({ where }),
  ]);

  return {
    data,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

export async function listMyIdeas(userId: string, page = 1, limit = 10) {
  const where = { authorId: userId };
  const [data, total] = await Promise.all([
    prisma.idea.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
      select: ideaSelect,
    }),
    prisma.idea.count({ where }),
  ]);

  return {
    data,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

export async function getIdeaById(id: string, viewer?: IdeaViewer | null) {
  const idea = await prisma.idea.findUnique({
    where: { id },
    select: ideaSelect,
  });

  if (!idea) {
    return { status: "not_found" as const, idea: null };
  }

  const isOwnerOrAdmin =
    viewer && (idea.authorId === viewer.id || viewer.role === "ADMIN");

  if (idea.status !== "APPROVED" && !isOwnerOrAdmin) {
    return { status: "forbidden" as const, idea: null };
  }

  return { status: "ok" as const, idea };
}

export async function createIdea(authorId: string, data: CreateIdeaInput) {
  return prisma.idea.create({
    data: {
      title: data.title,
      description: data.description,
      category: data.category ?? "CLUB_DEVELOPMENT",
      status: "PENDING",
      authorId,
    },
    select: ideaSelect,
  });
}

export async function updateIdea(
  id: string,
  viewer: IdeaViewer,
  data: UpdateIdeaInput
) {
  const existing = await prisma.idea.findUnique({
    where: { id },
    select: { id: true, authorId: true, status: true },
  });

  if (!existing) {
    return { status: "not_found" as const, idea: null };
  }

  if (existing.authorId !== viewer.id && viewer.role !== "ADMIN") {
    return { status: "forbidden" as const, idea: null };
  }

  // BR13 & BR14: Editing a rejected or approved idea returns it to PENDING for review
  const nextStatus =
    existing.status === "APPROVED" || existing.status === "REJECTED"
      ? "PENDING"
      : existing.status;

  const updated = await prisma.idea.update({
    where: { id },
    data: {
      ...(data.title !== undefined ? { title: data.title } : {}),
      ...(data.description !== undefined
        ? { description: data.description }
        : {}),
      ...(data.category !== undefined ? { category: data.category } : {}),
      status: nextStatus,
      rejectionReason: nextStatus === "PENDING" ? null : undefined,
    },
    select: ideaSelect,
  });

  return { status: "ok" as const, idea: updated };
}

export async function deleteIdea(id: string, viewer: IdeaViewer) {
  const existing = await prisma.idea.findUnique({
    where: { id },
    select: { id: true, authorId: true },
  });

  if (!existing) {
    return { status: "not_found" as const };
  }

  if (existing.authorId !== viewer.id && viewer.role !== "ADMIN") {
    return { status: "forbidden" as const };
  }

  await prisma.idea.delete({ where: { id } });
  return { status: "ok" as const };
}

export async function moderateIdea(id: string, data: ModerateIdeaInput) {
  const existing = await prisma.idea.findUnique({
    where: { id },
    select: { id: true },
  });

  if (!existing) {
    return { status: "not_found" as const, idea: null };
  }

  const updated = await prisma.idea.update({
    where: { id },
    data: {
      status: data.status,
      rejectionReason:
        data.status === "REJECTED" ? (data.rejectionReason ?? null) : null,
    },
    select: ideaSelect,
  });

  return { status: "ok" as const, idea: updated };
}
