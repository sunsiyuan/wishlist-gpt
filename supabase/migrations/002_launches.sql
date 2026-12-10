-- Gift Launch (launch.wishlistgpt.com): products merchants submit themselves. Our link to the shop
-- is dofollow only while the shop links back (badge_status = 'dofollow'); see src/server/launch.
create table if not exists public.launches (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  brand text not null,
  product_url text not null unique,
  -- Set by us, never by the submitter: where "See it at" points (e.g. a partner's affiliate link). Null = product_url.
  buy_url text,
  shop_host text not null,
  image_url text not null,
  price text not null,
  gift_for text not null,
  description text not null,
  email text not null,
  badge_url text,
  badge_status text not null default 'missing' check (badge_status in ('dofollow', 'nofollow', 'missing')),
  badge_checked_at timestamptz,
  hidden boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists launches_created_at_idx on public.launches (created_at desc) where not hidden;
create index if not exists launches_shop_host_idx on public.launches (shop_host);

-- Service role only (no policies).
alter table public.launches enable row level security;
