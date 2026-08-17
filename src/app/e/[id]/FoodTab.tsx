"use client";

import { useState } from "react";
import type { EventData, FoodItem } from "@/lib/types";
import type { Identity } from "@/lib/useIdentity";

const CATEGORIES: { value: FoodItem["category"]; label: string }[] = [
  { value: "appetizer", label: "Appetizers" },
  { value: "main", label: "Mains" },
  { value: "side", label: "Sides" },
  { value: "dessert", label: "Desserts" },
  { value: "drink", label: "Drinks" },
  { value: "other", label: "Other" },
];

export function FoodTab({
  event,
  identity,
  onChange,
}: {
  event: EventData;
  identity: Identity;
  onChange: () => void;
}) {
  const [category, setCategory] = useState<FoodItem["category"]>("main");
  const [name, setName] = useState("");
  const [quantityNote, setQuantityNote] = useState("");
  const [dietaryTags, setDietaryTags] = useState("");
  const [busy, setBusy] = useState(false);
  const [conflict, setConflict] = useState("");

  async function addDish(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setBusy(true);
    await fetch(`/api/events/${event.id}/food`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        token: identity.accessToken,
        category,
        name,
        quantityNote: quantityNote || undefined,
        dietaryTags: dietaryTags
          ? dietaryTags.split(",").map((t) => t.trim()).filter(Boolean)
          : undefined,
      }),
    });
    setName("");
    setQuantityNote("");
    setDietaryTags("");
    setBusy(false);
    onChange();
  }

  async function toggleClaim(item: FoodItem) {
    if (!identity.guestName) return;
    const claiming = item.status === "unclaimed";
    const res = await fetch(`/api/events/${event.id}/food/${item.id}/claim`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        token: identity.accessToken,
        guestId: identity.guestId,
        guestName: identity.guestName,
        claim: claiming,
      }),
    });
    if (!res.ok) {
      const data = await res.json();
      setConflict(data.error ?? "Couldn't update that dish.");
      setTimeout(() => setConflict(""), 3000);
    }
    onChange();
  }

  return (
    <div className="flex flex-col gap-6">
      {conflict && (
        <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-md px-4 py-2">
          {conflict}
        </p>
      )}

      {CATEGORIES.map(({ value, label }) => {
        const items = event.foodItems.filter((f) => f.category === value);
        if (items.length === 0) return null;
        return (
          <div key={value} className="flex flex-col gap-2">
            <p className="text-sm font-medium text-ink">{label}</p>
            {items.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 rounded-md border border-line bg-surface px-4 py-2.5"
              >
                <div>
                  <p className="text-sm text-ink font-medium">{item.name}</p>
                  <p className="text-xs text-ink-soft">
                    {[item.quantityNote, item.dietaryTags].filter(Boolean).join(" · ") || null}
                  </p>
                </div>
                <button
                  disabled={!identity.guestName}
                  onClick={() => toggleClaim(item)}
                  className={`text-xs font-medium px-3 py-1.5 rounded-full border whitespace-nowrap transition-colors disabled:opacity-40 ${
                    item.status === "claimed"
                      ? item.claimedByGuestId === identity.guestId
                        ? "bg-ink text-white border-ink"
                        : "border-line text-ink-soft"
                      : "border-accent text-accent-ink hover:bg-accent-soft"
                  }`}
                >
                  {item.status === "claimed"
                    ? item.claimedByGuestId === identity.guestId
                      ? "You're bringing this"
                      : `${item.claimedByName} is bringing this`
                    : "I'll bring this"}
                </button>
              </div>
            ))}
          </div>
        );
      })}

      {event.foodItems.length === 0 && (
        <p className="text-sm text-ink-soft">Nothing on the board yet — add the first dish.</p>
      )}

      <form onSubmit={addDish} className="rounded-md border border-line bg-surface px-5 py-4 flex flex-col gap-3">
        <p className="text-sm font-medium text-ink">Add a dish</p>
        <div className="flex gap-2 flex-wrap">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as FoodItem["category"])}
            className="rounded-md border border-line bg-white px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
          >
            {CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Dish name"
            className="flex-1 min-w-[160px] rounded-md border border-line bg-white px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          <input
            value={quantityNote}
            onChange={(e) => setQuantityNote(e.target.value)}
            placeholder='Serves how many? e.g. "serves 8"'
            className="flex-1 min-w-[160px] rounded-md border border-line bg-white px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
          />
          <input
            value={dietaryTags}
            onChange={(e) => setDietaryTags(e.target.value)}
            placeholder="vegan, gluten-free…"
            className="flex-1 min-w-[160px] rounded-md border border-line bg-white px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
          />
        </div>
        <button
          type="submit"
          disabled={busy}
          className="self-start rounded-full bg-accent px-4 py-2 text-xs font-medium text-white hover:opacity-90 disabled:opacity-40"
        >
          Add to board
        </button>
      </form>
    </div>
  );
}
