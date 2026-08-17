import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { roleForToken } from "@/lib/auth";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json();
  const { token, themeOptionId, dressCode } = body as {
    token?: string;
    themeOptionId?: string;
    dressCode?: string;
  };

  const event = await prisma.event.findUnique({ where: { id }, include: { themeOptions: true } });
  if (!event) return NextResponse.json({ error: "Event not found." }, { status: 404 });
  if (roleForToken(event, token ?? null) !== "host") {
    return NextResponse.json({ error: "Only the host can lock the theme." }, { status: 403 });
  }
  if (!themeOptionId || !event.themeOptions.some((t) => t.id === themeOptionId)) {
    return NextResponse.json({ error: "Pick one of this event's suggested themes." }, { status: 400 });
  }

  const updated = await prisma.event.update({
    where: { id },
    data: {
      finalizedThemeId: themeOptionId,
      dressCode: dressCode?.trim() || event.dressCode,
    },
  });

  return NextResponse.json({ event: updated });
}
