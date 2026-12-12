import { prisma } from "@/server/database";

export async function addVote(ideaId: string, userId: string) {
    const idea = await prisma.idea.findUnique({
        where: { id: ideaId },
        select: { id: true, status: true },
    });

    if (!idea) return { status: "not_found" as const };
    if (idea.status !== "APPROVED") {
        return { status: "not_approved" as const };
    }

    await prisma.vote.upsert({
        where: { userId_ideaId: { userId, ideaId } },
        create: { userId, ideaId },
        update: {},
    });

    const count = await prisma.vote.count({ where: { ideaId } });

    return { status: "ok" as const, count, voted: true };
}

export async function removeVote(ideaId: string, userId: string) {
    const idea = await prisma.idea.findUnique({
        where: { id: ideaId },
        select: { id: true },
    });

    if (!idea) return { status: "not_found" as const };

    await prisma.vote.deleteMany({ where: { ideaId, userId } });

    const count = await prisma.vote.count({ where: { ideaId } });

    return { status: "ok" as const, count, voted: false };
}
