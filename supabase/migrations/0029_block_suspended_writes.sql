-- 0029: Blokir aksi tulis bersama/komunitas untuk akun berstatus tertangguh (UAT-ADM-03 / FB-UAT-06).
-- Menambahkan pemeriksaan `not public.is_suspended()` pada kebijakan RLS Community, Lingkar Menulis,
-- Testimoni Kelas, unggahan gambar Community, dan RPC gabung lingkar sambil mempertahankan seluruh
-- aturan sebelumnya (0009, 0012, 0015, 0020, 0025, 0027). Laporan masalah (`bug_reports`) tetap
-- diizinkan agar pengguna tertangguh masih dapat menghubungi dukungan/banding.

-- ============ 1. Community Posts (pertahankan jendela edit 10 menit dari 0027) ============
drop policy if exists community_posts_insert on public.community_posts;
create policy community_posts_insert on public.community_posts
  for insert to authenticated
  with check (
    author_id = (select auth.uid())
    and not public.is_suspended()
    and (visibility is distinct from 'grup' or public.is_group_member(group_id))
  );

drop policy if exists community_posts_update on public.community_posts;
create policy community_posts_update on public.community_posts
  for update to authenticated
  using (
    author_id = (select auth.uid())
    and not public.is_suspended()
    and (
      status = 'draft'
      or published_at is null
      or published_at > now() - interval '10 minutes'
    )
  )
  with check (
    author_id = (select auth.uid())
    and not public.is_suspended()
    and (visibility is distinct from 'grup' or public.is_group_member(group_id))
  );

drop policy if exists community_posts_delete on public.community_posts;
create policy community_posts_delete on public.community_posts
  for delete to authenticated
  using (author_id = (select auth.uid()) and not public.is_suspended());

-- ============ 2. Community Comments (pertahankan RM-03 dari 0025) ============
drop policy if exists community_comments_insert on public.community_comments;
create policy community_comments_insert on public.community_comments
  for insert to authenticated
  with check (
    author_id = (select auth.uid())
    and not public.is_suspended()
    and public.can_read_post(post_id)
  );

drop policy if exists community_comments_update on public.community_comments;
create policy community_comments_update on public.community_comments
  for update to authenticated
  using (author_id = (select auth.uid()) and not public.is_suspended())
  with check (
    author_id = (select auth.uid())
    and not public.is_suspended()
    and public.can_read_post(post_id)
  );

-- ============ 3. Community Marks, Follow Requests, & Content Reports ============
drop policy if exists community_marks_insert on public.community_marks;
create policy community_marks_insert on public.community_marks
  for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and not public.is_suspended()
    and (
      key !~ '^fo:[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
      or not public.is_private_profile(substring(key from 4)::uuid)
    )
  );

drop policy if exists community_marks_delete on public.community_marks;
create policy community_marks_delete on public.community_marks
  for delete to authenticated
  using (user_id = (select auth.uid()) and not public.is_suspended());

drop policy if exists follow_requests_insert on public.follow_requests;
create policy follow_requests_insert on public.follow_requests
  for insert to authenticated
  with check (requester_id = (select auth.uid()) and not public.is_suspended());

drop policy if exists community_reports_insert on public.community_reports;
create policy community_reports_insert on public.community_reports
  for insert to authenticated
  with check (reporter_id = (select auth.uid()) and not public.is_suspended());

-- ============ 4. Writing Groups & Circle Interactions (pertahankan 0009, 0012, 0015) ============
drop policy if exists writing_groups_insert on public.writing_groups;
create policy writing_groups_insert on public.writing_groups
  for insert to authenticated
  with check (created_by = (select auth.uid()) and not public.is_suspended());

drop policy if exists writing_groups_update on public.writing_groups;
create policy writing_groups_update on public.writing_groups
  for update to authenticated
  using (
    not public.is_suspended()
    and (created_by = (select auth.uid()) or public.is_group_admin(id) or public.is_admin())
  )
  with check (
    not public.is_suspended()
    and (created_by = (select auth.uid()) or public.is_group_admin(id) or public.is_admin())
  );

drop policy if exists writing_groups_delete on public.writing_groups;
create policy writing_groups_delete on public.writing_groups
  for delete to authenticated
  using (
    not public.is_suspended()
    and (created_by = (select auth.uid()) or public.is_group_admin(id) or public.is_admin())
  );

