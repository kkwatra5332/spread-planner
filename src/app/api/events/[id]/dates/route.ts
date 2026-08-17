import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { roleForToken } from "@/lib/auth";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json();
  const { token, date, time } = body as { token?: string; date?: string; time?: string };

  const event = await prisma.event.findUnique({ where: { id } });
  if (!event) return NextResponse.json({ error: "Event not found." }, { status: 404 });
  if (roleForToken(event, token ?? null) !== "host") {
    return NextResponse.json({ error: "Only the host can add date options." }, { status: 403 });
  }
  if (!date) {
    return NextResponse.json({ error: "Date is required." }, { status: 400 });
  }

  const dateOption = await prisma.dateOption.create({
    data: { eventId: id, date, time: time || null },
  });

  return NextResponse.json({ dateOption });
}
