import { prisma } from "@/server/database";
import type { CommentViewer } from "../types/comment.types";

function getCommentSelect(isAdmin: boolean) {
  return {
    id: true,
    content: true,
    authorId: true,
    ideaId: true,
    createdAt: true,
    updatedAt: true,
    author: {
      select: {
        id: true,
        username: true,
        image: true,
        ...(isAdmin ? { name: true } : {}),
      },
    },
  } as const;
}

export async function listIdeaComments(
  ideaId: string,
  viewer?: CommentViewer | null,
  page = 1,
  limit = 20
) {
  const idea = await prisma.idea.findUnique({
    where: { id: ideaId },
    select: { id: true, status: true, authorId: true },
  });

  if (!idea) {
    return { status: "not_found" as const, comments: [], pagination: { page, limit, total: 0, hasMore: false } };
  }

  const isOwnerOrAdmin =
    viewer && (idea.authorId === viewer.id || viewer.role === "ADMIN");

  if (idea.status !== "APPROVED" && !isOwnerOrAdmin) {
    return { status: "forbidden" as const, comments: [], pagination: { page, limit, total: 0, hasMore: false } };
  }

  const [comments, total] = await Promise.all([
    prisma.comment.findMany({
      where: { ideaId },
      orderBy: { createdAt: "asc" },
      skip: (page - 1) * limit,
      take: limit,
      select: getCommentSelect(viewer?.role === "ADMIN"),
    }),
    prisma.comment.count({ where: { ideaId } }),
  ]);

  return {
    status: "ok" as const,
    comments,
    pagination: { page, limit, total, hasMore: page * limit < total },
  };
}

export async function createComment(
  ideaId: string,
  authorId: string,
  content: string,
  authorIsAdmin = false
) {
  const idea = await prisma.idea.findUnique({
    where: { id: ideaId },
    select: { id: true, status: true },
  });

  if (!idea) {
    return { status: "not_found" as const, comment: null };
  }

  if (idea.status !== "APPROVED") {
    return { status: "not_approved" as const, comment: null };
  }

  const comment = await prisma.comment.create({
    data: {
      content,
      ideaId,
      authorId,
    },
    select: getCommentSelect(authorIsAdmin),
  });

  return { status: "ok" as const, comment };
}

export async function updateComment(
  commentId: string,
  viewer: CommentViewer,
  content: string
) {
  const existing = await prisma.comment.findUnique({
    where: { id: commentId },
    select: { id: true, authorId: true },
  });

  if (!existing) {
    return { status: "not_found" as const, comment: null };
  }

  if (existing.authorId !== viewer.id) {
    return { status: "forbidden" as const, comment: null };
  }

  const comment = await prisma.comment.update({
    where: { id: commentId },
    data: { content },
    select: getCommentSelect(viewer.role === "ADMIN"),
  });

  return { status: "ok" as const, comment };
}

export async function deleteComment(commentId: string, viewer: CommentViewer) {
  const existing = await prisma.comment.findUnique({
    where: { id: commentId },
    select: { id: true, authorId: true },
  });

  if (!existing) {
    return { status: "not_found" as const };
  }

  if (existing.authorId !== viewer.id && viewer.role !== "ADMIN") {
    return { status: "forbidden" as const };
  }

  await prisma.comment.delete({ where: { id: commentId } });
  return { status: "ok" as const };
}
