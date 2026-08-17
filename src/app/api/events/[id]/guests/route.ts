import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { roleForToken } from "@/lib/auth";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json();
  const { token, guestId, name, rsvpStatus, headcount, dietaryRestrictions } = body as {
    token?: string;
    guestId?: string;
    name?: string;
    rsvpStatus?: string;
    headcount?: number;
    dietaryRestrictions?: string;
  };

  const event = await prisma.event.findUnique({ where: { id } });
  if (!event) return NextResponse.json({ error: "Event not found." }, { status: 404 });
  if (!roleForToken(event, token ?? null)) {
    return NextResponse.json({ error: "Invalid or missing invite link." }, { status: 403 });
  }
  if (!guestId || !name || !name.trim()) {
    return NextResponse.json({ error: "Name is required to RSVP." }, { status: 400 });
  }
  if (rsvpStatus && !["invited", "going", "maybe", "declined"].includes(rsvpStatus)) {
    return NextResponse.json({ error: "Invalid RSVP status." }, { status: 400 });
  }

  const guest = await prisma.guest.upsert({
    where: { eventId_guestId: { eventId: id, guestId } },
    update: {
      name: name.trim(),
      rsvpStatus: rsvpStatus ?? undefined,
      headcount: headcount ?? undefined,
      dietaryRestrictions: dietaryRestrictions ?? undefined,
    },
    create: {
      eventId: id,
      guestId,
      name: name.trim(),
      rsvpStatus: rsvpStatus ?? "going",
      headcount: headcount ?? 1,
      dietaryRestrictions: dietaryRestrictions ?? null,
    },
  });

  return NextResponse.json({ guest });
}
