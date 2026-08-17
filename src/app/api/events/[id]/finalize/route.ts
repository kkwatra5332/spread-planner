import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { roleForToken } from "@/lib/auth";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json();
  const { token, dateOptionId, location } = body as {
    token?: string;
    dateOptionId?: string;
    location?: string;
  };

  const event = await prisma.event.findUnique({ where: { id }, include: { dateOptions: true } });
  if (!event) return NextResponse.json({ error: "Event not found." }, { status: 404 });
  if (roleForToken(event, token ?? null) !== "host") {
    return NextResponse.json({ error: "Only the host can finalize the date." }, { status: 403 });
  }
  if (!dateOptionId || !event.dateOptions.some((d) => d.id === dateOptionId)) {
    return NextResponse.json({ error: "Pick one of this event's proposed dates." }, { status: 400 });
  }

  const updated = await prisma.event.update({
    where: { id },
    data: {
      finalizedDateId: dateOptionId,
      status: "finalized",
      location: location?.trim() || event.location,
    },
  });

  return NextResponse.json({ event: updated });
}
