import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { roleForToken } from "@/lib/auth";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const token = req.nextUrl.searchParams.get("token");

  const event = await prisma.event.findUnique({
    where: { id },
    include: {
      dateOptions: { include: { votes: true }, orderBy: { date: "asc" } },
      guests: { orderBy: { createdAt: "asc" } },
      foodItems: { orderBy: { createdAt: "asc" } },
      themeOptions: { include: { votes: true }, orderBy: { createdAt: "asc" } },
      games: { include: { votes: true }, orderBy: { createdAt: "asc" } },
      expenses: { include: { splits: true }, orderBy: { createdAt: "desc" } },
    },
  });

  if (!event) {
    return NextResponse.json({ error: "Event not found." }, { status: 404 });
  }

  const role = roleForToken(event, token);
  if (!role) {
    return NextResponse.json({ error: "Invalid or missing invite link." }, { status: 403 });
  }

  const { hostToken, guestToken, ...safeEvent } = event;
  void hostToken;

  return NextResponse.json({
    event: safeEvent,
    role,
    guestToken,
  });
}
