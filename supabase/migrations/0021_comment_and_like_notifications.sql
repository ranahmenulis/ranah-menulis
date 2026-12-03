-- 0021: notifikasi nyata untuk apresiasi (like) dan komentar/balasan pada tulisan Community,
-- termasuk backfill riwayat like & komentar yang sudah ada.

alter table public.user_notifications
  add column if not exists post_id uuid references public.community_posts (id) on delete cascade,
  add column if not exists comment_id uuid references public.community_comments (id) on delete cascade;

alter table public.user_notifications
  drop constraint if exists user_notifications_recipient_id_actor_id_kind_key;

alter table public.user_notifications
  drop constraint if exists user_notifications_kind_check;

alter table public.user_notifications
  add constraint user_notifications_kind_check
  check (kind in ('follow', 'follow_request', 'follow_accepted', 'like', 'comment', 'reply'));

create unique index if not exists user_notifications_follow_uidx
  on public.user_notifications (recipient_id, actor_id, kind)
  where kind in ('follow', 'follow_request', 'follow_accepted');

create unique index if not exists user_notifications_like_uidx
  on public.user_notifications (recipient_id, actor_id, post_id)
  where kind = 'like';

create unique index if not exists user_notifications_comment_uidx
  on public.user_notifications (recipient_id, comment_id, kind)
  where kind in ('comment', 'reply');

create or replace function public.sync_like_notification()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_key text;
  v_actor uuid;
  v_post_id uuid;
  v_recipient uuid;
begin
  if tg_op = 'INSERT' then
    v_key := new.key;
    v_actor := new.user_id;
  else
    v_key := old.key;
    v_actor := old.user_id;
  end if;

  if v_key !~ '^ap:[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
    return coalesce(new, old);
  end if;

  v_post_id := substring(v_key from 4)::uuid;

  if tg_op = 'DELETE' then
    delete from public.user_notifications
    where actor_id = v_actor
      and post_id = v_post_id
      and kind = 'like';
    return old;
  end if;

  select p.author_id
  into v_recipient
  from public.community_posts p
  where p.id = v_post_id
    and p.status = 'published';

  if v_recipient is not null and v_recipient <> v_actor then
    insert into public.user_notifications (recipient_id, actor_id, kind, post_id, created_at)
    values (v_recipient, v_actor, 'like', v_post_id, coalesce(new.created_at, now()))
    on conflict (recipient_id, actor_id, post_id) where kind = 'like'
    do update set created_at = excluded.created_at;
  end if;

  return new;
end;
$$;

drop trigger if exists community_marks_like_notif on public.community_marks;
create trigger community_marks_like_notif
  after insert or delete on public.community_marks
  for each row
  execute function public.sync_like_notification();

create or replace function public.sync_comment_notification()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_post_author uuid;
  v_parent_author uuid;
begin
  if tg_op = 'DELETE' then
    delete from public.user_notifications
    where comment_id = old.id
      and kind in ('comment', 'reply');
    return old;
  end if;

  if tg_op = 'UPDATE' then
    if new.deleted_at is not null and old.deleted_at is null then
      delete from public.user_notifications
      where comment_id = new.id
        and kind in ('comment', 'reply');
    end if;
    return new;
  end if;

  if new.deleted_at is not null then
    return new;
  end if;

  select p.author_id
  into v_post_author
  from public.community_posts p
  where p.id = new.post_id
    and p.status = 'published';

  if new.parent_id is not null then
    select c.author_id
    into v_parent_author
    from public.community_comments c
    where c.id = new.parent_id;

    if v_parent_author is not null and v_parent_author <> new.author_id then
      insert into public.user_notifications (
        recipient_id, actor_id, kind, post_id, comment_id, created_at
      )
      values (
        v_parent_author, new.author_id, 'reply', new.post_id, new.id, coalesce(new.created_at, now())
      )
      on conflict (recipient_id, comment_id, kind) where kind in ('comment', 'reply')
      do nothing;
    end if;
  end if;

  if v_post_author is not null
     and v_post_author <> new.author_id
     and v_post_author is distinct from v_parent_author then
    insert into public.user_notifications (
      recipient_id, actor_id, kind, post_id, comment_id, created_at
    )
    values (
      v_post_author, new.author_id, 'comment', new.post_id, new.id, coalesce(new.created_at, now())
    )
    on conflict (recipient_id, comment_id, kind) where kind in ('comment', 'reply')
    do nothing;
  end if;

  return new;
end;
$$;

drop trigger if exists community_comments_notif on public.community_comments;
create trigger community_comments_notif
  after insert or update of deleted_at or delete on public.community_comments
  for each row
  execute function public.sync_comment_notification();

-- Backfill notifikasi like dari community_marks yang sudah ada.
insert into public.user_notifications (id, recipient_id, actor_id, kind, post_id, created_at)
select
  gen_random_uuid(),
  p.author_id as recipient_id,
  m.user_id as actor_id,
  'like',
  p.id as post_id,
  m.created_at
from public.community_marks m
join public.community_posts p
  on m.key ~ '^ap:[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
 and p.id = substring(m.key from 4)::uuid
where p.status = 'published'
  and p.author_id <> m.user_id
on conflict (recipient_id, actor_id, post_id) where kind = 'like' do nothing;

-- Backfill notifikasi balasan komentar yang sudah ada.
insert into public.user_notifications (
  id, recipient_id, actor_id, kind, post_id, comment_id, created_at
)
select
  gen_random_uuid(),
  parent.author_id as recipient_id,
  c.author_id as actor_id,
  'reply',
  c.post_id,
  c.id as comment_id,
  c.created_at
from public.community_comments c
join public.community_comments parent on parent.id = c.parent_id
join public.community_posts p on p.id = c.post_id
where c.deleted_at is null
  and p.status = 'published'
  and parent.author_id <> c.author_id
on conflict (recipient_id, comment_id, kind) where kind in ('comment', 'reply') do nothing;

-- Backfill notifikasi komentar langsung pada tulisan yang sudah ada.
insert into public.user_notifications (
  id, recipient_id, actor_id, kind, post_id, comment_id, created_at
)
select
  gen_random_uuid(),
  p.author_id as recipient_id,
  c.author_id as actor_id,
  'comment',
  c.post_id,
  c.id as comment_id,
  c.created_at
from public.community_comments c
join public.community_posts p on p.id = c.post_id
left join public.community_comments parent on parent.id = c.parent_id
where c.deleted_at is null
  and p.status = 'published'
  and p.author_id <> c.author_id
  and (parent.author_id is null or p.author_id <> parent.author_id)
on conflict (recipient_id, comment_id, kind) where kind in ('comment', 'reply') do nothing;
