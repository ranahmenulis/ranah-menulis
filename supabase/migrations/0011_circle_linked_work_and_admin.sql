-- 0011: Hubungkan 1 dokumen/buku Studio ke Writing Circle (FB-2911-06),
-- persetujuan admin saat gabung lewat kode, dan angkat admin oleh Admin Lingkar (FB-3011-05).

-- 1. Kolom naskah terhubung pada group_members (maks 1 naskah per anggota per lingkar;
--    naskah yang sama boleh terhubung ke beberapa lingkar berbeda).
alter table public.group_members
  add column if not exists linked_work_kind text
    check (linked_work_kind in ('document', 'book')),
  add column if not exists linked_work_id uuid,
  add column if not exists linked_work_title text
    check (char_length(linked_work_title) <= 500);

alter table public.group_members
  drop constraint if exists group_members_linked_work_pair;

alter table public.group_members
  add constraint group_members_linked_work_pair check (
    (linked_work_kind is null and linked_work_id is null and linked_work_title is null)
    or (linked_work_kind is not null and linked_work_id is not null and linked_work_title is not null)
  );

-- 2. Izinkan anggota menghapus baris kata miliknya sendiri saat melepas/mengganti naskah terhubung.
grant delete on public.group_board_words to authenticated;

drop policy if exists group_board_words_delete on public.group_board_words;
create policy group_board_words_delete on public.group_board_words
  for delete to authenticated
  using (user_id = (select auth.uid()));

-- 3. Izinkan Admin Lingkar mengangkat anggota lain menjadi admin (`is_admin = true`),
--    sementara anggota biasa tetap hanya boleh mengubah status leaderboard & naskah miliknya sendiri.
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
      and is_admin = (
        select gm.is_admin from public.group_members gm
        where gm.group_id = group_members.group_id and gm.user_id = group_members.user_id
      )
    )
    or (
      public.is_group_admin(group_id)
      and user_id <> (select auth.uid())
      and is_admin = true
    )
  );

-- 4. RPC permintaan bergabung lewat kode: berlaku untuk lingkar privat maupun publik
--    agar non-anggota tidak perlu SELECT lingkar privat sebelum disetujui admin.
create or replace function public.request_join_group_by_code(p_code text)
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

revoke all on function public.request_join_group_by_code(text) from public, anon;
grant execute on function public.request_join_group_by_code(text) to authenticated;
