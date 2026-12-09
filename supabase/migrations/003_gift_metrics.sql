-- Daily report numbers for the gift-list test: are strangers making lists, sharing them, and are
-- givers claiming? `internal` = our own / test accounts, excluded everywhere.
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
