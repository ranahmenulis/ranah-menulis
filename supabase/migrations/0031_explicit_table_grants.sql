-- 0031: explicit table grants for new Supabase projects (without legacy default grants)
--
-- Newer Supabase projects no longer grant default SELECT/INSERT/UPDATE/DELETE on public tables
-- to authenticated and service_role. Restore the missing explicit grants on tables whose RLS
-- policies already enforce row-level access (leaving writing_groups column-level SELECT from
-- 0028 intact so group secrets remain hidden).

grant select, update on public.profiles to authenticated;

grant select on public.community_marks      to authenticated;
grant select on public.group_board_words    to authenticated;
grant select on public.group_hidden_posts   to authenticated;
grant select on public.group_invites        to authenticated;
grant select on public.group_join_requests  to authenticated;

grant all on all tables    in schema public to service_role;
grant all on all sequences in schema public to service_role;

alter default privileges in schema public grant all on tables    to service_role;
alter default privileges in schema public grant all on sequences to service_role;
