-- ProcessGraph Roadmap — initial schema.
-- Enums, tables, indexes, RLS for the full data model. Most tables are scaffolded
-- here so RLS policies are in place before subsequent slices wire up auth.

-- =============================================================================
-- Extensions
-- =============================================================================
create extension if not exists "uuid-ossp";
create extension if not exists "pgcrypto";

-- =============================================================================
-- Enums
-- =============================================================================
create type roadmap_category as enum (
  'backend',
  'multi_tenancy',
  'processes',
  'experiments',
  'frontend',
  'org_people_tools',
  'documentation',
  'feedback_loops'
);

create type roadmap_status as enum (
  'under_consideration',
  'planned',
  'in_progress',
  'shipped',
  'archived'
);

create type roadmap_priority as enum ('critical', 'high', 'medium', 'low');

create type roadmap_effort as enum ('xs', 's', 'm', 'l', 'xl');

create type item_type as enum ('sprint', 'feature', 'cleanup');

create type feature_request_status as enum ('pending', 'approved', 'merged', 'archived');

-- =============================================================================
-- user_profiles — extends auth.users with display info + admin flag
-- =============================================================================
create table public.user_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '',
  avatar_url text,
  is_admin boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index user_profiles_is_admin_idx on public.user_profiles(is_admin) where is_admin = true;

