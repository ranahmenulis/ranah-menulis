-- 0019: agregasi pengikut/mengikuti, daftar pengikut/mengikuti, permintaan ikuti akun privat,
-- serta notifikasi follow nyata bagi pengguna terdaftar.

create index if not exists community_marks_key_idx
  on public.community_marks (key);

-- Izinkan pengikut yang sudah disetujui untuk melihat bio profil privat (Instagram-style).
create or replace view public.public_profiles
  with (security_barrier = true) as
  select
    p.id,
    p.username,
    p.display_name,
    p.avatar_path,
    p.country,
    p.is_private,
    case
      when not p.is_private
        or (select auth.uid()) = p.id
        or exists (
          select 1
          from public.community_marks m
          where m.user_id = (select auth.uid())
            and m.key = 'fo:' || p.id::text
        )
      then p.bio
      else null
    end as bio
  from public.profiles p;

revoke all on public.public_profiles from public, anon, authenticated;
grant select on public.public_profiles to anon, authenticated;

-- Cegah bypass persetujuan akun privat lewat insert langsung ke community_marks.
drop policy if exists community_marks_insert on public.community_marks;
create policy community_marks_insert on public.community_marks
  for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and (
      key !~ '^fo:[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
      or not exists (
        select 1
        from public.profiles p
        where p.id = substring(key from 4)::uuid
          and p.is_private = true
      )
    )
  );

create or replace function public.community_follow_counts(p_user_ids uuid[])
returns table (user_id uuid, followers bigint, following bigint)
language sql
stable
security definer
set search_path = ''
as $$
  select
    u.id as user_id,
    (
      select count(*)
      from public.community_marks m
      where m.key = 'fo:' || u.id::text
        and m.user_id <> u.id
    ) as followers,
    (
      select count(*)
      from public.community_marks m
      where m.user_id = u.id
        and m.key like 'fo:%'
        and m.key <> ('fo:' || u.id::text)
    ) as following
  from unnest(p_user_ids) as u(id);
$$;

grant execute on function public.community_follow_counts(uuid[]) to anon, authenticated;

create or replace function public.community_follow_list(p_user_id uuid, p_kind text)
returns table (
  id uuid,
  display_name text,
  username text,
  country text,
  is_private boolean,
  avatar_path text
)
language sql
stable
security definer
set search_path = ''
as $$
  with allowed as (
    select
      not exists (
        select 1
        from public.profiles pr
        where pr.id = p_user_id
          and pr.is_private = true
      )
      or (select auth.uid()) = p_user_id
      or exists (
        select 1
        from public.community_marks m
        where m.user_id = (select auth.uid())
          and m.key = 'fo:' || p_user_id::text
      ) as ok
  ),
  entries as (
    select
      pp.id,
      pp.display_name,
      pp.username,
      pp.country,
      pp.is_private,
      pp.avatar_path,
      m.created_at
    from public.community_marks m
    cross join allowed a
    join public.public_profiles pp on pp.id = m.user_id
    where a.ok
      and p_kind = 'followers'
      and m.key = 'fo:' || p_user_id::text
      and m.user_id <> p_user_id
    union all
    select
      pp.id,
      pp.display_name,
      pp.username,
      pp.country,
      pp.is_private,
      pp.avatar_path,
      m.created_at
    from public.community_marks m
    cross join allowed a
    join public.public_profiles pp
      on pp.id = case
        when m.key ~ '^fo:[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
          then substring(m.key from 4)::uuid
        else null
      end
    where a.ok
      and p_kind = 'following'
      and m.user_id = p_user_id
      and m.key ~ '^fo:[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
      and substring(m.key from 4)::uuid <> p_user_id
  )
  select id, display_name, username, country, is_private, avatar_path
  from entries
  order by created_at desc
  limit 200;
$$;

grant execute on function public.community_follow_list(uuid, text) to anon, authenticated;

create table if not exists public.follow_requests (
  requester_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  target_id    uuid not null references auth.users (id) on delete cascade,
  created_at   timestamptz not null default now(),
  primary key (requester_id, target_id),
  check (requester_id <> target_id)
);

create index if not exists follow_requests_target_idx
  on public.follow_requests (target_id, created_at desc);

alter table public.follow_requests enable row level security;

drop policy if exists follow_requests_select on public.follow_requests;
create policy follow_requests_select on public.follow_requests
  for select to authenticated
  using (requester_id = (select auth.uid()) or target_id = (select auth.uid()));

drop policy if exists follow_requests_insert on public.follow_requests;
create policy follow_requests_insert on public.follow_requests
  for insert to authenticated
  with check (requester_id = (select auth.uid()));

drop policy if exists follow_requests_delete on public.follow_requests;
create policy follow_requests_delete on public.follow_requests
  for delete to authenticated
  using (requester_id = (select auth.uid()) or target_id = (select auth.uid()));

grant select, insert, delete on public.follow_requests to authenticated;

create table if not exists public.user_notifications (
  id           uuid primary key default gen_random_uuid(),
  recipient_id uuid not null references auth.users (id) on delete cascade,
  actor_id     uuid not null references auth.users (id) on delete cascade,
  kind         text not null check (kind in ('follow', 'follow_request', 'follow_accepted')),
  created_at   timestamptz not null default now(),
  unique (recipient_id, actor_id, kind)
);

create index if not exists user_notifications_recipient_idx
  on public.user_notifications (recipient_id, created_at desc);

alter table public.user_notifications enable row level security;

drop policy if exists user_notifications_select on public.user_notifications;
create policy user_notifications_select on public.user_notifications
  for select to authenticated
  using (recipient_id = (select auth.uid()));

grant select on public.user_notifications to authenticated;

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

drop trigger if exists community_marks_follow_notif on public.community_marks;
create trigger community_marks_follow_notif
  after insert or delete on public.community_marks
  for each row
  execute function public.sync_follow_notification();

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

drop trigger if exists follow_requests_notif on public.follow_requests;
create trigger follow_requests_notif
  after insert or delete on public.follow_requests
  for each row
  execute function public.sync_follow_request_notification();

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
    do update set created_at = excluded.created_at;
  end if;

  return true;
end;
$$;

grant execute on function public.respond_follow_request(uuid, boolean) to authenticated;

-- Backfill notifikasi follow dari data community_marks yang sudah ada.
insert into public.user_notifications (id, recipient_id, actor_id, kind, created_at)
select
  gen_random_uuid(),
  substring(m.key from 4)::uuid as recipient_id,
  m.user_id as actor_id,
  'follow',
  m.created_at
from public.community_marks m
join auth.users u on u.id = substring(m.key from 4)::uuid
where m.key ~ '^fo:[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
  and m.user_id <> substring(m.key from 4)::uuid
on conflict (recipient_id, actor_id, kind) do nothing;
