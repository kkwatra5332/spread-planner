import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { roleForToken } from "@/lib/auth";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json();
  const { token, dateOptionId, guestId, guestName, availability } = body as {
    token?: string;
    dateOptionId?: string;
    guestId?: string;
    guestName?: string;
    availability?: string;
  };

  const event = await prisma.event.findUnique({ where: { id } });
  if (!event) return NextResponse.json({ error: "Event not found." }, { status: 404 });
  if (!roleForToken(event, token ?? null)) {
    return NextResponse.json({ error: "Invalid or missing invite link." }, { status: 403 });
  }
  if (!dateOptionId || !guestId || !guestName || !availability) {
    return NextResponse.json({ error: "Missing vote fields." }, { status: 400 });
  }
  if (!["yes", "no", "maybe"].includes(availability)) {
    return NextResponse.json({ error: "Availability must be yes, no, or maybe." }, { status: 400 });
  }

  const vote = await prisma.dateVote.upsert({
    where: { dateOptionId_guestId: { dateOptionId, guestId } },
    update: { availability, guestName, votedAt: new Date() },
    create: { dateOptionId, guestId, guestName, availability },
  });

  return NextResponse.json({ vote });
}
