import type { IdeaCategory, IdeaStatus } from "@/generated/prisma/enums";

export const IDEA_CATEGORIES = [
  "CLUB_DEVELOPMENT",
  "EVENTS_ACTIVITIES",
  "WORKSHOPS_TRAINING",
  "COMPETITIONS_CHALLENGES",
  "PROJECTS_INNOVATION",
  "MEDIA_COMMUNICATION",
  "COMMUNITY_OUTREACH",
  "PARTNERSHIPS_OPPORTUNITIES",
] as const;

export const IDEA_CATEGORY_LABELS: Record<IdeaCategory, string> = {
  CLUB_DEVELOPMENT: "Club Development",
  EVENTS_ACTIVITIES: "Events & Activities",
  WORKSHOPS_TRAINING: "Workshops & Training",
  COMPETITIONS_CHALLENGES: "Competitions & Challenges",
  PROJECTS_INNOVATION: "Projects & Innovation",
  MEDIA_COMMUNICATION: "Media & Communication",
  COMMUNITY_OUTREACH: "Community & Outreach",
  PARTNERSHIPS_OPPORTUNITIES: "Partnerships & Opportunities",
};

export const IDEA_CATEGORY_DESCRIPTIONS: Record<IdeaCategory, string> = {
  CLUB_DEVELOPMENT:
    "Improving club organization, recruitment, internal processes, membership, and teamwork.",
  EVENTS_ACTIVITIES:
    "Club events, celebrations, exhibitions, open days, and social activities.",
  WORKSHOPS_TRAINING:
    "Technical workshops, practical sessions, learning activities, and skill development.",
  COMPETITIONS_CHALLENGES:
    "Hackathons, coding competitions, CTFs, quizzes, and challenges.",
  PROJECTS_INNOVATION:
    "Collaborative projects, prototypes, new initiatives, and startup ideas.",
  MEDIA_COMMUNICATION:
    "Social media, promotion, photography, graphic design, videos, and club branding.",
  COMMUNITY_OUTREACH:
    "Helping students, university initiatives, volunteering, and community activities.",
  PARTNERSHIPS_OPPORTUNITIES:
    "Sponsors, external collaborations, internships, guest speakers, and professional opportunities.",
};

export interface CreateIdeaInput {
  title: string;
  description: string;
  category?: IdeaCategory;
}

export interface UpdateIdeaInput {
  title?: string;
  description?: string;
  category?: IdeaCategory;
}

export interface ModerateIdeaInput {
  status: Extract<IdeaStatus, "APPROVED" | "REJECTED">;
  rejectionReason?: string;
}

export interface IdeaViewer {
  id: string;
  role: string;
}
