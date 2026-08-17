"use client";

import { useState } from "react";
import type { EventData, Game } from "@/lib/types";
import type { Identity } from "@/lib/useIdentity";

export function GamesTab({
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
  const [busy, setBusy] = useState(false);
  const [times, setTimes] = useState<Record<string, string>>({});

  async function suggestGame(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !identity.guestName) return;
    setBusy(true);
    await fetch(`/api/events/${event.id}/games`, {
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

  async function toggleVote(gameId: string, vote: boolean) {
    if (!identity.guestName) return;
    await fetch(`/api/events/${event.id}/games/${gameId}/vote`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: identity.accessToken, guestId: identity.guestId, vote }),
    });
    onChange();
  }

  async function schedule(gameId: string) {
    const time = times[gameId];
    if (!time) return;
    setBusy(true);
    await fetch(`/api/events/${event.id}/games/${gameId}/schedule`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: identity.accessToken, scheduledTime: time, status: "scheduled" }),
    });
    setBusy(false);
    onChange();
  }

  async function unschedule(gameId: string) {
    setBusy(true);
    await fetch(`/api/events/${event.id}/games/${gameId}/schedule`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: identity.accessToken, scheduledTime: null, status: "suggested" }),
    });
    setBusy(false);
    onChange();
  }

  const lineup = event.games
    .filter((g) => g.status === "scheduled")
    .sort((a, b) => (a.scheduledTime ?? "").localeCompare(b.scheduledTime ?? ""));
  const suggestions = event.games
    .filter((g) => g.status === "suggested")
    .sort((a, b) => b.votes.length - a.votes.length);

  return (
    <div className="flex flex-col gap-6">
      {lineup.length > 0 && (
        <div className="flex flex-col gap-2">
          <p className="text-sm font-medium text-ink">Lineup</p>
          {lineup.map((game) => (
            <GameRow
              key={game.id}
              game={game}
              identity={identity}
              action={
                identity.isHost && (
                  <button
                    onClick={() => unschedule(game.id)}
                    disabled={busy}
                    className="text-xs text-ink-soft hover:text-ink disabled:opacity-40"
                  >
                    Unschedule
                  </button>
                )
              }
              leading={
                <span className="font-mono text-xs text-accent-ink w-14 shrink-0">
                  {game.scheduledTime}
                </span>
              }
              onToggleVote={toggleVote}
            />
          ))}
        </div>
      )}

      <div className="flex flex-col gap-2">
        <p className="text-sm font-medium text-ink">Suggestions</p>
        {suggestions.length === 0 && (
          <p className="text-sm text-ink-soft">No suggestions yet.</p>
        )}
        {suggestions.map((game) => (
          <GameRow
            key={game.id}
            game={game}
            identity={identity}
            onToggleVote={toggleVote}
            action={
              identity.isHost && (
                <div className="flex items-center gap-1.5">
                  <input
                    type="time"
                    value={times[game.id] ?? ""}
                    onChange={(e) => setTimes((t) => ({ ...t, [game.id]: e.target.value }))}
                    className="rounded-md border border-line bg-white px-2 py-1 text-xs text-ink focus:outline-none focus:ring-2 focus:ring-accent"
                  />
                  <button
                    onClick={() => schedule(game.id)}
                    disabled={busy || !times[game.id]}
                    className="text-xs font-medium text-plum hover:opacity-80 disabled:opacity-40 whitespace-nowrap"
                  >
                    Add to lineup
                  </button>
                </div>
              )
            }
          />
        ))}
      </div>

      <form onSubmit={suggestGame} className="rounded-md border border-line bg-surface px-5 py-4 flex flex-col gap-3">
        <p className="text-sm font-medium text-ink">Suggest a game</p>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Game name, e.g. Charades"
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

function GameRow({
  game,
  identity,
  onToggleVote,
  action,
  leading,
}: {
  game: Game;
  identity: Identity;
  onToggleVote: (gameId: string, vote: boolean) => void;
  action?: React.ReactNode;
  leading?: React.ReactNode;
}) {
  const iVoted = game.votes.some((v) => v.guestId === identity.guestId);
  return (
    <div className="flex items-center justify-between gap-3 rounded-md border border-line bg-surface px-4 py-2.5">
      <div className="flex items-center gap-3">
        {leading}
        <div>
          <p className="text-sm text-ink font-medium">{game.name}</p>
          {game.description && <p className="text-xs text-ink-soft">{game.description}</p>}
        </div>
      </div>
      <div className="flex items-center gap-3">
        {action}
        <button
          disabled={!identity.guestName}
          onClick={() => onToggleVote(game.id, !iVoted)}
          className={`text-xs font-medium px-3 py-1.5 rounded-full border whitespace-nowrap transition-colors disabled:opacity-40 ${
            iVoted ? "bg-ink text-white border-ink" : "border-line text-ink-soft hover:border-ink/40"
          }`}
        >
          ▲ {game.votes.length}
        </button>
      </div>
    </div>
  );
}
