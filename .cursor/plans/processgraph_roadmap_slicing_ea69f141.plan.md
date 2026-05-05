---
name: processgraph roadmap slicing
overview: Build the ProcessGraph public roadmap (Next.js 14 + Supabase) by slicing into six thin vertical cuts that each deploy to a public URL, dressed in Frew Works visual language. First deploy lands in 2-3 days as a public, read-only kanban; subsequent slices layer in views, auth, voting/commenting, admin tooling, and notifications.
todos:
  - id: slice-0
    content: "Slice 0: Scaffold Next.js + Tailwind + Supabase + Vercel; load Frew Works brand tokens; deploy empty branded shell"
    status: completed
  - id: slice-1
    content: "Slice 1: Migrations for full schema + RLS; seed 36 backlog items; ship public read-only kanban"
    status: completed
  - id: slice-2
    content: "Slice 2: Timeline + grouped list views; filter bar; item detail page; Recently Shipped strip; SEO"
    status: completed
  - id: slice-3
    content: "Slice 3: Supabase Auth (email + Google + GitHub); voting; threaded comments; watch; real-time subscriptions"
    status: completed
  - id: slice-4
    content: "Slice 4: Feature request form; /admin item CRUD, request triage, comment moderation, dashboard; admin bootstrap docs"
    status: completed
  - id: slice-5
    content: "Slice 5: Resend notifications; rate limiting; OG images; a11y/mobile audit; custom domain; public launch"
    status: in_progress
isProject: false
---

# ProcessGraph Roadmap — Build Plan

## Decisions locked in this round
- **Brand:** Frew Works visual language (off-white `#F5F5F4` bg, JetBrains Mono headings, Geist body, Georgia italic for H1, narrow layout, status colors per [.claude/brand.md](.claude/brand.md)). Product name remains "ProcessGraph Roadmap."
- **Slicing:** Six thin vertical slices, each deployable. Replaces the PRD's 5 weekly phases.
- **Infra:** New Supabase project + new Vercel project, both wired up in slice 0.

## Defaults I'm assuming (override at plan approval if any are wrong)
- **OAuth:** Email magic link + Google + GitHub. Microsoft deferred (PRD §14, item 8).
- **Email provider:** Resend, called from a Next.js Route Handler (simpler than Supabase Edge Functions for v1).
- **Real-time:** Ship in slice 3 alongside auth/voting (cheap once Supabase client is wired).
- **Analytics:** None for v1. Plausible can land in slice 5 if desired.
- **Comment threading:** One level (PRD recommendation).
- **Feature request voting:** Only after promotion to roadmap item. Pending requests are admin-only.
- **Changelog:** Inline "Recently Shipped" section on home for v1; standalone `/changelog` deferred.
- **Seed quirks:**
  - Include all **36** spreadsheet rows (PRD says "35+", spreadsheet has 36; row 36 is the low-priority "Cleanup: Process Page UX").
  - Make `effort` **nullable** to accommodate item 34's `TBD` value (no enum change required).
  - **Skip dependency edges at seed time.** The freeform `Dependencies` column references concepts not in the seed list (e.g., "graph database", "data extraction improvements"). Capture the raw text into a `dependency_notes text` column on `roadmap_items` so admins can review and wire real dependency edges later in the UI.
  - Add a `type` column (`sprint | feature | cleanup`) to preserve the spreadsheet's `Type` field for future filtering.
  - Initial status rule per PRD: `Critical` priority → `under_consideration`, others → `planned`. Kanban will look lopsided on day one; that's honest.
  - Slug strategy: `slugify(title)`, append a 4-char hash on collision. Stored as a unique column.
- **Admin bootstrap:** A documented SQL snippet flips `user_profiles.is_admin = true` for the founding admin email. No self-service.

## Stack
- Next.js 14 (App Router) + TypeScript + Tailwind
- Supabase (Postgres + Auth + RLS + real-time) via `@supabase/ssr`
- Vercel hosting + preview deployments
- `react-markdown` + `rehype-sanitize` for safe markdown rendering
- `zod` for input validation, `lucide-react` for outline icons (per brand)
- Resend for email (slice 5)

## Slice-by-slice cuts

