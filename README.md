# Spread Planner

A potluck and party planner that replaces the group-text-plus-spreadsheet routine: lock a date, land on a theme, coordinate who's bringing what, plan the games, and settle the bill — all through one shared link.

No accounts. The host gets a private management link when they create an event; guests get a single shareable link that lets them vote, RSVP, and claim dishes without signing up for anything.

## Features

- **Date polling** — host proposes 2–5 candidate dates/times; guests mark Free / Maybe / Can't, host locks one in
- **RSVP & guest list** — headcount (with plus-ones), dietary restrictions, live roster
- **Potluck food board** — categorized dishes, claim-to-avoid-duplicates, with a concurrency check so two guests can't claim the same dish
- **Theme voting** — suggest and upvote themes, host locks one in with dress-code notes
- **Games & activities** — suggest and upvote games, host builds a scheduled lineup
- **Expense splitting** — log a shared cost, it splits evenly (in cents, no rounding drift) across everyone RSVP'd "going," each guest can mark their share paid
- **Dashboard** — one overview screen summarizing all of the above

## Tech stack

| Layer | Choice |
|---|---|
| Framework | [Next.js](https://nextjs.org) 16 (App Router, TypeScript) |
| Styling | Tailwind CSS |
| ORM | [Prisma](https://www.prisma.io) 5 |
| Database | SQLite (local file, zero setup) |
| Auth | None — signed host/guest tokens in the URL instead |

## Getting started

**Prerequisites:** Node.js 20+ (this project was built against Node 24 via [nvm](https://github.com/nvm-sh/nvm)).

```bash
# install dependencies
npm install

# set up your local env file
cp .env.example .env

# create the local SQLite database and apply migrations
npx prisma migrate dev

# start the dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000), click **Plan a party**, and you'll land on your own host link with a guest link ready to copy and share.

Other useful commands:

```bash
npm run build      # production build
npm run lint        # eslint
npx prisma studio    # browse the local database in a GUI
```

## How access works

There are two roles and no passwords:

- **Host** — whoever created the event. Holds a `?host=<token>` link that unlocks finalizing the date, locking the theme, building the games lineup, and adding date options.
- **Guest** — anyone with the `?guest=<token>` link. Can vote, RSVP, claim food, suggest themes/games, and log expenses.

Each browser remembers which token it opened an event with in `localStorage`, plus a random guest ID used to attribute votes, claims, and RSVPs to "you" across visits. Opening the guest link in the same browser where you're already the host will still show the host view — use a private/incognito window to test the guest experience for real.

## Project structure

```
prisma/
  schema.prisma          # data model — Event, DateOption/Vote, Guest, FoodItem,
                          # ThemeOption/Vote, Game/Vote, Expense/Split
  migrations/

src/
  app/
    page.tsx              # landing page
    new/page.tsx           # create-event form
    e/[id]/
      page.tsx              # event shell — identity, header, tab switching
      OverviewTab.tsx        # dashboard summary
      DateTab.tsx             # date poll + host finalize
      GuestsTab.tsx            # RSVP form + guest list
      FoodTab.tsx               # potluck board
      ThemeTab.tsx               # theme suggest/vote/finalize
      GamesTab.tsx                # game suggest/vote/schedule
      ExpensesTab.tsx              # expense log + splits
    api/events/                    # REST endpoints backing all of the above

  lib/
    prisma.ts             # Prisma client singleton
    useIdentity.ts          # localStorage-backed host/guest identity hook
    auth.ts                   # token → role (host/guest) resolution
    types.ts                    # shared API response types
```

## Known limitations

This is a deliberately scoped MVP+V2 build, not a finished product:

- **No live sync.** If a guest votes or claims a dish, other open tabs won't reflect it until refreshed.
- **Shared guest token, not per-person auth.** Anyone with the guest link can act as any `guestId` — there's no cryptographic binding between a browser and its identity beyond a client-generated UUID. Acceptable for a no-account planning tool among people who trust each other; not a security boundary.
- **Expense balances are "owed to the pot," not peer-to-peer.** The outstanding amount shown per guest is their unpaid share across all expenses, not a fully netted "who owes whom" graph.
- **No email reminders or account merging.** Both were scoped out of this build — see the original design doc for how they'd fit in.
