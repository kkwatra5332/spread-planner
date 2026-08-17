import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { roleForToken } from "@/lib/auth";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string; itemId: string }> }
) {
  const { id, itemId } = await params;
  const body = await req.json();
  const { token, guestId, guestName, claim } = body as {
    token?: string;
    guestId?: string;
    guestName?: string;
    claim?: boolean;
  };

  const event = await prisma.event.findUnique({ where: { id } });
  if (!event) return NextResponse.json({ error: "Event not found." }, { status: 404 });
  const role = roleForToken(event, token ?? null);
  if (!role) {
    return NextResponse.json({ error: "Invalid or missing invite link." }, { status: 403 });
  }
  if (!guestId || !guestName) {
    return NextResponse.json({ error: "Missing guest identity." }, { status: 400 });
  }

  if (claim) {
    // Only succeeds if the dish was still unclaimed at write time — this is
    // what stops two guests claiming the last dessert at the same moment.
    const result = await prisma.foodItem.updateMany({
      where: { id: itemId, eventId: id, status: "unclaimed" },
      data: { status: "claimed", claimedByGuestId: guestId, claimedByName: guestName },
    });
    if (result.count === 0) {
      return NextResponse.json(
        { error: "Someone just claimed this dish — pick another." },
        { status: 409 }
      );
    }
  } else {
    const item = await prisma.foodItem.findUnique({ where: { id: itemId } });
    if (!item || item.eventId !== id) {
      return NextResponse.json({ error: "Dish not found." }, { status: 404 });
    }
    if (role !== "host" && item.claimedByGuestId !== guestId) {
      return NextResponse.json({ error: "You can only release a dish you claimed." }, { status: 403 });
    }
    await prisma.foodItem.update({
      where: { id: itemId },
      data: { status: "unclaimed", claimedByGuestId: null, claimedByName: null },
    });
  }

  const item = await prisma.foodItem.findUnique({ where: { id: itemId } });
  return NextResponse.json({ item });
}
