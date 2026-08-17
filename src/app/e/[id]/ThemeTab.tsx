"use client";

import { useState } from "react";
import type { EventData } from "@/lib/types";
import type { Identity } from "@/lib/useIdentity";

export function ThemeTab({
  event,
  identity,
  onChange,
}: {
  event: EventData;
  identity: Identity;
  onChange: () => void;
}) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [dressCode, setDressCode] = useState(event.dressCode ?? "");
  const [busy, setBusy] = useState(false);

  async function suggestTheme(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !identity.guestName) return;
    setBusy(true);
    await fetch(`/api/events/${event.id}/themes`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        token: identity.accessToken,
        name,
        description: description || undefined,
        guestId: identity.guestId,
        guestName: identity.guestName,
      }),
    });
    setName("");
    setDescription("");
    setBusy(false);
    onChange();
  }

  async function toggleVote(themeId: string, vote: boolean) {
    if (!identity.guestName) return;
    await fetch(`/api/events/${event.id}/themes/${themeId}/vote`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: identity.accessToken, guestId: identity.guestId, vote }),
    });
    onChange();
  }

  async function finalizeTheme(themeId: string) {
    setBusy(true);
    await fetch(`/api/events/${event.id}/themes/finalize`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: identity.accessToken, themeOptionId: themeId, dressCode }),
    });
    setBusy(false);
    onChange();
  }

  return (
    <div className="flex flex-col gap-4">
      {event.themeOptions.length === 0 && (
        <p className="text-sm text-ink-soft">No themes suggested yet — add the first idea.</p>
      )}

      {event.themeOptions.map((theme) => {
        const iVoted = theme.votes.some((v) => v.guestId === identity.guestId);
        const isFinal = theme.id === event.finalizedThemeId;
        return (
          <div
            key={theme.id}
            className={`rounded-md border px-5 py-4 flex items-center justify-between gap-4 ${
              isFinal ? "border-accent bg-accent-soft/40" : "border-line bg-surface"
            }`}
          >
            <div>
              <p className="font-medium text-ink">
                {theme.name}
                {isFinal && <span className="ml-2 text-xs text-accent-ink">✓ Locked in</span>}
              </p>
              {theme.description && <p className="text-sm text-ink-soft">{theme.description}</p>}
              <p className="text-xs text-ink-soft mt-1">Suggested by {theme.suggestedByName}</p>
            </div>
            <div className="flex flex-col items-end gap-2">
              <button
                disabled={!identity.guestName}
                onClick={() => toggleVote(theme.id, !iVoted)}
                className={`text-xs font-medium px-3 py-1.5 rounded-full border whitespace-nowrap transition-colors disabled:opacity-40 ${
                  iVoted
                    ? "bg-ink text-white border-ink"
                    : "border-line text-ink-soft hover:border-ink/40"
                }`}
              >
                ▲ {theme.votes.length}
              </button>
              {identity.isHost && !isFinal && event.status !== "completed" && (
                <button
                  onClick={() => finalizeTheme(theme.id)}
                  disabled={busy}
                  className="text-xs font-medium text-plum hover:opacity-80 disabled:opacity-40"
                >
                  Lock this theme →
                </button>
              )}
            </div>
          </div>
        );
      })}

      {identity.isHost && (
        <div className="rounded-md border border-line bg-surface px-5 py-4 flex flex-col gap-2">
          <p className="text-sm font-medium text-ink">Dress code / notes</p>
          <input
            value={dressCode}
            onChange={(e) => setDressCode(e.target.value)}
            placeholder="Costumes encouraged, bring a jacket…"
            className="rounded-md border border-line bg-white px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
          />
          <p className="text-xs text-ink-soft">Saved the next time you lock a theme.</p>
        </div>
      )}

      <form onSubmit={suggestTheme} className="rounded-md border border-line bg-surface px-5 py-4 flex flex-col gap-3">
        <p className="text-sm font-medium text-ink">Suggest a theme</p>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Theme name, e.g. Backyard luau"
          className="rounded-md border border-line bg-white px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
        />
        <input
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Notes (optional)"
          className="rounded-md border border-line bg-white px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
        />
        <button
          type="submit"
          disabled={busy || !identity.guestName}
          className="self-start rounded-full bg-accent px-4 py-2 text-xs font-medium text-white hover:opacity-90 disabled:opacity-40"
        >
          Suggest
        </button>
      </form>
    </div>
  );
}