drop policy if exists group_members_insert on public.group_members;
create policy group_members_insert on public.group_members
  for insert to authenticated
  with check (
    not public.is_suspended()
    and (
      public.is_admin()
      or exists (
        select 1 from public.writing_groups g
        where g.id = group_id and g.created_by = (select auth.uid()) and user_id = (select auth.uid())
      )
      or (
        public.is_group_admin(group_id)
        and is_admin = false
        and exists (
          select 1 from public.group_join_requests r
          where r.group_id = group_members.group_id and r.user_id = group_members.user_id
        )
      )
      or (
        user_id = (select auth.uid())
        and is_admin = false
        and (
          public.has_group_invite(group_id)
          or exists (
            select 1 from public.writing_groups g
            where g.id = group_id and g.visibility = 'publik'
          )
        )
      )
    )
  );

drop policy if exists group_members_update on public.group_members;
create policy group_members_update on public.group_members
  for update to authenticated
  using (
    not public.is_suspended()
    and (
      user_id = (select auth.uid())
      or public.is_group_admin(group_id)
      or public.is_admin()
    )
  )
  with check (
    not public.is_suspended()
    and (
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
    )
  );

drop policy if exists group_invites_insert on public.group_invites;
create policy group_invites_insert on public.group_invites
  for insert to authenticated
  with check (
    not public.is_suspended()
    and invited_by = (select auth.uid())
    and (public.is_group_admin(group_id) or public.is_admin())
  );

drop policy if exists group_join_requests_insert on public.group_join_requests;
create policy group_join_requests_insert on public.group_join_requests
  for insert to authenticated
  with check (user_id = (select auth.uid()) and not public.is_suspended());

drop policy if exists group_board_words_insert on public.group_board_words;
create policy group_board_words_insert on public.group_board_words
  for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and not public.is_suspended()
    and public.is_group_member(group_id)
  );

drop policy if exists group_board_words_update on public.group_board_words;
create policy group_board_words_update on public.group_board_words
  for update to authenticated
  using (
    user_id = (select auth.uid())
    and not public.is_suspended()
    and public.is_group_member(group_id)
  )
  with check (
    user_id = (select auth.uid())
    and not public.is_suspended()
    and public.is_group_member(group_id)
  );

drop policy if exists group_hidden_posts_insert on public.group_hidden_posts;
create policy group_hidden_posts_insert on public.group_hidden_posts
  for insert to authenticated
  with check (
    hidden_by = (select auth.uid())
    and not public.is_suspended()
    and public.is_group_admin(group_id)
  );

drop policy if exists group_hidden_posts_delete on public.group_hidden_posts;
create policy group_hidden_posts_delete on public.group_hidden_posts
  for delete to authenticated
  using (not public.is_suspended() and public.is_group_admin(group_id));

-- RPC gabung lingkar (security definer di 0015): tolak akun tertangguh.
create or replace function public.join_group_by_code(p_code text)
returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_code text := upper(trim(coalesce(p_code, '')));
  v_group public.writing_groups;
begin
  if v_uid is null or public.is_suspended(v_uid) then
    return jsonb_build_object('ok', false, 'code', 'blocked');
  end if;
  if v_code = '' then
    return jsonb_build_object('ok', false, 'code', 'invalidCode');
  end if;

  select * into v_group
  from public.writing_groups
  where upper(code) = v_code
  limit 1;

  if not found then
    return jsonb_build_object('ok', false, 'code', 'invalidCode');
  end if;
  if not v_group.code_enabled then
    return jsonb_build_object('ok', false, 'code', 'codeDisabled');
  end if;

  if exists (
    select 1 from public.group_members
    where group_id = v_group.id and user_id = v_uid
  ) then
    return jsonb_build_object('ok', true, 'code', 'alreadyMember', 'id', v_group.id);
  end if;

  if v_group.visibility in ('unlisted', 'publik') then
    insert into public.group_members (group_id, user_id, membership_id, is_admin)
    values (v_group.id, v_uid, gen_random_uuid()::text, false)
    on conflict (group_id, user_id) do nothing;

    delete from public.group_invites
    where group_id = v_group.id and user_id = v_uid;

    delete from public.group_join_requests
    where group_id = v_group.id and user_id = v_uid;

    return jsonb_build_object('ok', true, 'code', 'joined', 'id', v_group.id);
  end if;

  insert into public.group_join_requests (group_id, user_id)
  values (v_group.id, v_uid)
  on conflict (group_id, user_id) do nothing;

  return jsonb_build_object('ok', true, 'code', 'requestSent');
