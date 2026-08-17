"use client";

import { useState } from "react";
import type { EventData } from "@/lib/types";
import type { Identity } from "@/lib/useIdentity";
import { formatDate } from "./page";

const AVAILABILITY: { value: "yes" | "no" | "maybe"; label: string }[] = [
  { value: "yes", label: "Free" },
  { value: "maybe", label: "Maybe" },
  { value: "no", label: "Can't" },
];

export function DateTab({
  event,
  identity,
  onChange,
}: {
  event: EventData;
  identity: Identity;
  onChange: () => void;
}) {
  const [location, setLocation] = useState(event.location ?? "");
  const [newDate, setNewDate] = useState("");
  const [newTime, setNewTime] = useState("");
  const [busy, setBusy] = useState(false);

  async function castVote(dateOptionId: string, availability: "yes" | "no" | "maybe") {
    if (!identity.guestName) return;
    await fetch(`/api/events/${event.id}/votes`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        token: identity.accessToken,
        dateOptionId,
        guestId: identity.guestId,
        guestName: identity.guestName,
        availability,
      }),
    });
    onChange();
  }

  async function finalize(dateOptionId: string) {
    setBusy(true);
    await fetch(`/api/events/${event.id}/finalize`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: identity.accessToken, dateOptionId, location }),
    });
    setBusy(false);
    onChange();
  }

  async function addDate(e: React.FormEvent) {
    e.preventDefault();
    if (!newDate) return;
    setBusy(true);
    await fetch(`/api/events/${event.id}/dates`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: identity.accessToken, date: newDate, time: newTime || undefined }),
    });
    setNewDate("");
    setNewTime("");
    setBusy(false);
    onChange();
  }

  return (
    <div className="flex flex-col gap-4">
      {event.dateOptions.map((option) => {
        const myVote = option.votes.find((v) => v.guestId === identity.guestId)?.availability;
        const tally = {
          yes: option.votes.filter((v) => v.availability === "yes").length,
          maybe: option.votes.filter((v) => v.availability === "maybe").length,
          no: option.votes.filter((v) => v.availability === "no").length,
        };
        const isFinal = option.id === event.finalizedDateId;

        return (
          <div
            key={option.id}
            className={`rounded-md border px-5 py-4 flex flex-col gap-3 ${
              isFinal ? "border-accent bg-accent-soft/40" : "border-line bg-surface"
            }`}
          >
            <div className="flex items-center justify-between flex-wrap gap-2">
              <p className="font-medium text-ink">
                {formatDate(option.date)}
                {option.time ? ` · ${option.time}` : ""}
                {isFinal && <span className="ml-2 text-xs text-accent-ink">✓ Locked in</span>}
              </p>
              <p className="text-xs font-mono text-ink-soft">
                {tally.yes} free · {tally.maybe} maybe · {tally.no} can&apos;t
              </p>
            </div>

            <div className="flex gap-2">
              {AVAILABILITY.map((a) => (
                <button
                  key={a.value}
                  disabled={!identity.guestName}
                  onClick={() => castVote(option.id, a.value)}
                  className={`text-xs font-medium px-3 py-1.5 rounded-full border transition-colors disabled:opacity-40 ${
                    myVote === a.value
                      ? "bg-ink text-white border-ink"
                      : "border-line text-ink-soft hover:border-ink/40"
                  }`}
                >
                  {a.label}
                </button>
              ))}
            </div>

            {identity.isHost && event.status === "polling" && (
              <button
                onClick={() => finalize(option.id)}
                disabled={busy}
                className="self-start text-xs font-medium text-plum hover:opacity-80 disabled:opacity-40"
              >
                Lock this date →
              </button>
            )}
          </div>
        );
      })}

      {identity.isHost && (
        <div className="rounded-md border border-line bg-surface px-5 py-4 flex flex-col gap-3">
          <p className="text-sm font-medium text-ink">Location</p>
          <input
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Where's it happening?"
            className="rounded-md border border-line bg-white px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
          />
          <p className="text-sm font-medium text-ink mt-1">Add another candidate date</p>
          <form onSubmit={addDate} className="flex gap-2 flex-wrap">
            <input
              type="date"
              value={newDate}
              onChange={(e) => setNewDate(e.target.value)}
              className="rounded-md border border-line bg-white px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
            />
            <input
              type="time"
              value={newTime}
              onChange={(e) => setNewTime(e.target.value)}
              className="rounded-md border border-line bg-white px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
            />
            <button
              type="submit"
              disabled={busy || event.dateOptions.length >= 5}
              className="rounded-md bg-ink px-3 py-2 text-xs font-medium text-white hover:opacity-90 disabled:opacity-40"
            >
              Add
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
