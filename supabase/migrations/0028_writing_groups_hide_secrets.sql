-- RM-08: the join code and invite token of a Writing Circle were readable by anyone who could read the
-- row (guests included). Column-level grants hide them; managers read them through an RPC instead.
-- NOTE: columns added to writing_groups later are NOT readable by clients until granted here.

revoke select on public.writing_groups from anon, authenticated;
grant select (
  id, name, description, visibility, kind, starts_on, ends_on, final_board,
  created_by, created_at, official, logo_url, code_enabled, invite_link_enabled
) on public.writing_groups to anon, authenticated;

-- Codes and tokens of the circles the caller manages (circle admin, creator, or platform admin).
create or replace function public.get_my_group_access()
returns table (group_id uuid, code text, invite_token text)
language sql stable security definer set search_path = ''
as $$
  select g.id, g.code, g.invite_token
  from public.writing_groups g
  where (select auth.uid()) is not null
    and (
      public.is_admin()
      or g.created_by = (select auth.uid())
      or public.is_group_admin(g.id)
    );
$$;

revoke all on function public.get_my_group_access() from public, anon;
grant execute on function public.get_my_group_access() to authenticated;