### Slice 0 — Scaffold & brand foundation (~half day)
**Goal:** A deployed, empty-but-branded Next.js shell at a Vercel preview URL.
- `npx create-next-app@latest` with TS + Tailwind + App Router + ESLint
- `tailwind.config.ts` extended with Frew Works tokens (`--color-bg`, `--color-accent`, status colors), font families, max-width `720px` content / `1440px` shell
- Global layout: off-white bg, JetBrains Mono nav (uppercase, letter-spaced), Geist body, Georgia italic H1 helper
- Header component with FW Aircraft Moonmark placeholder + "ProcessGraph Roadmap" wordmark
- Supabase project created; `.env.local` + Vercel env vars wired (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`)
- Supabase CLI initialized for migrations (`supabase/migrations/`)
- GitHub Actions: typecheck + lint + build on PR
- Deploy to Vercel; confirm preview URL renders

**Exit:** Public URL renders an empty branded shell. No data yet.

### Slice 1 — Schema, seed, read-only kanban (~1-2 days)
**Goal:** All 36 backlog items live on a public kanban board.
- Migration: enums (`roadmap_category`, `roadmap_status`, `roadmap_priority`, `roadmap_effort`, `item_type`), `roadmap_items`, `user_profiles`, plus indexes on `(status, sort_order)`, `(category, status)`, `(target_quarter, status)`. Other tables (votes, comments, etc.) created here too so RLS scaffolding is in place.
- RLS: public `select` on non-archived `roadmap_items` only; everything else locked down.
- Seed script (`scripts/seed.ts`) reads from `seed/items.ts` (the 36 rows transcribed from the spreadsheet) and upserts by `slug`. Idempotent.
- Kanban page at `/`: 4 columns (`Under Consideration | Planned | In Progress | Shipped`), cards show title, category badge, vote count placeholder, comment count placeholder. Sorted by `created_at` desc within column for now.
- Status badge component using brand status colors (Forest / Ochre / Crimson / Graphite / System Blue) with left-border accent + text label per brand rules.

**Exit:** `roadmap.<vercel>.app` shows all 36 seeded items in a kanban with badges. No interactivity, no auth.

### Slice 2 — Three views, filters, detail page (~2-3 days)
**Goal:** A complete read-only roadmap product.
- Timeline view: quarters across X axis (`Q3 2026 | Q4 2026 | Q1 2027 | Future`). Items group into "Future" if `target_quarter` is null.
- Grouped list view: collapsible category sections, sorted by status then `created_at`.
- View toggle in header, persisted via `?view=` URL param + cookie fallback.
- Filter bar (sticky on scroll): multi-select category, status, priority + free-text search using Postgres `ilike` over `title` and `description`.
- Detail page at `/item/[slug]`: header with all badges, markdown-rendered description, dependencies as linked chips (empty for now), admin notes section, comment placeholder ("Sign in to discuss"). SSR with metadata for SEO.
- Home page "Recently Shipped" strip: last 10 items where `status = 'shipped'`, ordered by `shipped_at`. Empty state on day one.

**Exit:** All three views work, filters work, every item has a detail page. Roadmap feels complete as a read-only product.

### Slice 3 — Auth, voting, commenting, watching, real-time (~3-4 days)
**Goal:** Authenticated users can vote, comment, and watch.
- Supabase Auth setup: email magic link, Google OAuth, GitHub OAuth.
- `auth.users` insert trigger creates a `user_profiles` row (display name from OAuth provider or email prefix).
- `@supabase/ssr` server/client helpers + middleware for session refresh.
- Login page at `/login` with three buttons + email input. Post-login redirect to `?next=` URL.
- Voting: DB function `toggle_vote(item_id uuid)` runs in a transaction, returns new count. UI is a single button on cards + detail header.
- Commenting: `comments` table writable by authenticated users via RLS; one-level threading via `parent_id`. Markdown rendered through `rehype-sanitize` (no raw HTML).
- Watching: `item_watchers` insert/delete from a "Watch" toggle on the detail page.
- Real-time: subscribe to `votes` and `comments` channels on detail page + home page so vote/comment counts update without refresh.
- User-profile dropdown in header (display name, avatar, sign out).

**Exit:** A user can sign in, vote, comment, and watch. Counts update live across tabs. RLS enforced.

### Slice 4 — Feature requests + admin panel (~3-4 days)
**Goal:** Founding team manages the full lifecycle from a `/admin` UI.
- `/request` form (title 120 chars, description 2000 chars, optional category). Authenticated only.
- Admin middleware: `user_profiles.is_admin = true` required for `/admin/*` routes.
- `/admin/items`: table view with inline edit + drawer for full edit. Create new item. Bulk status update (multi-select rows + status dropdown). Archive (soft delete).
- `/admin/requests`: triage queue. Actions: **approve & promote** (creates roadmap item, status `under_consideration`, copies title/description/category), **merge** (link `merged_into_item_id`, transfer any pending votes once we add request voting), **archive** (with optional response), **respond** (write admin reply visible to submitter).
- `/admin/comments`: list of recent comments across items. Pin, hide (sets `is_hidden = true`; UI shows "removed by moderator"), respond with admin badge.
- `/admin` dashboard: vote totals by item, request volume by week (simple `count() group by date_trunc('week')`), top categories, recent activity feed. No charts library — Tailwind tables + sparkline-style bars built from divs.
- Documented SQL to bootstrap first admin: `update user_profiles set is_admin = true where id = (select id from auth.users where email = 'you@frew.works');`

**Exit:** Full admin lifecycle works. Feature requests flow submit → triage → roadmap item.

### Slice 5 — Notifications, polish, public launch (~2-3 days)
**Goal:** Production-ready public launch.
- Resend integration via Next.js Route Handler. Triggers via Postgres `NOTIFY` + a small worker, **or** simpler: a Supabase database trigger calls a Next.js webhook on relevant inserts/updates. Decision in slice — recommend the webhook approach for simplicity.
- Email events: status change on watched item, admin note on watched item, reply to your comment.
- Email templates (plain HTML, brand-aligned, plain-text fallback). Unsubscribe link on every email writes to a per-user notification preference.
- Rate limiting: Vercel edge middleware throttles `/api/vote`, `/api/comment`, `/api/request` per-IP and per-user. Supabase RLS adds a per-user comment cooldown.
- Markdown safety pass: `rehype-sanitize` whitelist verified. Honeypot field on request form.
- Loading skeletons, empty states, error boundaries on every page.
- Open Graph image (Next.js `opengraph-image.tsx` route generates a branded card per item).
- Accessibility pass: keyboard nav, focus rings, screen reader labels, contrast verified per brand status colors.
- Mobile audit on all three views (kanban becomes vertical stacked columns under 768px).
- Custom domain configuration (subdomain vs path decision goes here — defaulting to `roadmap.processgraph.ai` unless told otherwise).
- Disclaimer footer: "Items on this roadmap are intentions, not commitments."

**Exit:** Live at `roadmap.processgraph.ai`. Mobile-friendly. Rate-limited. Notifying watchers.

## Risk register
- **Real-time chattiness.** Vote spam could trigger noisy subscriptions. Mitigation: throttle votes server-side, debounce client subscriptions to 250ms.
- **Markdown XSS.** Strict `rehype-sanitize` whitelist + no raw HTML. Add tests in slice 5.
- **Admin bootstrap.** First admin must be flipped manually via SQL. Document the snippet in [README.md](README.md) and mention it in slice 4 PR.
- **Seed drift.** Spreadsheet is the source of truth today. After seed runs once, the admin UI becomes the source of truth — running seed again only updates by `slug` match. Document this clearly to avoid surprise.
- **Brand fit.** ProcessGraph is "calm authority + technical credibility" (Frew Works) — should align fine. If ProcessGraph later wants its own visual identity, slice 0 brand tokens are centralized in one Tailwind config so swap is mechanical.

## Open items still parked
From PRD §14, these stay parked until we hit slice 5 (or until you raise them):
- Subdomain vs path
- Anonymous viewing analytics (PostHog)
- Roadmap embed (iframe / web component)
- Daily digest email (vs immediate)
- Microsoft OAuth (enterprise Azure AD)
- Standalone `/changelog` page

## Suggested cadence
- Slice 0–1 in week 1 (deploy a public read-only kanban by Friday).
- Slices 2–3 in week 2-3.
- Slice 4 in week 4.
- Slice 5 in week 5 (matches PRD's 5-week ambition while shipping public value continuously).