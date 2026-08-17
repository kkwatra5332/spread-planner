import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { roleForToken } from "@/lib/auth";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string; gameId: string }> }
) {
  const { id, gameId } = await params;
  const body = await req.json();
  const { token, guestId, vote } = body as { token?: string; guestId?: string; vote?: boolean };

  const event = await prisma.event.findUnique({ where: { id } });
  if (!event) return NextResponse.json({ error: "Event not found." }, { status: 404 });
  if (!roleForToken(event, token ?? null)) {
    return NextResponse.json({ error: "Invalid or missing invite link." }, { status: 403 });
  }
  if (!guestId) {
    return NextResponse.json({ error: "Missing guest identity." }, { status: 400 });
  }

  const game = await prisma.game.findUnique({ where: { id: gameId } });
  if (!game || game.eventId !== id) {
    return NextResponse.json({ error: "Game not found." }, { status: 404 });
  }

  if (vote) {
    await prisma.gameVote.upsert({
      where: { gameId_guestId: { gameId, guestId } },
      update: {},
      create: { gameId, guestId },
    });
  } else {
    await prisma.gameVote.deleteMany({ where: { gameId, guestId } });
  }

  return NextResponse.json({ ok: true });
}
