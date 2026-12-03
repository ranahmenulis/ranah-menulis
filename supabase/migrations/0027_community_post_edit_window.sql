-- 0027: Batasi edit postingan Community yang sudah terbit maksimal 10 menit (FB-0312-20).
-- Juga kunci `published_at` agar tidak bisa dimundurkan/di-reset saat update.

drop policy if exists community_posts_update on public.community_posts;
create policy community_posts_update on public.community_posts
  for update to authenticated
  using (
    author_id = (select auth.uid())
    and (
      status = 'draft'
      or published_at is null
      or published_at > now() - interval '10 minutes'
    )
  )
  with check (
    author_id = (select auth.uid())
    and (visibility is distinct from 'grup' or public.is_group_member(group_id))
  );

create or replace function public.lock_published_at_on_community_posts()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if old.status = 'published' and old.published_at is not null then
    new.published_at := old.published_at;
  end if;
  return new;
end;
$$;

drop trigger if exists lock_community_posts_published_at on public.community_posts;
create trigger lock_community_posts_published_at
  before update on public.community_posts
  for each row
  execute function public.lock_published_at_on_community_posts();
