-- 0022: batasi RPC community_follow_list agar daftar pengikut & mengikuti hanya dapat dilihat
-- oleh pemilik akun sendiri (angka jumlah tetap tersedia lewat community_follow_counts).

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
    select (select auth.uid()) = p_user_id as ok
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

grant execute on function public.community_follow_list(uuid, text) to authenticated;
revoke execute on function public.community_follow_list(uuid, text) from anon;
