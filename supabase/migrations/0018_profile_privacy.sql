-- 0018: profil privat (FB-0112-14) dan penutupan baca profil penuh.
--
-- Sebelumnya `profiles_select` adalah `using (true)`: siapa pun, termasuk tamu, bisa membaca
-- semua kolom profil semua orang lewat API (bio, timezone, genres, dan seluruh prefs). Kini:
--   * baris `profiles` lengkap hanya terbaca pemiliknya dan Administrator;
--   * orang lain membaca view `public_profiles`, yang hanya membuka kolom yang aman dibaca publik
--     dan menahan bio selama profil privat.
-- Penulisan tidak berubah (policy `profiles_update_own`).

alter table public.profiles
  add column is_private boolean not null default false;

drop policy profiles_select on public.profiles;
create policy profiles_select on public.profiles
  for select to authenticated
  using ((select auth.uid()) = id or public.is_admin());

-- Sengaja tanpa `security_invoker`: view ini dimiliki postgres dan membaca melewati RLS, tetapi
-- hanya kolom di bawah ini yang keluar. `security_barrier` mencegah filter dari klien membaca
-- kolom tersembunyi lewat fungsi yang bocor.
create view public.public_profiles
  with (security_barrier = true) as
  select
    p.id,
    p.username,
    p.display_name,
    p.avatar_path,
    p.country,
    p.is_private,
    case when p.is_private then null else p.bio end as bio
  from public.profiles p;

-- Supabase memberi ALL ke anon dan authenticated secara bawaan, dan view sederhana bisa ditulis
-- (UPDATE lewat view ini akan melewati RLS). Cabut semuanya, lalu beri SELECT saja.
revoke all on public.public_profiles from public, anon, authenticated;
grant select on public.public_profiles to anon, authenticated;

comment on view public.public_profiles is
  'Kolom profil yang boleh dibaca semua orang. Bio ditahan selama profil privat (FB-0112-14).';
