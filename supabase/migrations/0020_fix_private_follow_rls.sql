-- 0020: gunakan helper SECURITY DEFINER pada policy community_marks_insert agar pemeriksaan
-- `profiles.is_private` tidak terhalang RLS `profiles_select` milik peminta.

create or replace function public.is_private_profile(p_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = p_user_id
      and p.is_private = true
  );
$$;

grant execute on function public.is_private_profile(uuid) to authenticated;

drop policy if exists community_marks_insert on public.community_marks;
create policy community_marks_insert on public.community_marks
  for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and (
      key !~ '^fo:[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
      or not public.is_private_profile(substring(key from 4)::uuid)
    )
  );
