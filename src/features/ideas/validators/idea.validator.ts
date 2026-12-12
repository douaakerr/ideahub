import { z } from "zod";
import { IDEA_CATEGORIES } from "../types/idea.types";

export const ideaCategorySchema = z.enum(IDEA_CATEGORIES);

export const listIdeasQuerySchema = z.object({
  page: z.coerce
    .number()
    .int("Page must be an integer")
    .min(1, "Page must be at least 1")
    .max(1000, "Page must be at most 1000")
    .default(1),
  limit: z.coerce
    .number()
    .int("Limit must be an integer")
    .min(1, "Limit must be at least 1")
    .max(50, "Limit must be at most 50")
    .default(10),
  category: ideaCategorySchema.optional(),
});

export const adminIdeasQuerySchema = z.object({
  status: z.enum(["ALL", "PENDING", "APPROVED", "REJECTED"]).default("PENDING"),
  page: z.coerce
    .number()
    .int("Page must be an integer")
    .min(1, "Page must be at least 1")
    .max(1000, "Page must be at most 1000")
    .default(1),
  limit: z.coerce
    .number()
    .int("Limit must be an integer")
    .min(1, "Limit must be at least 1")
    .max(50, "Limit must be at most 50")
    .default(10),
});

export const createIdeaSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Title must be at least 3 characters")
    .max(120, "Title must be at most 120 characters"),
  description: z
    .string()
    .trim()
    .min(10, "Description must be at least 10 characters")
    .max(5000, "Description must be at most 5000 characters"),
  category: ideaCategorySchema.default("CLUB_DEVELOPMENT"),
});

export const updateIdeaSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(3, "Title must be at least 3 characters")
      .max(120, "Title must be at most 120 characters")
      .optional(),
    description: z
      .string()
      .trim()
      .min(10, "Description must be at least 10 characters")
      .max(5000, "Description must be at most 5000 characters")
      .optional(),
    category: ideaCategorySchema.optional(),
  })
  .refine(
    (data) =>
      data.title !== undefined ||
      data.description !== undefined ||
      data.category !== undefined,
    {
      message:
        "At least one field (title, description, or category) must be provided",
    }
  );

export const moderateIdeaSchema = z
  .object({
    status: z.enum(["APPROVED", "REJECTED"]),
    rejectionReason: z
      .string()
      .trim()
      .min(5, "Rejection reason must be at least 5 characters")
      .max(500, "Rejection reason must be at most 500 characters")
      .optional(),
  })
  .refine(
    (data) =>
      data.status !== "REJECTED" || Boolean(data.rejectionReason?.trim()),
    {
      message: "Rejection reason is required when rejecting an idea",
      path: ["rejectionReason"],
    }
  );
