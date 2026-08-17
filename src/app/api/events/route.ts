import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { title, description, dateOptions } = body as {
    title?: string;
    description?: string;
    dateOptions?: { date: string; time?: string }[];
  };

  if (!title || !title.trim()) {
    return NextResponse.json({ error: "Title is required." }, { status: 400 });
  }
  if (!dateOptions || dateOptions.length < 1) {
    return NextResponse.json({ error: "Propose at least one candidate date." }, { status: 400 });
  }

  const event = await prisma.event.create({
    data: {
      title: title.trim(),
      description: description?.trim() || null,
      dateOptions: {
        create: dateOptions.map((d) => ({ date: d.date, time: d.time || null })),
      },
    },
  });

  return NextResponse.json({
    id: event.id,
    hostToken: event.hostToken,
    guestToken: event.guestToken,
  });
}
