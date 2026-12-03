-- 0026: Batasi pembuatan & pengubahan Lingkar Tantangan (`kind = 'challenge'`) hanya untuk Admin RM (FB-0312-16).
-- Hanya Administrator / Super Admin (`public.is_admin()`) yang boleh membuat lingkar bertipe 'challenge'
-- atau mengubah jenis serta rentang tanggal tantangan (`kind`, `starts_on`, `ends_on`).
-- Pembaruan `final_board` oleh anggota saat tantangan selesai tetap diizinkan.

create or replace function public.writing_groups_challenge_guard()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  -- Izinkan migrasi / service role (tanpa sesi pengguna).
  if (select auth.uid()) is null then
    return new;
  end if;

  if tg_op = 'INSERT' then
    if new.kind = 'challenge' and not public.is_admin() then
      raise exception 'akses ditolak: hanya Admin RM yang dapat membuat lingkar tantangan'
        using errcode = '42501';
    end if;
  elsif tg_op = 'UPDATE' then
    if (
      new.kind is distinct from old.kind
      or new.starts_on is distinct from old.starts_on
      or new.ends_on is distinct from old.ends_on
    ) and not public.is_admin() then
      raise exception 'akses ditolak: hanya Admin RM yang dapat mengubah jenis atau jadwal lingkar'
        using errcode = '42501';
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists writing_groups_challenge_guard on public.writing_groups;
create trigger writing_groups_challenge_guard
  before insert or update on public.writing_groups
  for each row execute function public.writing_groups_challenge_guard();
