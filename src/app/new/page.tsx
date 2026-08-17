"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type DraftDate = { date: string; time: string };

export default function NewEventPage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dates, setDates] = useState<DraftDate[]>([{ date: "", time: "" }]);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function updateDate(i: number, field: keyof DraftDate, value: string) {
    setDates((prev) => prev.map((d, idx) => (idx === i ? { ...d, [field]: value } : d)));
  }

  function addDate() {
    if (dates.length >= 5) return;
    setDates((prev) => [...prev, { date: "", time: "" }]);
  }

  function removeDate(i: number) {
    setDates((prev) => prev.filter((_, idx) => idx !== i));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    const validDates = dates.filter((d) => d.date);
    if (!title.trim()) {
      setError("Give the party a name.");
      return;
    }
    if (validDates.length === 0) {
      setError("Propose at least one candidate date.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          dateOptions: validDates.map((d) => ({ date: d.date, time: d.time || undefined })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Something went wrong.");
        setSubmitting(false);
        return;
      }
      router.push(`/e/${data.id}?host=${data.hostToken}`);
    } catch {
      setError("Couldn't reach the server. Try again.");
      setSubmitting(false);
    }
  }

  return (
    <main className="flex-1 flex justify-center px-6 py-16">
      <form onSubmit={handleSubmit} className="w-full max-w-xl flex flex-col gap-8">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-accent-ink mb-2">
            New event
          </p>
          <h1 className="font-display text-3xl font-semibold text-ink">Start planning</h1>
        </div>

        <label className="flex flex-col gap-2">
          <span className="text-sm font-medium text-ink">Event name</span>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Friendsgiving 2026"
            className="rounded-md border border-line bg-surface px-4 py-2.5 text-ink placeholder:text-ink-soft/60 focus:outline-none focus:ring-2 focus:ring-accent"
          />
        </label>

        <label className="flex flex-col gap-2">
          <span className="text-sm font-medium text-ink">Description (optional)</span>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            placeholder="What's the occasion?"
            className="rounded-md border border-line bg-surface px-4 py-2.5 text-ink placeholder:text-ink-soft/60 focus:outline-none focus:ring-2 focus:ring-accent resize-none"
          />
        </label>

        <div className="flex flex-col gap-3">
          <span className="text-sm font-medium text-ink">Candidate dates</span>
          {dates.map((d, i) => (
            <div key={i} className="flex gap-2 items-center">
              <input
                type="date"
                value={d.date}
                onChange={(e) => updateDate(i, "date", e.target.value)}
                className="rounded-md border border-line bg-surface px-3 py-2 text-ink text-sm focus:outline-none focus:ring-2 focus:ring-accent"
              />
              <input
                type="time"
                value={d.time}
                onChange={(e) => updateDate(i, "time", e.target.value)}
                className="rounded-md border border-line bg-surface px-3 py-2 text-ink text-sm focus:outline-none focus:ring-2 focus:ring-accent"
              />
              {dates.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeDate(i)}
                  className="text-ink-soft hover:text-ink text-sm px-2"
                  aria-label="Remove date"
                >
                  ✕
                </button>
              )}
            </div>
          ))}
          {dates.length < 5 && (
            <button
              type="button"
              onClick={addDate}
              className="self-start text-sm text-accent-ink hover:opacity-80"
            >
              + Add another date
            </button>
          )}
        </div>

        {error && <p className="text-sm text-red-700">{error}</p>}

        <button
          type="submit"
          disabled={submitting}
          className="rounded-full bg-accent px-6 py-3 text-sm font-medium text-white shadow-sm hover:opacity-90 transition-opacity disabled:opacity-50"
        >
          {submitting ? "Creating…" : "Create event"}
        </button>
      </form>
    </main>
  );
}
