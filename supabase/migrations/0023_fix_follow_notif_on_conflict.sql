-- 0023: sesuaikan klausa ON CONFLICT pada fungsi notifikasi follow agar cocok dengan
-- partial unique index user_notifications_follow_uidx (dari 0021).

create or replace function public.sync_follow_notification()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_key text;
  v_actor uuid;
  v_recipient uuid;
begin
  if tg_op = 'INSERT' then
    v_key := new.key;
    v_actor := new.user_id;
  else
    v_key := old.key;
    v_actor := old.user_id;
  end if;

  if v_key !~ '^fo:[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
    return coalesce(new, old);
  end if;

  v_recipient := substring(v_key from 4)::uuid;
  if v_recipient = v_actor then
    return coalesce(new, old);
  end if;

  if tg_op = 'INSERT' then
    if exists (select 1 from auth.users u where u.id = v_recipient) then
      insert into public.user_notifications (recipient_id, actor_id, kind, created_at)
      values (v_recipient, v_actor, 'follow', coalesce(new.created_at, now()))
      on conflict (recipient_id, actor_id, kind)
        where kind in ('follow', 'follow_request', 'follow_accepted')
      do update set created_at = excluded.created_at;
    end if;
  elsif tg_op = 'DELETE' then
    delete from public.user_notifications
    where recipient_id = v_recipient
      and actor_id = v_actor
      and kind = 'follow';
  end if;

  return coalesce(new, old);
end;
$$;

create or replace function public.sync_follow_request_notification()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    if exists (select 1 from auth.users u where u.id = new.target_id) then
      insert into public.user_notifications (recipient_id, actor_id, kind, created_at)
      values (new.target_id, new.requester_id, 'follow_request', coalesce(new.created_at, now()))
      on conflict (recipient_id, actor_id, kind)
        where kind in ('follow', 'follow_request', 'follow_accepted')
      do update set created_at = excluded.created_at;
    end if;
  elsif tg_op = 'DELETE' then
    delete from public.user_notifications
    where recipient_id = old.target_id
      and actor_id = old.requester_id
      and kind = 'follow_request';
  end if;

  return coalesce(new, old);
end;
$$;

create or replace function public.respond_follow_request(p_requester_id uuid, p_accept boolean)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_target uuid := (select auth.uid());
begin
  if v_target is null then
    raise exception 'Not authenticated';
  end if;

  delete from public.follow_requests
  where requester_id = p_requester_id
    and target_id = v_target;

  if not found then
    return false;
  end if;

  if p_accept then
    insert into public.community_marks (user_id, key)
    values (p_requester_id, 'fo:' || v_target::text)
    on conflict (user_id, key) do nothing;

    insert into public.user_notifications (recipient_id, actor_id, kind, created_at)
    values (p_requester_id, v_target, 'follow_accepted', now())
    on conflict (recipient_id, actor_id, kind)
      where kind in ('follow', 'follow_request', 'follow_accepted')
    do update set created_at = excluded.created_at;
  end if;

  return true;
end;
$$;
