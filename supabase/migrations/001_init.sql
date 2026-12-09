-- WishlistGPT — full schema (gift lists). One file = the current truth; squashed 2026-12-09 from
-- 001 (Apps SDK / MCP init) + 002 (lists, claims) + 003 (gift_metrics), with the unused
-- follows table and items.category dropped. Product display fields are supplied by the agent.
--
-- Model: a user owns named lists (e.g. one per kid); items belong to a list; each list has at
-- most one active gift link (share); givers claim items so nobody buys the same thing twice.
-- Claims are never shown to the list owner.

-- ---------------------------------------------------------------------------
-- OAuth 2.1 (MCP / Apps SDK)
-- ---------------------------------------------------------------------------

-- Authorization codes (with PKCE + resource/scope binding).
create table if not exists public.oauth_codes (
  code text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  client_id text not null,
  redirect_uri text not null,
  expires_at timestamptz not null,
  used_at timestamptz,
  code_challenge text,
  code_challenge_method text,
  resource text,
  scope text
);

create index if not exists oauth_codes_expires_at_idx on public.oauth_codes (expires_at);
create index if not exists oauth_codes_user_id_idx on public.oauth_codes (user_id);

-- Refresh tokens (hashed).
create table if not exists public.oauth_tokens (
  refresh_token_hash text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  client_id text not null,
  expires_at timestamptz not null,
  revoked_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists oauth_tokens_user_id_idx on public.oauth_tokens (user_id);
create index if not exists oauth_tokens_expires_at_idx on public.oauth_tokens (expires_at);

-- Dynamically-registered clients (RFC 7591) — ChatGPT self-registers here.
create table if not exists public.oauth_clients (
  client_id text primary key,
  client_name text,
  redirect_uris jsonb not null default '[]'::jsonb,
  grant_types jsonb not null default '["authorization_code","refresh_token"]'::jsonb,
  token_endpoint_auth_method text not null default 'none',
  scope text,
  created_at timestamptz not null default now()
);

create index if not exists oauth_clients_created_at_idx on public.oauth_clients (created_at);

-- ---------------------------------------------------------------------------
-- Lists
-- ---------------------------------------------------------------------------

create table if not exists public.lists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  created_at timestamptz not null default now(),
  deleted_at timestamptz
);

create index if not exists lists_user_id_idx on public.lists (user_id);
-- List names are how the agent addresses a list ("add this to Mia's list"), so they must be
-- unique per user among active lists.
create unique index if not exists lists_user_name_active_unique_idx
  on public.lists (user_id, lower(name)) where deleted_at is null;

alter table public.lists enable row level security;

-- ---------------------------------------------------------------------------
-- Items
-- ---------------------------------------------------------------------------

create table if not exists public.items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  list_id uuid not null references public.lists(id) on delete cascade,
  url_original text not null,
  canonical_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  personal_note text,
  deleted_at timestamptz,
  -- personal_note is the owner's note to givers (shown on the gift page).
  -- Product fields supplied by the calling agent. The merchant logo is derived from
  -- merchant_domain on read (not stored). Exact-URL dedup per list via the unique constraint
  -- below (the same product may sit on two kids' lists); semantic dedup is the agent's job.
  image_url text,
  title text,
  merchant_domain text,
  -- The user's chosen variant (attribute -> value, e.g. {"Color":"Black","Size":"US 10"}),
  -- partial/empty when undecided; and a variant-specific buy URL when available.
  options jsonb not null default '{}'::jsonb,
  variant_url text,
  price_amount_minor int,
  currency text,
  price_text text,
  constraint items_list_id_url_original_key unique (list_id, url_original)
);

create index if not exists items_user_id_idx on public.items (user_id);
create index if not exists items_created_at_idx on public.items (created_at desc);
create index if not exists items_user_deleted_created_idx
  on public.items (user_id, deleted_at, created_at desc);
create index if not exists items_list_deleted_created_idx
  on public.items (list_id, deleted_at, created_at desc);

alter table public.items enable row level security;

create policy "items_select_own" on public.items
  for select using (auth.uid() = user_id);
create policy "items_insert_own" on public.items
  for insert with check (auth.uid() = user_id);
