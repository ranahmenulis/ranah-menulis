-- 0015: Sistem visibilitas Writing Circle 3 mode (FB-0112-06):
--   * 'publik'   = Public Circle (tampil di Explore, langsung gabung, aktivitas internal khusus anggota)
--   * 'privat'   = Private – Discoverable (tampil di Explore info dasar, wajib Join Request & persetujuan admin)
--   * 'unlisted' = Private – Unlisted (eksklusif B2B/institusi: tersembunyi dari Explore/pencarian,
--                  hanya dibuat Admin RM, gabung via Access Code (preview -> Gabung) atau Invitation Link)

-- 1. Perluas constraint visibilitas & tambah kolom logo, status Access Code, serta Invitation Link.
do $$
declare
  c_name text;
begin
  for c_name in
    select conname
    from pg_constraint
    where conrelid = 'public.writing_groups'::regclass
      and contype = 'c'
      and pg_get_constraintdef(oid) ilike '%visibility%'
  loop
    execute format('alter table public.writing_groups drop constraint %I', c_name);
  end loop;
end $$;

alter table public.writing_groups
  add constraint writing_groups_visibility_check
  check (visibility in ('publik', 'privat', 'unlisted'));

alter table public.writing_groups
  add column if not exists logo_url text
    check (logo_url is null or char_length(logo_url) <= 2000),
  add column if not exists code_enabled boolean not null default true,
  add column if not exists invite_token text
    check (invite_token is null or char_length(invite_token) between 12 and 64),
  add column if not exists invite_link_enabled boolean not null default true;

update public.writing_groups
set invite_token = replace(gen_random_uuid()::text, '-', '')
where invite_token is null;

alter table public.writing_groups
  alter column invite_token set default replace(gen_random_uuid()::text, '-', '');

create unique index if not exists writing_groups_invite_token_key
  on public.writing_groups (invite_token)
  where invite_token is not null;

-- 2. Trigger keamanan: hanya Admin RM yang dapat membuat/mengubah mode Unlisted atau
--    mengatur status Access Code / Invitation Link pada Unlisted Circle.
create or replace function public.writing_groups_unlisted_guard()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if (select auth.uid()) is null then
    return new;
  end if;

  if tg_op = 'INSERT' then
    if new.visibility = 'unlisted' and not public.is_admin() then
      raise exception 'akses ditolak: hanya Admin RM yang dapat membuat Unlisted Circle'
        using errcode = '42501';
    end if;
  elsif tg_op = 'UPDATE' then
    if (new.visibility = 'unlisted' or old.visibility = 'unlisted')
       and new.visibility is distinct from old.visibility
       and not public.is_admin() then
      raise exception 'akses ditolak: hanya Admin RM yang dapat mengubah mode Unlisted'
        using errcode = '42501';
    end if;
    if old.visibility = 'unlisted'
       and (
         new.code_enabled is distinct from old.code_enabled
         or new.invite_token is distinct from old.invite_token
         or new.invite_link_enabled is distinct from old.invite_link_enabled
       )
       and not public.is_admin() then
      raise exception 'akses ditolak: hanya Admin RM yang dapat mengatur kode atau tautan Unlisted Circle'
        using errcode = '42501';
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists writing_groups_unlisted_guard on public.writing_groups;
create trigger writing_groups_unlisted_guard
  before insert or update on public.writing_groups
  for each row execute function public.writing_groups_unlisted_guard();

-- 3. Pembaruan RLS SELECT: Public & Private-Discoverable tampil di Explore; Unlisted tetap tersembunyi.
drop policy if exists writing_groups_select on public.writing_groups;
create policy writing_groups_select on public.writing_groups
  for select using (
    visibility in ('publik', 'privat')
    or created_by = (select auth.uid())
    or public.is_group_member(id)
    or public.has_group_invite(id)
    or public.is_admin()
  );

