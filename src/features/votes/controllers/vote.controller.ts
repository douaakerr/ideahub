import { NextResponse } from "next/server";
import { requireAuth } from "@/server/auth";
import { addVote, removeVote } from "../services/vote.service";

export async function handleAddVote(ideaId: string) {
    const { session, error } = await requireAuth();
    if (error) return error;

    const result = await addVote(ideaId, session.user.id);

    if (result.status === "not_found") {
        return NextResponse.json({ error: "Idea not found" }, { status: 404 });
    }

    if (result.status === "not_approved") {
        return NextResponse.json(
            { error: "You can only vote on approved ideas" },
            { status: 400 }
        );
    }

    return NextResponse.json(result);
}

export async function handleRemoveVote(ideaId: string) {
    const { session, error } = await requireAuth();
    if (error) return error;

    const result = await removeVote(ideaId, session.user.id);

    if (result.status === "not_found") {
        return NextResponse.json({ error: "Idea not found" }, { status: 404 });
    }

    return NextResponse.json(result);
}
