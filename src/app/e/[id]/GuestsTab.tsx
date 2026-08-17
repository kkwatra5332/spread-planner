"use client";

import { useState } from "react";
import type { EventData, Guest } from "@/lib/types";
import type { Identity } from "@/lib/useIdentity";

const STATUS_LABEL: Record<Guest["rsvpStatus"], string> = {
  invited: "No response",
  going: "Going",
  maybe: "Maybe",
  declined: "Can't make it",
};

const STATUS_STYLE: Record<Guest["rsvpStatus"], string> = {
  invited: "bg-line/60 text-ink-soft",
  going: "bg-accent-soft text-accent-ink",
  maybe: "bg-plum-soft text-plum",
  declined: "bg-line/60 text-ink-soft",
};

export function GuestsTab({
  event,
  identity,
  onChange,
}: {
  event: EventData;
  identity: Identity;
  onChange: () => void;
}) {
  const me = event.guests.find((g) => g.guestId === identity.guestId);
  const [status, setStatus] = useState<Guest["rsvpStatus"]>(me?.rsvpStatus ?? "going");
  const [headcount, setHeadcount] = useState(me?.headcount ?? 1);
  const [dietary, setDietary] = useState(me?.dietaryRestrictions ?? "");
  const [busy, setBusy] = useState(false);

  async function submitRsvp(e: React.FormEvent) {
    e.preventDefault();
    if (!identity.guestName) return;
    setBusy(true);
    await fetch(`/api/events/${event.id}/guests`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        token: identity.accessToken,
        guestId: identity.guestId,
        name: identity.guestName,
        rsvpStatus: status,
        headcount,
        dietaryRestrictions: dietary || undefined,
      }),
    });
    setBusy(false);
    onChange();
  }

  return (
    <div className="flex flex-col gap-6">
      <form
        onSubmit={submitRsvp}
        className="rounded-md border border-line bg-surface px-5 py-4 flex flex-col gap-3"
      >
        <p className="text-sm font-medium text-ink">
          {me ? "Update your RSVP" : "RSVP"}
        </p>
        <div className="flex gap-2 flex-wrap">
          {(Object.keys(STATUS_LABEL) as Guest["rsvpStatus"][])
            .filter((s) => s !== "invited")
            .map((s) => (
              <button
                type="button"
                key={s}
                onClick={() => setStatus(s)}
                className={`text-xs font-medium px-3 py-1.5 rounded-full border transition-colors ${
                  status === s
                    ? "bg-ink text-white border-ink"
                    : "border-line text-ink-soft hover:border-ink/40"
                }`}
              >
                {STATUS_LABEL[s]}
              </button>
            ))}
        </div>
        {status === "going" && (
          <label className="flex items-center gap-2 text-sm text-ink">
            Total headcount (incl. you)
            <input
              type="number"
              min={1}
              max={20}
              value={headcount}
              onChange={(e) => setHeadcount(Number(e.target.value))}
              className="w-16 rounded-md border border-line bg-white px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-accent"
            />
          </label>
        )}
        <input
          value={dietary}
          onChange={(e) => setDietary(e.target.value)}
          placeholder="Dietary restrictions or allergies (optional)"
          className="rounded-md border border-line bg-white px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
        />
        <button
          type="submit"
          disabled={busy || !identity.guestName}
          className="self-start rounded-full bg-accent px-4 py-2 text-xs font-medium text-white hover:opacity-90 disabled:opacity-40"
        >
          {me ? "Update" : "Send RSVP"}
        </button>
      </form>

      <div className="flex flex-col gap-2">
        <p className="text-sm font-medium text-ink">
          Guest list · {event.guests.length}
        </p>
        {event.guests.length === 0 && (
          <p className="text-sm text-ink-soft">No one has responded yet.</p>
        )}
        {event.guests.map((g) => (
          <div
            key={g.id}
            className="flex items-center justify-between gap-3 rounded-md border border-line bg-surface px-4 py-2.5"
          >
            <div>
              <p className="text-sm text-ink font-medium">
                {g.name}
                {g.headcount > 1 ? ` +${g.headcount - 1}` : ""}
              </p>
              {g.dietaryRestrictions && (
                <p className="text-xs text-ink-soft">{g.dietaryRestrictions}</p>
              )}
            </div>
            <span
              className={`text-[10px] font-mono uppercase tracking-wide px-2 py-0.5 rounded-full whitespace-nowrap ${STATUS_STYLE[g.rsvpStatus]}`}
            >
              {STATUS_LABEL[g.rsvpStatus]}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
