"use client";

import { useState } from "react";
import type { EventData } from "@/lib/types";
import type { Identity } from "@/lib/useIdentity";

function money(cents: number) {
  return `$${(cents / 100).toFixed(2)}`;
}

export function ExpensesTab({
  event,
  identity,
  onChange,
}: {
  event: EventData;
  identity: Identity;
  onChange: () => void;
}) {
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const outstandingByGuest = new Map<string, { name: string; cents: number }>();
  for (const expense of event.expenses) {
    for (const split of expense.splits) {
      if (split.isSettled) continue;
      const existing = outstandingByGuest.get(split.guestId);
      outstandingByGuest.set(split.guestId, {
        name: split.guestName,
        cents: (existing?.cents ?? 0) + split.amountOwedCents,
      });
    }
  }
  const outstanding = [...outstandingByGuest.values()].filter((o) => o.cents > 0);
  const totalCents = event.expenses.reduce((sum, e) => sum + e.amountCents, 0);

  async function addExpense(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!identity.guestName) return;
    const cents = Math.round(parseFloat(amount) * 100);
    if (!description.trim() || !cents || cents <= 0) {
      setError("Enter a description and an amount greater than zero.");
      return;
    }
    setBusy(true);
    const res = await fetch(`/api/events/${event.id}/expenses`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        token: identity.accessToken,
        guestId: identity.guestId,
        guestName: identity.guestName,
        description,
        amountCents: cents,
        category: category || undefined,
      }),
    });
    if (!res.ok) {
      const data = await res.json();
      setError(data.error ?? "Couldn't log that expense.");
    } else {
      setDescription("");
      setAmount("");
      setCategory("");
    }
    setBusy(false);
    onChange();
  }

  async function toggleSettle(expenseId: string, guestId: string, settled: boolean) {
    await fetch(`/api/events/${event.id}/expenses/${expenseId}/settle`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: identity.accessToken, guestId, settled }),
    });
    onChange();
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="rounded-md border border-line bg-surface px-5 py-4 flex flex-col gap-2">
        <div className="flex items-baseline justify-between">
          <p className="text-sm font-medium text-ink">Total spent</p>
          <p className="font-display text-lg font-semibold text-ink">{money(totalCents)}</p>
        </div>
        {outstanding.length === 0 ? (
          <p className="text-xs text-ink-soft">Everyone&apos;s settled up.</p>
        ) : (
          <div className="flex flex-col gap-1 pt-1 border-t border-line">
            {outstanding.map((o) => (
              <div key={o.name} className="flex items-center justify-between text-sm">
                <span className="text-ink">{o.name}</span>
                <span className="font-mono text-xs text-plum">{money(o.cents)} outstanding</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex flex-col gap-3">
        {event.expenses.length === 0 && (
          <p className="text-sm text-ink-soft">No expenses logged yet.</p>
        )}
        {event.expenses.map((exp) => (
          <div key={exp.id} className="rounded-md border border-line bg-surface px-5 py-4 flex flex-col gap-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="font-medium text-ink">{exp.description}</p>
                <p className="text-xs text-ink-soft">
                  Paid by {exp.paidByName}
                  {exp.category ? ` · ${exp.category}` : ""}
                </p>
              </div>
              <p className="font-mono text-sm text-ink">{money(exp.amountCents)}</p>
            </div>
            <div className="flex flex-col gap-1.5 pt-2 border-t border-line">
              {exp.splits.map((split) => (
                <div key={split.id} className="flex items-center justify-between text-sm">
                  <span className="text-ink-soft">{split.guestName}</span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs text-ink-soft">
                      {money(split.amountOwedCents)}
                    </span>
                    <button
                      onClick={() => toggleSettle(exp.id, split.guestId, !split.isSettled)}
                      className={`text-[10px] font-mono uppercase tracking-wide px-2 py-0.5 rounded-full whitespace-nowrap ${
                        split.isSettled
                          ? "bg-accent-soft text-accent-ink"
                          : "bg-line/60 text-ink-soft hover:bg-line"
                      }`}
                    >
                      {split.isSettled ? "Settled" : "Mark paid"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <form onSubmit={addExpense} className="rounded-md border border-line bg-surface px-5 py-4 flex flex-col gap-3">
        <p className="text-sm font-medium text-ink">Log an expense</p>
        <p className="text-xs text-ink-soft -mt-1">
          Splits evenly across everyone who&apos;s RSVP&apos;d going.
        </p>
        <div className="flex gap-2 flex-wrap">
          <input
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What was it for?"
            className="flex-1 min-w-[160px] rounded-md border border-line bg-white px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
          />
          <input
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            type="number"
            step="0.01"
            min="0"
            placeholder="Amount"
            className="w-28 rounded-md border border-line bg-white px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
          />
        </div>
        <input
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          placeholder="Category, e.g. decorations (optional)"
          className="rounded-md border border-line bg-white px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
        />
        {error && <p className="text-sm text-red-700">{error}</p>}
        <button
          type="submit"
          disabled={busy || !identity.guestName}
          className="self-start rounded-full bg-accent px-4 py-2 text-xs font-medium text-white hover:opacity-90 disabled:opacity-40"
        >
          Add expense
        </button>
      </form>
    </div>
  );
}
