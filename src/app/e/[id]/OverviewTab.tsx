import type { EventData } from "@/lib/types";
import { formatDate } from "./page";

type Tab = "overview" | "date" | "theme" | "guests" | "food" | "games" | "expenses";

export function OverviewTab({
  event,
  onNavigate,
}: {
  event: EventData;
  onNavigate: (tab: Tab) => void;
}) {
  const going = event.guests.filter((g) => g.rsvpStatus === "going");
  const headcount = going.reduce((sum, g) => sum + g.headcount, 0);
  const claimed = event.foodItems.filter((f) => f.status === "claimed").length;
  const finalizedDate = event.dateOptions.find((d) => d.id === event.finalizedDateId);
  const finalizedTheme = event.themeOptions.find((t) => t.id === event.finalizedThemeId);
  const lineupCount = event.games.filter((g) => g.status === "scheduled").length;
  const outstandingCents = event.expenses
    .flatMap((e) => e.splits)
    .filter((s) => !s.isSettled)
    .reduce((sum, s) => sum + s.amountOwedCents, 0);

  return (
    <div className="flex flex-col gap-4">
      {event.status === "polling" && (
        <Card
          title="Date not locked yet"
          detail={`${event.dateOptions.length} option${event.dateOptions.length === 1 ? "" : "s"} up for a vote`}
          cta="Go vote"
          onClick={() => onNavigate("date")}
        />
      )}
      {finalizedDate && (
        <Card
          title={`${formatDate(finalizedDate.date)}${finalizedDate.time ? ` · ${finalizedDate.time}` : ""}`}
          detail={event.location ?? "Location not set yet"}
          cta="View"
          onClick={() => onNavigate("date")}
        />
      )}
      <Card
        title={finalizedTheme ? finalizedTheme.name : "Theme not locked yet"}
        detail={
          finalizedTheme
            ? event.dressCode ?? "No dress code notes"
            : `${event.themeOptions.length} idea${event.themeOptions.length === 1 ? "" : "s"} suggested`
        }
        cta="View theme"
        onClick={() => onNavigate("theme")}
      />
      <Card
        title={`${going.length} guest${going.length === 1 ? "" : "s"} going`}
        detail={`${headcount} total ${headcount === 1 ? "person" : "people"} with plus-ones`}
        cta="Manage guests"
        onClick={() => onNavigate("guests")}
      />
      <Card
        title={`${claimed} of ${event.foodItems.length} dishes claimed`}
        detail={event.foodItems.length === 0 ? "The food board is empty" : "Potluck board"}
        cta="View food board"
        onClick={() => onNavigate("food")}
      />
      <Card
        title={`${lineupCount} game${lineupCount === 1 ? "" : "s"} scheduled`}
        detail={`${event.games.length} suggestion${event.games.length === 1 ? "" : "s"} total`}
        cta="View games"
        onClick={() => onNavigate("games")}
      />
      <Card
        title={outstandingCents === 0 ? "Everyone's settled up" : `$${(outstandingCents / 100).toFixed(2)} outstanding`}
        detail={`${event.expenses.length} expense${event.expenses.length === 1 ? "" : "s"} logged`}
        cta="View expenses"
        onClick={() => onNavigate("expenses")}
      />
    </div>
  );
}

function Card({
  title,
  detail,
  cta,
  onClick,
}: {
  title: string;
  detail: string;
  cta: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="text-left rounded-md border border-line bg-surface px-5 py-4 flex items-center justify-between gap-4 hover:border-accent/50 transition-colors"
    >
      <div>
        <p className="font-medium text-ink">{title}</p>
        <p className="text-sm text-ink-soft">{detail}</p>
      </div>
      <span className="text-xs font-medium text-accent-ink whitespace-nowrap">{cta} →</span>
    </button>
  );
}