end;
$$;

create or replace function public.join_group_by_invite_token(p_token text)
returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_token text := trim(coalesce(p_token, ''));
  v_group public.writing_groups;
begin
  if v_uid is null or public.is_suspended(v_uid) then
    return jsonb_build_object('ok', false, 'code', 'blocked');
  end if;
  if v_token = '' then
    return jsonb_build_object('ok', false, 'code', 'inviteUnavailable');
  end if;

  select * into v_group
  from public.writing_groups
  where invite_token = v_token
  limit 1;

  if not found then
    return jsonb_build_object('ok', false, 'code', 'inviteUnavailable');
  end if;
  if not v_group.invite_link_enabled then
    return jsonb_build_object('ok', false, 'code', 'inviteLinkDisabled');
  end if;

  if exists (
    select 1 from public.group_members
    where group_id = v_group.id and user_id = v_uid
  ) then
    return jsonb_build_object('ok', true, 'code', 'alreadyMember', 'id', v_group.id);
  end if;

  if v_group.visibility in ('unlisted', 'publik') then
    insert into public.group_members (group_id, user_id, membership_id, is_admin)
    values (v_group.id, v_uid, gen_random_uuid()::text, false)
    on conflict (group_id, user_id) do nothing;

    delete from public.group_invites
    where group_id = v_group.id and user_id = v_uid;

    delete from public.group_join_requests
    where group_id = v_group.id and user_id = v_uid;

    return jsonb_build_object('ok', true, 'code', 'joined', 'id', v_group.id);
  end if;

  insert into public.group_join_requests (group_id, user_id)
  values (v_group.id, v_uid)
  on conflict (group_id, user_id) do nothing;

  return jsonb_build_object('ok', true, 'code', 'requestSent');
end;
$$;

create or replace function public.request_join_discoverable_group(p_group_id uuid)
returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_group public.writing_groups;
begin
  if v_uid is null or public.is_suspended(v_uid) then
    return jsonb_build_object('ok', false, 'code', 'blocked');
  end if;

  select * into v_group
  from public.writing_groups
  where id = p_group_id
  limit 1;

  if not found or v_group.visibility <> 'privat' then
    return jsonb_build_object('ok', false, 'code', 'unavailable');
  end if;

  if exists (
    select 1 from public.group_members
    where group_id = v_group.id and user_id = v_uid
  ) then
    return jsonb_build_object('ok', true, 'code', 'alreadyMember', 'id', v_group.id);
  end if;

  insert into public.group_join_requests (group_id, user_id)
  values (v_group.id, v_uid)
  on conflict (group_id, user_id) do nothing;

  return jsonb_build_object('ok', true, 'code', 'requestSent');
end;
$$;

-- ============ 5. Class Testimonials ============
drop policy if exists class_testimonials_insert on public.class_testimonials;
create policy class_testimonials_insert on public.class_testimonials
  for insert to authenticated
  with check (author_id = (select auth.uid()) and not public.is_suspended());

drop policy if exists class_testimonials_update on public.class_testimonials;
create policy class_testimonials_update on public.class_testimonials
  for update to authenticated
  using (author_id = (select auth.uid()) and not public.is_suspended())
  with check (author_id = (select auth.uid()) and not public.is_suspended());

-- ============ 6. Storage: Community Images ============
drop policy if exists community_images_insert_own on storage.objects;
create policy community_images_insert_own on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'community-images'
    and not public.is_suspended()
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists community_images_update_own on storage.objects;
create policy community_images_update_own on storage.objects
  for update to authenticated
  using (
    bucket_id = 'community-images'
    and not public.is_suspended()
    and (storage.foldername(name))[1] = (select auth.uid())::text
  )
  with check (
    bucket_id = 'community-images'
    and not public.is_suspended()
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

