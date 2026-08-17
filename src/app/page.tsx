import Link from "next/link";

export default function Home() {
  return (
    <main className="flex-1 flex items-center justify-center px-6">
      <div className="max-w-lg text-center flex flex-col items-center gap-6 py-20">
        <p className="font-mono text-xs uppercase tracking-widest text-accent-ink">
          Potluck &amp; party planner
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold text-ink text-balance">
          Spread Planner
        </h1>
        <p className="text-ink-soft text-base leading-relaxed">
          Lock a date, land on a theme, coordinate who&apos;s bringing what, and
          settle the bill — all in one link. No accounts, no spreadsheets.
        </p>
        <Link
          href="/new"
          className="mt-2 inline-flex items-center rounded-full bg-accent px-6 py-3 text-sm font-medium text-white shadow-sm hover:opacity-90 transition-opacity"
        >
          Plan a party
        </Link>
      </div>
    </main>
  );
}