-- 4. RPC: Preview Circle berdasarkan Access Code (hanya info dasar, tanpa membocorkan data internal).
create or replace function public.preview_group_by_code(p_code text)
returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_code text := upper(trim(coalesce(p_code, '')));
  v_group public.writing_groups;
  v_member boolean;
  v_pending boolean;
begin
  if v_uid is null then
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

  select exists (
    select 1 from public.group_members
    where group_id = v_group.id and user_id = v_uid
  ) into v_member;

  select exists (
    select 1 from public.group_join_requests
    where group_id = v_group.id and user_id = v_uid
  ) into v_pending;

  return jsonb_build_object(
    'ok', true,
    'group', jsonb_build_object(
      'id', v_group.id,
      'name', v_group.name,
      'description', v_group.description,
      'visibility', v_group.visibility,
      'kind', coalesce(v_group.kind, 'permanent'),
      'official', v_group.official,
      'logoUrl', v_group.logo_url,
      'alreadyMember', v_member,
      'requestPending', v_pending
    )
  );
end;
$$;

revoke all on function public.preview_group_by_code(text) from public, anon;
grant execute on function public.preview_group_by_code(text) to authenticated;

-- 5. RPC: Gabung Circle berdasarkan Access Code.
--    Unlisted & Public -> langsung menjadi anggota; Private-Discoverable -> kirim Join Request.
create or replace function public.join_group_by_code(p_code text)
returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_code text := upper(trim(coalesce(p_code, '')));
  v_group public.writing_groups;
begin
  if v_uid is null then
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

revoke all on function public.join_group_by_code(text) from public, anon;
grant execute on function public.join_group_by_code(text) to authenticated;

-- Perbarui RPC lama agar konsisten dengan code_enabled.
create or replace function public.request_join_group_by_code(p_code text)
returns jsonb
language sql security definer set search_path = ''
as $$
  select public.join_group_by_code(p_code);
$$;

revoke all on function public.request_join_group_by_code(text) from public, anon;
grant execute on function public.request_join_group_by_code(text) to authenticated;

-- 6. RPC: Preview & Gabung lewat Invitation Link (/grup/undangan/[token]).
--    Tamu juga boleh melihat info dasar undangan agar bisa diarahkan Masuk lalu gabung.
create or replace function public.preview_group_by_invite_token(p_token text)
returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_token text := trim(coalesce(p_token, ''));
  v_group public.writing_groups;
  v_member boolean := false;
  v_pending boolean := false;
begin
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

  if v_uid is not null then
    select exists (
      select 1 from public.group_members
      where group_id = v_group.id and user_id = v_uid
    ) into v_member;

    select exists (
      select 1 from public.group_join_requests
      where group_id = v_group.id and user_id = v_uid
    ) into v_pending;
  end if;

  return jsonb_build_object(
    'ok', true,
    'group', jsonb_build_object(
      'id', v_group.id,
      'name', v_group.name,
      'description', v_group.description,
      'visibility', v_group.visibility,
      'kind', coalesce(v_group.kind, 'permanent'),
      'official', v_group.official,
      'logoUrl', v_group.logo_url,
      'alreadyMember', v_member,
      'requestPending', v_pending
    )
  );
end;
$$;

revoke all on function public.preview_group_by_invite_token(text) from public;
grant execute on function public.preview_group_by_invite_token(text) to anon, authenticated;

create or replace function public.join_group_by_invite_token(p_token text)
returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_token text := trim(coalesce(p_token, ''));
  v_group public.writing_groups;
begin
  if v_uid is null then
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

revoke all on function public.join_group_by_invite_token(text) from public, anon;
grant execute on function public.join_group_by_invite_token(text) to authenticated;

-- 7. RPC: Kirim permintaan bergabung untuk Private – Discoverable Circle dari halaman detail.
create or replace function public.request_join_discoverable_group(p_group_id uuid)
returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_group public.writing_groups;
begin
  if v_uid is null then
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

revoke all on function public.request_join_discoverable_group(uuid) from public, anon;
grant execute on function public.request_join_discoverable_group(uuid) to authenticated;
