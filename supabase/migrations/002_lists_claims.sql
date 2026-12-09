-- Gift lists: a user owns several named lists (e.g. one per kid), each shared by its own link;
-- givers claim items so nobody buys the same thing twice. Claims are never shown to the owner.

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

-- Backfill: every existing owner of items or shares gets one default list.
insert into public.lists (user_id, name)
select distinct user_id, 'My wishlist'
from (select user_id from public.items union select user_id from public.shares) owners
where not exists (select 1 from public.lists l where l.user_id = owners.user_id);

-- ---------------------------------------------------------------------------
-- Items belong to a list; the same product may sit on two kids' lists.
-- ---------------------------------------------------------------------------

alter table public.items add column if not exists list_id uuid references public.lists(id) on delete cascade;
update public.items i set list_id = l.id
from public.lists l
where i.list_id is null and l.user_id = i.user_id;
alter table public.items alter column list_id set not null;

alter table public.items drop constraint if exists items_user_id_url_original_key;
alter table public.items add constraint items_list_id_url_original_key unique (list_id, url_original);
create index if not exists items_list_deleted_created_idx
  on public.items (list_id, deleted_at, created_at desc);

-- ---------------------------------------------------------------------------
-- Shares are per list.
-- ---------------------------------------------------------------------------

alter table public.shares add column if not exists list_id uuid references public.lists(id) on delete cascade;
update public.shares s set list_id = l.id
from public.lists l
where s.list_id is null and l.user_id = s.user_id;
alter table public.shares alter column list_id set not null;

drop index if exists public.shares_user_id_active_unique_idx;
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
