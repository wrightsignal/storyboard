-- Slice 5: notifications outbox + rate limiting

-- =============================================================================
-- Notification preferences (global per-user opt-out)
-- =============================================================================
alter table public.user_profiles
  add column if not exists email_notifications_enabled boolean not null default true;

-- =============================================================================
-- Notifications outbox
-- Stores queued emails to send. A separate worker drains the queue.
-- =============================================================================
create type notification_kind as enum (
  'status_change',
  'admin_note',
  'comment_reply'
);

create table public.notifications_outbox (
  id uuid primary key default uuid_generate_v4(),
  recipient_user_id uuid not null references auth.users(id) on delete cascade,
  kind notification_kind not null,
  item_id uuid references public.roadmap_items(id) on delete cascade,
  comment_id uuid references public.comments(id) on delete cascade,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  sent_at timestamptz,
  error text,
  attempt_count integer not null default 0
);

create index notifications_outbox_unsent_idx
  on public.notifications_outbox (created_at)
  where sent_at is null;

create index notifications_outbox_recipient_idx
  on public.notifications_outbox (recipient_user_id);

-- Outbox is server-only — no client read or write
alter table public.notifications_outbox enable row level security;

-- =============================================================================
-- Triggers that enqueue notifications
-- =============================================================================

-- 1. When an item status changes, notify all watchers (except the editor).
create or replace function public.enqueue_status_change_notifications()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if old.status is distinct from new.status then
    insert into public.notifications_outbox (recipient_user_id, kind, item_id, payload)
    select
      w.user_id,
      'status_change'::notification_kind,
      new.id,
      jsonb_build_object(
        'old_status', old.status,
        'new_status', new.status,
        'title', new.title,
        'slug', new.slug
      )
    from public.item_watchers w
    join public.user_profiles up on up.id = w.user_id
    where w.item_id = new.id
      and up.email_notifications_enabled = true;
  end if;
  return new;
end;
$$;

create trigger roadmap_items_notify_status_change
  after update of status on public.roadmap_items
  for each row execute function public.enqueue_status_change_notifications();

-- 2. When admin_notes is set/changed, notify watchers.
create or replace function public.enqueue_admin_note_notifications()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if (old.admin_notes is distinct from new.admin_notes)
     and new.admin_notes is not null
     and length(trim(new.admin_notes)) > 0 then
    insert into public.notifications_outbox (recipient_user_id, kind, item_id, payload)
    select
      w.user_id,
      'admin_note'::notification_kind,
      new.id,
      jsonb_build_object(
        'title', new.title,
        'slug', new.slug,
        'note', new.admin_notes
      )
    from public.item_watchers w
    join public.user_profiles up on up.id = w.user_id
    where w.item_id = new.id
      and up.email_notifications_enabled = true;
  end if;
  return new;
end;
$$;

create trigger roadmap_items_notify_admin_note
  after update of admin_notes on public.roadmap_items
  for each row execute function public.enqueue_admin_note_notifications();

-- 3. When a comment reply is posted, notify the parent comment's author.
create or replace function public.enqueue_comment_reply_notification()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_parent_user uuid;
  v_item record;
begin
  if new.parent_id is null then
    return new;
  end if;

  select user_id into v_parent_user from public.comments where id = new.parent_id;

  -- Don't notify yourself when replying to your own comment
  if v_parent_user is null or v_parent_user = new.user_id then
    return new;
  end if;

  -- Skip if recipient has notifications disabled
  if not exists (
    select 1 from public.user_profiles
    where id = v_parent_user and email_notifications_enabled = true
  ) then
    return new;
  end if;

  select id, slug, title into v_item from public.roadmap_items where id = new.item_id;

  insert into public.notifications_outbox (recipient_user_id, kind, item_id, comment_id, payload)
  values (
    v_parent_user,
    'comment_reply',
    new.item_id,
    new.id,
    jsonb_build_object(
      'item_title', v_item.title,
      'item_slug', v_item.slug,
      'reply_body', new.body
    )
  );

  return new;
end;
$$;

create trigger comments_notify_reply
  after insert on public.comments
  for each row execute function public.enqueue_comment_reply_notification();

-- =============================================================================
-- Rate limiting: per-user counters keyed by action and time window
-- =============================================================================
create table public.rate_limits (
  user_id uuid not null references auth.users(id) on delete cascade,
  action text not null,
  window_start timestamptz not null,
  count integer not null default 0,
  primary key (user_id, action, window_start)
);

create index rate_limits_window_idx on public.rate_limits(window_start);

alter table public.rate_limits enable row level security;
-- No client policies — only the service role / SECURITY DEFINER functions write.

-- Increments the user's counter for `action` within a 1-minute window.
-- Returns the new count. Caller checks against a per-action cap.
create or replace function public.bump_rate_limit(p_action text)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user uuid := auth.uid();
  v_window timestamptz := date_trunc('minute', now());
  v_count integer;
begin
  if v_user is null then
    raise exception 'Authentication required';
  end if;

  insert into public.rate_limits (user_id, action, window_start, count)
  values (v_user, p_action, v_window, 1)
  on conflict (user_id, action, window_start)
    do update set count = public.rate_limits.count + 1
  returning count into v_count;

  return v_count;
end;
$$;

grant execute on function public.bump_rate_limit(text) to authenticated;

-- Periodic cleanup helper — drop counters older than 1 hour.
create or replace function public.prune_rate_limits()
returns void
language sql
as $$
  delete from public.rate_limits where window_start < now() - interval '1 hour';
$$;
