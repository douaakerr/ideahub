import type { IdeaStatus } from "@/generated/prisma/enums";

export interface CreateIdeaInput {
  title: string;
  description: string;
}

export interface UpdateIdeaInput {
  title?: string;
  description?: string;
}

export interface ModerateIdeaInput {
  status: Extract<IdeaStatus, "APPROVED" | "REJECTED">;
  rejectionReason?: string;
}

export interface IdeaViewer {
  id: string;
  role: string;
}
