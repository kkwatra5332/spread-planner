"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { useIdentity } from "@/lib/useIdentity";
import type { EventData } from "@/lib/types";
import { OverviewTab } from "./OverviewTab";
import { DateTab } from "./DateTab";
import { GuestsTab } from "./GuestsTab";
import { FoodTab } from "./FoodTab";
import { ThemeTab } from "./ThemeTab";
import { GamesTab } from "./GamesTab";
import { ExpensesTab } from "./ExpensesTab";

type Tab = "overview" | "date" | "theme" | "guests" | "food" | "games" | "expenses";
const TAB_LABEL: Record<Tab, string> = {
  overview: "Overview",
  date: "Date",
  theme: "Theme",
  guests: "Guests",
  food: "Food",
  games: "Games",
  expenses: "Expenses",
};

export default function EventPage() {
  const { id } = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const hostTokenFromUrl = searchParams.get("host");
  const guestTokenFromUrl = searchParams.get("guest");

  const identity = useIdentity(id, hostTokenFromUrl, guestTokenFromUrl);
  const [event, setEvent] = useState<EventData | null>(null);
  const [guestToken, setGuestToken] = useState<string | null>(null);
  const [loadError, setLoadError] = useState("");
  const [tab, setTab] = useState<Tab>("overview");
  const [nameDraft, setNameDraft] = useState("");

  const load = useCallback(async () => {
    if (!identity.ready || !identity.accessToken) return;
    const res = await fetch(`/api/events/${id}?token=${identity.accessToken}`);
    const data = await res.json();
    if (!res.ok) {
      setLoadError(data.error ?? "Couldn't load this event.");
      return;
    }
    setEvent(data.event);
    setGuestToken(data.guestToken);
  }, [id, identity.ready, identity.accessToken]);

  useEffect(() => {
    // Fetches from the API (an external system) whenever the event's
    // identity or access token changes — data-fetch-on-mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  if (!identity.ready) return null;

  if (!identity.accessToken) {
    return (
      <Centered>
        This link doesn&apos;t look right. Check the invite you were sent.
      </Centered>
    );
  }

  if (loadError) return <Centered>{loadError}</Centered>;
  if (!event) return <Centered>Loading…</Centered>;

  const finalizedDate = event.dateOptions.find((d) => d.id === event.finalizedDateId) ?? null;
  const finalizedTheme = event.themeOptions.find((t) => t.id === event.finalizedThemeId) ?? null;
  const shareUrl =
    typeof window !== "undefined" && guestToken
      ? `${window.location.origin}/e/${id}?guest=${guestToken}`
      : "";

  return (
    <main className="flex-1 flex justify-center px-4 sm:px-6 py-10">
      <div className="w-full max-w-3xl flex flex-col gap-6">
        <header className="flex flex-col gap-3">
          <div className="flex items-center gap-2 flex-wrap">
            <p className="font-mono text-xs uppercase tracking-widest text-accent-ink">
              {identity.isHost ? "You're hosting" : "You're invited"}
            </p>
            <StatusPill status={event.status} />
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-ink text-balance">
            {event.title}
          </h1>
          {event.description && <p className="text-ink-soft">{event.description}</p>}
          {finalizedDate && (
            <p className="text-sm text-ink">
              📅 {formatDate(finalizedDate.date)}
              {finalizedDate.time ? ` at ${finalizedDate.time}` : ""}
              {event.location ? ` · ${event.location}` : ""}
            </p>
          )}
          {finalizedTheme && (
            <p className="text-sm text-ink">
              🎨 {finalizedTheme.name}
              {event.dressCode ? ` · ${event.dressCode}` : ""}
            </p>
          )}
        </header>

        {!identity.guestName && (
          <div className="rounded-md border border-line bg-surface px-4 py-3 flex flex-wrap items-center gap-3">
            <span className="text-sm text-ink-soft">
              What&apos;s your name? It&apos;s how we&apos;ll show your votes and claims.
            </span>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (nameDraft.trim()) identity.setGuestName(nameDraft.trim());
              }}
              className="flex gap-2"
            >
              <input
                value={nameDraft}
                onChange={(e) => setNameDraft(e.target.value)}
                placeholder="Your name"
                className="rounded-md border border-line bg-white px-3 py-1.5 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
              />
              <button
                type="submit"
                className="rounded-md bg-accent px-3 py-1.5 text-sm font-medium text-white hover:opacity-90"
              >
                Save
              </button>
            </form>
          </div>
        )}

        {identity.isHost && shareUrl && (
          <div className="rounded-md border border-plum/30 bg-plum-soft px-4 py-3 flex flex-col gap-1.5">
            <span className="text-xs font-mono uppercase tracking-wide text-plum">
              Share this with your guests
            </span>
            <div className="flex items-center gap-2">
              <code className="text-xs text-ink bg-white/70 rounded px-2 py-1 flex-1 truncate">
                {shareUrl}
              </code>
              <CopyButton text={shareUrl} />
            </div>
          </div>
        )}

        <nav className="flex gap-1 border-b border-line overflow-x-auto">
          {(Object.keys(TAB_LABEL) as Tab[]).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-4 py-2.5 text-sm font-medium border-b-2 -mb-px whitespace-nowrap transition-colors ${
                tab === t
                  ? "border-accent text-ink"
                  : "border-transparent text-ink-soft hover:text-ink"
              }`}
            >
              {TAB_LABEL[t]}
            </button>
          ))}
        </nav>

        <div>
          {tab === "overview" && <OverviewTab event={event} onNavigate={setTab} />}
          {tab === "date" && <DateTab event={event} identity={identity} onChange={load} />}
          {tab === "theme" && <ThemeTab event={event} identity={identity} onChange={load} />}
          {tab === "guests" && <GuestsTab event={event} identity={identity} onChange={load} />}
          {tab === "food" && <FoodTab event={event} identity={identity} onChange={load} />}
          {tab === "games" && <GamesTab event={event} identity={identity} onChange={load} />}
          {tab === "expenses" && (
            <ExpensesTab event={event} identity={identity} onChange={load} />
          )}
        </div>
      </div>
    </main>
  );
}

function Centered({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex-1 flex items-center justify-center px-6">
      <p className="text-ink-soft text-center max-w-sm">{children}</p>
    </main>
  );
}

function StatusPill({ status }: { status: EventData["status"] }) {
  const label = status === "polling" ? "Polling" : status === "finalized" ? "Finalized" : "Completed";
  return (
    <span className="font-mono text-[10px] uppercase tracking-wide px-2 py-0.5 rounded-full bg-accent-soft text-accent-ink">
      {label}
    </span>
  );
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      onClick={() => {
        navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      }}
      className="text-xs font-medium text-plum hover:opacity-80 whitespace-nowrap"
    >
      {copied ? "Copied!" : "Copy"}
    </button>
  );
}

export function formatDate(iso: string) {
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
}
