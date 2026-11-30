-- 0012: Hindari rekursi RLS pada policy UPDATE `group_members` dengan memakai
-- fungsi security definer `public.is_group_admin(group_id)`.

drop policy if exists group_members_update on public.group_members;
create policy group_members_update on public.group_members
  for update to authenticated
  using (
    user_id = (select auth.uid())
    or public.is_group_admin(group_id)
    or public.is_admin()
  )
  with check (
    public.is_admin()
    or (
      user_id = (select auth.uid())
      and is_admin = public.is_group_admin(group_id)
    )
    or (
      public.is_group_admin(group_id)
      and user_id <> (select auth.uid())
      and is_admin = true
    )
  );
