-- 0030: Pastikan draf postingan Community (`status = 'draft'`) hanya dapat dibaca penulisnya
-- sendiri, bukan oleh Administrator / Super Admin (`FB-0412-05`). Sebelumnya `public.is_admin()`
-- pada `community_posts_select` dan `public.can_read_post()` berlaku untuk semua status, sehingga
-- saat Admin membuka `/tulis` atau `community_posts`, draf milik penulis lain ikut terbaca.

create or replace function public.can_read_post(p_post uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.community_posts p
    where p.id = p_post
      and (
        p.author_id = (select auth.uid())
        or (
          p.status = 'published'
          and (
            public.is_admin()
            or (
              not public.is_content_removed('post', p.id)
              and (
                p.visibility = 'publik'
                or (p.visibility = 'grup' and public.is_group_member(p.group_id))
              )
            )
          )
        )
      )
  );
$$;

drop policy if exists community_posts_select on public.community_posts;
create policy community_posts_select on public.community_posts
  for select using (
    author_id = (select auth.uid())
    or (
      status = 'published'
      and (
        public.is_admin()
        or (
          not public.is_content_removed('post', id)
          and (
            visibility = 'publik'
            or (visibility = 'grup' and public.is_group_member(group_id))
          )
        )
      )
    )
  );
