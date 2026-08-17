import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { roleForToken } from "@/lib/auth";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string; expenseId: string }> }
) {
  const { id, expenseId } = await params;
  const body = await req.json();
  const { token, guestId, settled } = body as {
    token?: string;
    guestId?: string;
    settled?: boolean;
  };

  const event = await prisma.event.findUnique({ where: { id } });
  if (!event) return NextResponse.json({ error: "Event not found." }, { status: 404 });
  if (!roleForToken(event, token ?? null)) {
    return NextResponse.json({ error: "Invalid or missing invite link." }, { status: 403 });
  }
  if (!guestId) {
    return NextResponse.json({ error: "Missing guest identity." }, { status: 400 });
  }

  const expense = await prisma.expense.findUnique({ where: { id: expenseId } });
  if (!expense || expense.eventId !== id) {
    return NextResponse.json({ error: "Expense not found." }, { status: 404 });
  }

  await prisma.expenseSplit.updateMany({
    where: { expenseId, guestId },
    data: { isSettled: Boolean(settled), settledAt: settled ? new Date() : null },
  });

  return NextResponse.json({ ok: true });
}
