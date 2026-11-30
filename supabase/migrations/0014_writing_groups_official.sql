-- 0014: Badge Official pada Lingkar Menulis khusus Admin RM (FB-3011-25).
-- Hanya Administrator / Super Admin (`public.is_admin()`) yang boleh menyematkan atau mencabut status Official.

alter table public.writing_groups
  add column if not exists official boolean not null default false;

create or replace function public.writing_groups_official_guard()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  -- Izinkan migrasi / service role (tanpa sesi pengguna).
  if (select auth.uid()) is null then
    return new;
  end if;

  if tg_op = 'INSERT' then
    if new.official = true and not public.is_admin() then
      raise exception 'akses ditolak: hanya Admin RM yang dapat mengatur badge Official'
        using errcode = '42501';
    end if;
  elsif tg_op = 'UPDATE' then
    if new.official is distinct from old.official and not public.is_admin() then
      raise exception 'akses ditolak: hanya Admin RM yang dapat mengatur badge Official'
        using errcode = '42501';
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists writing_groups_official_guard on public.writing_groups;
create trigger writing_groups_official_guard
  before insert or update on public.writing_groups
  for each row execute function public.writing_groups_official_guard();
