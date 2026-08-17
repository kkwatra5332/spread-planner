import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { roleForToken } from "@/lib/auth";

const CATEGORIES = ["appetizer", "main", "side", "dessert", "drink", "other"];

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json();
  const { token, category, name, quantityNote, dietaryTags } = body as {
    token?: string;
    category?: string;
    name?: string;
    quantityNote?: string;
    dietaryTags?: string[];
  };

  const event = await prisma.event.findUnique({ where: { id } });
  if (!event) return NextResponse.json({ error: "Event not found." }, { status: 404 });
  if (!roleForToken(event, token ?? null)) {
    return NextResponse.json({ error: "Invalid or missing invite link." }, { status: 403 });
  }
  if (!name || !name.trim()) {
    return NextResponse.json({ error: "Dish name is required." }, { status: 400 });
  }
  if (!category || !CATEGORIES.includes(category)) {
    return NextResponse.json({ error: "Invalid category." }, { status: 400 });
  }

  const item = await prisma.foodItem.create({
    data: {
      eventId: id,
      category,
      name: name.trim(),
      quantityNote: quantityNote?.trim() || null,
      dietaryTags: dietaryTags?.length ? dietaryTags.join(",") : null,
    },
  });

  return NextResponse.json({ item });
}
