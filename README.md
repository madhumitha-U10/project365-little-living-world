# Project 365 — Little Living World

A personal growth scrapbook with a living dollhouse, journal, skills and habits, memories, monthly planning, rewards and progress reports.

## Run on your laptop

1. Install Node.js 22 or newer from https://nodejs.org.
2. Get a database. Use **one** of these:
   - **Your Lovable project:** copy its Supabase project URL and publishable key.
   - **A new free Supabase project** (https://supabase.com): open SQL Editor, paste all of `new-supabase-setup.sql` and run it once. Then copy the project URL and publishable key from the project's API settings. In Authentication settings, set the Site URL to `http://localhost:8080`.
3. Copy `.env.example` to a new file named `.env.local` and put your URL and key in it. Never commit that file.
4. In a terminal inside this folder:

```sh
npm install
npm run dev
```

5. Open http://localhost:8080 (or the address the terminal prints) and create an account.

On a local computer, sign in with email and password. Google and Lovable sign-in work only on Lovable hosting.

## Build and checks

```sh
npm run build
npm run test
npm run lint
```

The repository uses a Bun lockfile (`bun.lock`). If you use Bun, run `bun install` instead of `npm install`.

## Database

The app uses Supabase authentication, storage, row-level security and the existing database functions. Database schema changes are managed through the connected Lovable project; do not apply or edit migrations manually. The monthly planner, reminder preferences and reward stories rely on the existing `0002_world_upgrade.sql` schema/functions being applied in the connected project.

## Current implementation notes

See [roadmap.md](./roadmap.md) for implemented features and remaining integration work. Reminder preferences currently create in-app notices when the app is opened after the scheduled time; scheduled device push delivery requires a deployed push service and scheduler.
