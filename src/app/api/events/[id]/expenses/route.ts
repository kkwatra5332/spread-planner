import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { roleForToken } from "@/lib/auth";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json();
  const { token, guestId, guestName, description, amountCents, category } = body as {
    token?: string;
    guestId?: string;
    guestName?: string;
    description?: string;
    amountCents?: number;
    category?: string;
  };

  const event = await prisma.event.findUnique({ where: { id }, include: { guests: true } });
  if (!event) return NextResponse.json({ error: "Event not found." }, { status: 404 });
  if (!roleForToken(event, token ?? null)) {
    return NextResponse.json({ error: "Invalid or missing invite link." }, { status: 403 });
  }
  if (!guestId || !guestName) {
    return NextResponse.json({ error: "Missing guest identity." }, { status: 400 });
  }
  if (!description || !description.trim()) {
    return NextResponse.json({ error: "Description is required." }, { status: 400 });
  }
  if (!amountCents || amountCents <= 0) {
    return NextResponse.json({ error: "Amount must be greater than zero." }, { status: 400 });
  }

  // Split evenly across everyone who's RSVP'd going. If nobody has RSVP'd
  // yet, the payer just carries the whole cost until people respond.
  const goingGuests = event.guests.filter((g) => g.rsvpStatus === "going");
  const splitAmong = goingGuests.length > 0 ? goingGuests : [{ guestId, name: guestName }];

  const share = Math.floor(amountCents / splitAmong.length);
  const remainder = amountCents - share * splitAmong.length;

  const expense = await prisma.expense.create({
    data: {
      eventId: id,
      paidByGuestId: guestId,
      paidByName: guestName,
      description: description.trim(),
      amountCents,
      category: category?.trim() || null,
      splits: {
        create: splitAmong.map((g, i) => ({
          guestId: g.guestId,
          guestName: g.name,
          // first split absorbs the rounding remainder so shares always sum to the total
          amountOwedCents: share + (i === 0 ? remainder : 0),
          isSettled: g.guestId === guestId,
          settledAt: g.guestId === guestId ? new Date() : null,
        })),
      },
    },
    include: { splits: true },
  });

  return NextResponse.json({ expense });
}
