# ProcessGraph Roadmap

A public roadmap for ProcessGraph — built with Next.js 14 and Supabase, dressed in [Frew Works](https://frew.works) visual language.

## Stack

- **Framework:** Next.js 14 (App Router) + TypeScript
- **Styling:** Tailwind CSS, JetBrains Mono + Geist + Georgia per Frew Works brand
- **Database:** Supabase (Postgres + Auth + RLS + real-time)
- **Hosting:** Vercel
- **Email:** Resend
- **Markdown:** `react-markdown` + `rehype-sanitize` (no raw HTML)

## Local development

```bash
# 1. Install
npm install

# 2. Configure env
cp .env.example .env.local
# fill in Supabase project URL + anon key + service role key
# also fill in SUPABASE_DB_URL (Settings -> Database -> Connection string -> "Transaction" pooler)

# 3. Apply schema (one-time)
npm run db:push      # runs every SQL file under supabase/migrations/

# 4. Seed the 36 backlog items
npm run seed

# 5. Run dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Project layout

```
src/
  app/                Next.js App Router routes
    page.tsx          Roadmap home (kanban / timeline / list views)
    item/[slug]/      Item detail + threaded discussion
    request/          Submit a feature request
    login/            Sign in (email + Google + GitHub)
    admin/            Admin panel (item CRUD, request triage, moderation)
    account/          User notification preferences
    api/              Route handlers (rate-limit, notifications/dispatch)
    auth/             OAuth + magic link callbacks, signout
    changelog/        Recently shipped items
    sitemap.ts        Dynamic sitemap
    robots.ts         robots.txt
    opengraph-image.tsx  Branded OG card for the home
  components/
    badges.tsx        Status / category / priority / effort badges
    kanban-board.tsx, timeline-view.tsx, list-view.tsx
    item-card.tsx
    filter-bar.tsx, view-toggle.tsx
    vote-button.tsx, watch-button.tsx
    comments/         Threaded comment UI
    auth/             Login form, user menu
    admin/            Items table, requests list, comments moderation, item form
    account/          Notification preferences form
    markdown.tsx      Sanitized markdown renderer
    site-header.tsx, site-footer.tsx
  lib/
    supabase/         Server, browser, public, and admin clients + types
    auth.ts           getSessionUser
    queries.ts        Server-side data fetchers
    filters.ts        URL <-> filter state
    rate-limit.ts     bumpRateLimit / enforceRateLimit
    notifications.ts  Email rendering + Resend helpers
    labels.ts         Display labels for enums
    slug.ts           Slug generation
    env.ts            Centralized env reader
  middleware.ts       Supabase auth session refresh
supabase/
  config.toml         Local Supabase config
  migrations/         SQL migrations
scripts/
  db-push.ts          Applies migrations via SUPABASE_DB_URL
  seed.ts             Idempotent seed
seed/
  items.ts            Source-of-truth backlog data (36 items)
.github/workflows/
  ci.yml              Lint + typecheck + build on PR
vercel.json           Cron schedule for /api/notifications/dispatch
```

## Build slices

The codebase was built in six thin vertical slices, each independently deployable:

| Slice | Goal | Status |
| --- | --- | --- |
| 0 | Branded Next.js shell | done |
| 1 | Schema + 36-item seed + read-only kanban | done |
| 2 | Timeline + grouped list + detail page + filters | done |
| 3 | Auth + voting + commenting + watching + real-time | done |
| 4 | Feature requests + admin panel | done |
| 5 | Notifications + rate limiting + a11y + launch | done |

## Brand

This product applies the Frew Works visual system. See [.claude/brand.md](.claude/brand.md) for the authoritative reference.

- Background: `#F5F5F4` Off-White
- Body: Geist (regular)
- Headings/nav/labels: JetBrains Mono
- H1: Georgia italic bold (rare, page titles only)
- Status colors as left-border accents on light chips

## Admin bootstrap

After a user signs up (any auth method), promote them to admin by running this SQL against your Supabase database (Studio → SQL Editor):

```sql
update public.user_profiles
set is_admin = true
where id = (select id from auth.users where email = 'you@frew.works');
```

The `/admin` route is gated by middleware checking `user_profiles.is_admin`.

## Notifications

Notifications fire on three triggers, captured in the `notifications_outbox` table by Postgres triggers:

1. An item moves to a new status, and you watch it.
2. The team posts an `admin_note` on an item you watch.
3. Someone replies to your comment.

Emails are sent by hitting `/api/notifications/dispatch`, which drains the outbox and sends via Resend. The route is wired up to a Vercel Cron (every minute) via [vercel.json](vercel.json).

Required env:

- `RESEND_API_KEY`
- `RESEND_FROM_EMAIL` (e.g. `Roadmap <noreply@processgraph.ai>`)
- `NOTIFICATIONS_DISPATCH_SECRET` (must match Vercel's `CRON_SECRET` if using cron)

Users opt out at `/account/notifications`.

## Rate limiting

Per-user, per-action counters live in the `rate_limits` table. Caps are defined in [src/lib/rate-limit.ts](src/lib/rate-limit.ts):

- `feature_request`: 4/min
- `comment`: 12/min
- `vote`: 60/min
- `watch`: 60/min

The request form calls `/api/rate-limit` before insert. Future slices can extend this to votes and comments.

## Deployment to Vercel

1. Push the repo to GitHub.
2. Import into Vercel; framework auto-detected as Next.js.
3. Set env vars (Production environment):
   - `NEXT_PUBLIC_SITE_URL` — `https://roadmap.processgraph.ai`
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `RESEND_API_KEY`
   - `RESEND_FROM_EMAIL`
   - `CRON_SECRET` and `NOTIFICATIONS_DISPATCH_SECRET` (same value)
4. Add a custom domain (e.g. `roadmap.processgraph.ai`) in Vercel → Domains.
5. In Supabase → Authentication → URL Configuration, add the Vercel URL and the custom domain to `Site URL` and `Additional Redirect URLs`.
6. Configure OAuth providers (Google, GitHub) in Supabase → Authentication → Providers, and add the redirect URL `https://<your-domain>/auth/callback`.
7. Trigger a deploy. Vercel cron runs `/api/notifications/dispatch` every minute.

## Launch checklist

- [ ] Migrations applied (`npm run db:push`)
- [ ] Seed data loaded (`npm run seed`)
- [ ] First admin promoted (SQL snippet above)
- [ ] OAuth providers configured in Supabase (Google, GitHub)
- [ ] Resend domain verified
- [ ] Production env vars set on Vercel
- [ ] Custom domain configured + DNS pointed
- [ ] `NEXT_PUBLIC_SITE_URL` matches the production domain
- [ ] Vercel Cron enabled (verify a test run of `/api/notifications/dispatch`)
- [ ] Manual smoke test: sign up, vote, comment, watch, submit request
- [ ] Manual admin smoke test: edit item, approve a request, hide a comment
- [ ] Lighthouse / a11y pass on home, detail, login pages
