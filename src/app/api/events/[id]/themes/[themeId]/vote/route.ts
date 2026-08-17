import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { roleForToken } from "@/lib/auth";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string; themeId: string }> }
) {
  const { id, themeId } = await params;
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

  const theme = await prisma.themeOption.findUnique({ where: { id: themeId } });
  if (!theme || theme.eventId !== id) {
    return NextResponse.json({ error: "Theme not found." }, { status: 404 });
  }

  if (vote) {
    await prisma.themeVote.upsert({
      where: { themeOptionId_guestId: { themeOptionId: themeId, guestId } },
      update: {},
      create: { themeOptionId: themeId, guestId },
    });
  } else {
    await prisma.themeVote.deleteMany({ where: { themeOptionId: themeId, guestId } });
  }

  return NextResponse.json({ ok: true });
}
