# ProcessGraph Roadmap

A public roadmap for ProcessGraph — built with Next.js 14 and Supabase, dressed in [Frew Works](https://frew.works) visual language.

## Stack

- **Framework:** Next.js 14 (App Router) + TypeScript
- **Styling:** Tailwind CSS, JetBrains Mono + Geist + Georgia per Frew Works brand
- **Database:** Supabase (Postgres + Auth + RLS + real-time)
- **Hosting:** Vercel
- **Email:** Resend (slice 5)

## Getting started

```bash
# 1. Install
npm install

# 2. Configure env
cp .env.example .env.local
# fill in Supabase project URL + anon key + service role key
# also fill in SUPABASE_DB_URL (Settings -> Database -> Connection string -> "Transaction" pooler)

# 3. Apply schema and seed data (one-time)
npm run db:push   # runs every SQL file under supabase/migrations/
npm run seed      # upserts the 36 backlog items

# 4. Run dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Project layout

```
src/
  app/                Next.js App Router routes
    layout.tsx        Global layout (header + footer)
    page.tsx          Roadmap home (kanban view)
    globals.css       Brand tokens + base styles
  components/         Reusable UI components
  lib/                Server/client helpers (env, supabase clients)
supabase/
  config.toml         Local Supabase config
  migrations/         SQL migrations (slice 1+)
scripts/
  seed.ts             Idempotent seed script (slice 1+)
seed/
  items.ts            Source-of-truth backlog data
.github/workflows/
  ci.yml              Lint + typecheck + build on PR
```

## Build slices

This codebase is built in six thin vertical slices. The active plan lives in [.cursor/plans/](.cursor/plans/).

| Slice | Goal |
| --- | --- |
| 0 | Branded Next.js shell deployed to Vercel |
| 1 | Schema + 36-item seed + read-only kanban |
| 2 | Timeline + grouped list + detail page + filters |
| 3 | Auth + voting + commenting + watching + real-time |
| 4 | Feature requests + admin panel |
| 5 | Notifications + rate limiting + a11y + launch |

## Brand

This product applies the Frew Works visual system. See [.claude/brand.md](.claude/brand.md) for the authoritative reference.

- Background: `#F5F5F4` Off-White
- Body type: Geist (regular)
- Headings/nav/labels: JetBrains Mono
- H1: Georgia italic bold (rare, reserved for page titles)
- Status colors as left-border accents on light chips, never filled backgrounds

## Admin bootstrap (slice 4+)

After a user signs up, promote them to admin via SQL:

```sql
update public.user_profiles
set is_admin = true
where id = (select id from auth.users where email = 'you@frew.works');
```

## Deployment

The app deploys to Vercel. Required env vars on Vercel:

- `NEXT_PUBLIC_SITE_URL`
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` (Production environment only)
- `RESEND_API_KEY` (slice 5+)
- `RESEND_FROM_EMAIL` (slice 5+)
