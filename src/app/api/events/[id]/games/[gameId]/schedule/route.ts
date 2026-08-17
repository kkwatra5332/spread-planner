import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { roleForToken } from "@/lib/auth";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string; gameId: string }> }
) {
  const { id, gameId } = await params;
  const body = await req.json();
  const { token, scheduledTime, status } = body as {
    token?: string;
    scheduledTime?: string | null;
    status?: "suggested" | "scheduled";
  };

  const event = await prisma.event.findUnique({ where: { id } });
  if (!event) return NextResponse.json({ error: "Event not found." }, { status: 404 });
  if (roleForToken(event, token ?? null) !== "host") {
    return NextResponse.json({ error: "Only the host can build the lineup." }, { status: 403 });
  }

  const game = await prisma.game.findUnique({ where: { id: gameId } });
  if (!game || game.eventId !== id) {
    return NextResponse.json({ error: "Game not found." }, { status: 404 });
  }

  const updated = await prisma.game.update({
    where: { id: gameId },
    data: {
      scheduledTime: scheduledTime ?? null,
      status: status ?? (scheduledTime ? "scheduled" : "suggested"),
    },
  });

  return NextResponse.json({ game: updated });
}
