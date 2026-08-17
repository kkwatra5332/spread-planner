import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { roleForToken } from "@/lib/auth";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json();
  const { token, name, description, guestId, guestName } = body as {
    token?: string;
    name?: string;
    description?: string;
    guestId?: string;
    guestName?: string;
  };

  const event = await prisma.event.findUnique({ where: { id } });
  if (!event) return NextResponse.json({ error: "Event not found." }, { status: 404 });
  if (!roleForToken(event, token ?? null)) {
    return NextResponse.json({ error: "Invalid or missing invite link." }, { status: 403 });
  }
  if (!name || !name.trim()) {
    return NextResponse.json({ error: "Theme name is required." }, { status: 400 });
  }
  if (!guestId || !guestName) {
    return NextResponse.json({ error: "Missing guest identity." }, { status: 400 });
  }

  const theme = await prisma.themeOption.create({
    data: {
      eventId: id,
      name: name.trim(),
      description: description?.trim() || null,
      suggestedByGuestId: guestId,
      suggestedByName: guestName,
    },
  });

  return NextResponse.json({ theme });
}