-- Auto-create a profile when a user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  derived_name text;
begin
  derived_name := coalesce(
    new.raw_user_meta_data->>'full_name',
    new.raw_user_meta_data->>'name',
    new.raw_user_meta_data->>'user_name',
    split_part(coalesce(new.email, ''), '@', 1),
    'Anonymous'
  );

  insert into public.user_profiles (id, display_name, avatar_url)
  values (
    new.id,
    derived_name,
    new.raw_user_meta_data->>'avatar_url'
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- =============================================================================
-- roadmap_items
-- =============================================================================
create table public.roadmap_items (
  id uuid primary key default uuid_generate_v4(),
  slug text not null unique,
  title text not null,
  description text not null default '',
  category roadmap_category not null,
  type item_type,
  status roadmap_status not null default 'planned',
  priority roadmap_priority not null default 'medium',
  effort roadmap_effort,
  target_quarter text,
  sort_order integer not null default 0,
  admin_notes text,
  dependency_notes text,
  shipped_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index roadmap_items_status_sort_idx on public.roadmap_items(status, sort_order);
create index roadmap_items_category_status_idx on public.roadmap_items(category, status);
create index roadmap_items_target_quarter_status_idx on public.roadmap_items(target_quarter, status);
create index roadmap_items_shipped_at_idx on public.roadmap_items(shipped_at desc) where status = 'shipped';

-- Maintain updated_at
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger roadmap_items_touch_updated_at
  before update on public.roadmap_items
  for each row execute function public.touch_updated_at();

-- Set shipped_at automatically when status flips to 'shipped'
create or replace function public.set_shipped_at()
returns trigger language plpgsql as $$
begin
  if new.status = 'shipped' and (old.status is distinct from 'shipped') then
    new.shipped_at := now();
  elsif new.status <> 'shipped' then
    new.shipped_at := null;
  end if;
  return new;
end;
$$;

create trigger roadmap_items_shipped_at
  before update on public.roadmap_items
  for each row execute function public.set_shipped_at();

-- =============================================================================
-- item_dependencies (admin-managed, slice 4+)
-- =============================================================================
create table public.item_dependencies (
  id uuid primary key default uuid_generate_v4(),
  item_id uuid not null references public.roadmap_items(id) on delete cascade,
  depends_on_id uuid not null references public.roadmap_items(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique(item_id, depends_on_id),
  check (item_id <> depends_on_id)
);

create index item_dependencies_item_idx on public.item_dependencies(item_id);
create index item_dependencies_depends_on_idx on public.item_dependencies(depends_on_id);

-- =============================================================================
-- votes (slice 3)
-- =============================================================================
create table public.votes (
  id uuid primary key default uuid_generate_v4(),
  item_id uuid not null references public.roadmap_items(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique(item_id, user_id)
);

create index votes_item_idx on public.votes(item_id);

-- =============================================================================
-- comments (slice 3)
-- =============================================================================
create table public.comments (
  id uuid primary key default uuid_generate_v4(),
  item_id uuid not null references public.roadmap_items(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  parent_id uuid references public.comments(id) on delete cascade,
  body text not null,
  is_admin boolean not null default false,
  is_pinned boolean not null default false,
  is_hidden boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index comments_item_created_idx on public.comments(item_id, created_at desc);
create index comments_parent_idx on public.comments(parent_id);

create trigger comments_touch_updated_at
  before update on public.comments
  for each row execute function public.touch_updated_at();

-- =============================================================================
-- feature_requests (slice 4)
-- =============================================================================
create table public.feature_requests (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  description text not null default '',
  category roadmap_category,
  status feature_request_status not null default 'pending',
  merged_into_item_id uuid references public.roadmap_items(id) on delete set null,
  admin_response text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index feature_requests_status_created_idx on public.feature_requests(status, created_at desc);
create index feature_requests_user_idx on public.feature_requests(user_id);

create trigger feature_requests_touch_updated_at
  before update on public.feature_requests
  for each row execute function public.touch_updated_at();

-- =============================================================================
-- item_watchers (slice 3)
-- =============================================================================
create table public.item_watchers (
  id uuid primary key default uuid_generate_v4(),
  item_id uuid not null references public.roadmap_items(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique(item_id, user_id)
);

create index item_watchers_user_idx on public.item_watchers(user_id);

-- =============================================================================
-- Helper: is_admin(uid) — used by RLS policies
-- =============================================================================
create or replace function public.is_admin(uid uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce((select up.is_admin from public.user_profiles up where up.id = uid), false);
$$;

-- =============================================================================
-- Row Level Security
-- =============================================================================
alter table public.user_profiles enable row level security;
alter table public.roadmap_items enable row level security;
alter table public.item_dependencies enable row level security;
alter table public.votes enable row level security;
alter table public.comments enable row level security;
alter table public.feature_requests enable row level security;
alter table public.item_watchers enable row level security;

-- user_profiles: anyone can read profiles (display names on comments). Users update their own.
create policy "user_profiles read all"
  on public.user_profiles for select
  using (true);

create policy "user_profiles update self"
  on public.user_profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

create policy "user_profiles admin update any"
  on public.user_profiles for update
  using (public.is_admin(auth.uid()))
  with check (public.is_admin(auth.uid()));

-- roadmap_items: public read for non-archived. Admin writes.
create policy "roadmap_items public read"
  on public.roadmap_items for select
  using (status <> 'archived');

create policy "roadmap_items admin read all"
  on public.roadmap_items for select
  using (public.is_admin(auth.uid()));

create policy "roadmap_items admin insert"
  on public.roadmap_items for insert
  with check (public.is_admin(auth.uid()));

create policy "roadmap_items admin update"
  on public.roadmap_items for update
  using (public.is_admin(auth.uid()))
  with check (public.is_admin(auth.uid()));

create policy "roadmap_items admin delete"
  on public.roadmap_items for delete
  using (public.is_admin(auth.uid()));

-- item_dependencies: public read, admin write.
create policy "item_dependencies public read"
  on public.item_dependencies for select
  using (true);

create policy "item_dependencies admin write"
  on public.item_dependencies for all
  using (public.is_admin(auth.uid()))
  with check (public.is_admin(auth.uid()));

-- votes: authenticated users insert/delete own. Public read (counts).
create policy "votes public read"
  on public.votes for select
  using (true);

create policy "votes insert self"
  on public.votes for insert
  with check (auth.uid() = user_id);

create policy "votes delete self"
  on public.votes for delete
  using (auth.uid() = user_id);

-- comments: authenticated users insert. Users update/delete own. Admin can update any.
create policy "comments public read"
  on public.comments for select
  using (is_hidden = false or public.is_admin(auth.uid()));

create policy "comments insert authenticated"
  on public.comments for insert
  with check (auth.uid() = user_id);

create policy "comments update self"
  on public.comments for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "comments admin update any"
  on public.comments for update
  using (public.is_admin(auth.uid()))
  with check (public.is_admin(auth.uid()));

create policy "comments delete self"
  on public.comments for delete
  using (auth.uid() = user_id);

create policy "comments admin delete any"
  on public.comments for delete
  using (public.is_admin(auth.uid()));

-- feature_requests: users insert + read own. Admins read all + update.
create policy "feature_requests insert self"
  on public.feature_requests for insert
  with check (auth.uid() = user_id);

create policy "feature_requests read own"
  on public.feature_requests for select
  using (auth.uid() = user_id);

create policy "feature_requests admin read all"
  on public.feature_requests for select
  using (public.is_admin(auth.uid()));

create policy "feature_requests admin update"
  on public.feature_requests for update
  using (public.is_admin(auth.uid()))
  with check (public.is_admin(auth.uid()));

-- item_watchers: users manage own.
create policy "item_watchers read own"
  on public.item_watchers for select
  using (auth.uid() = user_id);

create policy "item_watchers insert self"
  on public.item_watchers for insert
  with check (auth.uid() = user_id);

create policy "item_watchers delete self"
  on public.item_watchers for delete
  using (auth.uid() = user_id);

-- =============================================================================
-- Database functions for views (slice 1+)
-- =============================================================================

-- Returns roadmap items joined with vote and comment counts, filtered to non-archived.
create or replace function public.get_items_with_counts()
returns table (
  id uuid,
  slug text,
  title text,
  description text,
  category roadmap_category,
  type item_type,
  status roadmap_status,
  priority roadmap_priority,
  effort roadmap_effort,
  target_quarter text,
  sort_order integer,
  admin_notes text,
  dependency_notes text,
  shipped_at timestamptz,
  created_at timestamptz,
  updated_at timestamptz,
  vote_count bigint,
  comment_count bigint
)
language sql
stable
security definer
set search_path = public
as $$
  select
    i.id,
    i.slug,
    i.title,
    i.description,
    i.category,
    i.type,
    i.status,
    i.priority,
    i.effort,
    i.target_quarter,
    i.sort_order,
    i.admin_notes,
    i.dependency_notes,
    i.shipped_at,
    i.created_at,
    i.updated_at,
    coalesce(v.cnt, 0) as vote_count,
    coalesce(c.cnt, 0) as comment_count
  from public.roadmap_items i
  left join (
    select item_id, count(*)::bigint as cnt from public.votes group by item_id
  ) v on v.item_id = i.id
  left join (
    select item_id, count(*)::bigint as cnt from public.comments
    where is_hidden = false
    group by item_id
  ) c on c.item_id = i.id
  where i.status <> 'archived';
$$;

grant execute on function public.get_items_with_counts() to anon, authenticated;

-- Toggle vote — wired up in slice 3 from the UI.
create or replace function public.toggle_vote(p_item_id uuid)
returns bigint
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user uuid := auth.uid();
  v_existing uuid;
  v_count bigint;
begin
  if v_user is null then
    raise exception 'Authentication required';
  end if;

  select id into v_existing from public.votes where item_id = p_item_id and user_id = v_user;

  if v_existing is null then
    insert into public.votes (item_id, user_id) values (p_item_id, v_user);
  else
    delete from public.votes where id = v_existing;
  end if;

  select count(*)::bigint into v_count from public.votes where item_id = p_item_id;
  return v_count;
end;
$$;

grant execute on function public.toggle_vote(uuid) to authenticated;