create policy "items_update_own" on public.items
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "items_delete_own" on public.items
  for delete using (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- Shares (gift links), one active per list
-- ---------------------------------------------------------------------------

create table if not exists public.shares (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  list_id uuid not null references public.lists(id) on delete cascade,
  created_at timestamptz not null default now(),
  revoked_at timestamptz
);

create index if not exists shares_user_id_idx on public.shares (user_id);
create index if not exists shares_revoked_at_idx on public.shares (revoked_at);
create unique index if not exists shares_list_id_active_unique_idx
  on public.shares (list_id) where revoked_at is null;

-- ---------------------------------------------------------------------------
-- Claims: "I'll get this". One active claim per item.
-- ---------------------------------------------------------------------------

create table if not exists public.claims (
  id uuid primary key default gen_random_uuid(),
  item_id uuid not null references public.items(id) on delete cascade,
  -- What the giver typed ("Grandma Sue"); optional, shown only to other givers.
  claimer_name text,
  -- Hash of a secret held by whoever claimed (a browser cookie, or "user:<id>" for a signed-in
  -- giver via MCP) — lets the same giver undo without an account.
  claimer_key_hash text not null,
  claimer_user_id uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  released_at timestamptz
);

create unique index if not exists claims_item_id_active_unique_idx
  on public.claims (item_id) where released_at is null;

alter table public.claims enable row level security;

-- ---------------------------------------------------------------------------
-- Events (analytics)
-- ---------------------------------------------------------------------------

create table if not exists public.events (
  id bigserial primary key,
  event_name text not null,
  occurred_at timestamptz not null default now(),
  user_id uuid null,
  share_id uuid null,
  client_id text null,
  meta jsonb not null default '{}'::jsonb
);

create index if not exists events_event_name_occurred_at_idx on public.events (event_name, occurred_at);
create index if not exists events_user_id_occurred_at_idx on public.events (user_id, occurred_at);
create index if not exists events_share_id_occurred_at_idx on public.events (share_id, occurred_at);
create index if not exists events_client_id_occurred_at_idx on public.events (client_id, occurred_at);
create unique index if not exists events_uniq_event_name_request_id
  on public.events (event_name, (meta->>'request_id'));

-- ---------------------------------------------------------------------------
-- Feedback
-- ---------------------------------------------------------------------------

create table if not exists public.feedback (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  message text not null,
  created_at timestamptz not null default now(),
  meta jsonb not null default '{}'::jsonb
);

create index if not exists feedback_user_created_at_idx on public.feedback (user_id, created_at desc);

-- ---------------------------------------------------------------------------
-- Profiles
-- ---------------------------------------------------------------------------

create table if not exists public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  preferred_language text not null, -- drives price-formatting locale
  accepted_at timestamptz not null,
  policy_version text not null,
  nickname text not null default 'Nickname',
  avatar_url text, -- uploaded photo (Supabase Storage); else a monogram is derived
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on column public.profiles.nickname is 'Shown to givers as "from <nickname>"; the default placeholder is hidden';

alter table public.profiles enable row level security;

create policy "profiles_select_own" on public.profiles
  for select using (auth.uid() = user_id);
create policy "profiles_insert_own" on public.profiles
  for insert with check (auth.uid() = user_id);
create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "profiles_delete_own" on public.profiles
  for delete using (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- Storage: rehosted product cover images (public bucket).
-- Images are fetched once from the agent-provided URL and stored here so links
-- don't expire. Uploads use the service role (bypasses RLS); public read is
-- served via /storage/v1/object/public/item-images/*.
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public)
values
  ('item-images', 'item-images', true),
  ('avatars', 'avatars', true)
on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- Enable RLS on every public table (Supabase best practice — the anon key can
-- reach any public-schema table via PostgREST, so each one must have the switch
-- on). The tables below intentionally have no policy, which locks them to
-- anon/authenticated; only the service_role key (which bypasses RLS) reads/writes
-- them — exactly how the server uses them.
-- ---------------------------------------------------------------------------
alter table public.oauth_codes   enable row level security;
alter table public.oauth_tokens  enable row level security;
alter table public.oauth_clients enable row level security;
alter table public.shares        enable row level security;
alter table public.lists         enable row level security;
alter table public.claims        enable row level security;
alter table public.events        enable row level security;
alter table public.feedback      enable row level security;

-- ---------------------------------------------------------------------------
-- Roles & grants (Supabase).
-- Server-side code uses the service_role key (bypasses RLS) — it needs table grants.
-- The browser uses anon/authenticated, gated by the RLS policies above, and only on the
-- user-owned tables it touches. oauth_*, lists, shares, claims, events and feedback stay server-only (no anon/
-- authenticated grants) since they have no RLS.
-- ---------------------------------------------------------------------------
grant usage on schema public to anon, authenticated, service_role;

grant all privileges on all tables in schema public to service_role;
grant all privileges on all sequences in schema public to service_role;

grant select, insert, update, delete on public.items to authenticated;
grant select, insert, update, delete on public.profiles to authenticated;

-- ---------------------------------------------------------------------------
-- Daily report numbers (see /api/metrics/daily)
-- ---------------------------------------------------------------------------

create or replace function public.gift_metrics(since timestamptz, internal uuid[])
returns json
language sql
stable
security definer
set search_path = public
as $$
  select json_build_object(
    'new_users', (select count(*) from auth.users u where u.created_at >= since and u.id <> all(internal)),
    'lists', (select count(*) from lists l where l.created_at >= since and l.user_id <> all(internal)),
    'items', (select count(*) from items i where i.created_at >= since and i.user_id <> all(internal)),
    'gift_links', (select count(*) from shares s where s.created_at >= since and s.user_id <> all(internal)),
    'gift_page_views', (
      select count(*) from events e join shares s on s.id = e.share_id
      where e.event_name = 'web.share.page_view' and e.occurred_at >= since and s.user_id <> all(internal)
    ),
    'claims_web', (
      select count(*) from claims c join items i on i.id = c.item_id
      where c.created_at >= since and c.claimer_user_id is null and i.user_id <> all(internal)
    ),
    'claims_chatgpt', (
      select count(*) from claims c join items i on i.id = c.item_id
      where c.created_at >= since and c.claimer_user_id is not null and i.user_id <> all(internal)
    ),
    'owners_with_claims', (
      select count(distinct i.user_id) from claims c join items i on i.id = c.item_id
      where c.created_at >= since and i.user_id <> all(internal)
    ),
    'giver_opens_chatgpt', (
      select count(*) from events e
      where e.event_name = 'mcp.open_gift_list' and e.occurred_at >= since
        and (e.user_id is null or e.user_id <> all(internal))
    )
  );
$$;

revoke execute on function public.gift_metrics(timestamptz, uuid[]) from public, anon, authenticated;
