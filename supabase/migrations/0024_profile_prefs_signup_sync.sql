-- 0024: sinkronkan prefs awal (locale & termsAcceptedAt) saat akun dibuat (FB-0312-13 / cross-device).
-- Saat signUp dengan konfirmasi email aktif, sesi belum terbentuk sehingga browser tidak bisa
-- menulis ke public.profiles. Trigger handle_new_user() menyalin raw_user_meta_data.locale dan
-- raw_user_meta_data.terms_accepted_at ke profiles.prefs segera saat baris auth.users dibuat.

create or replace function public.handle_new_user()
returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  initial_prefs jsonb := '{}'::jsonb;
  raw_locale text := new.raw_user_meta_data ->> 'locale';
  raw_terms text := new.raw_user_meta_data ->> 'terms_accepted_at';
begin
  if raw_locale in ('id', 'en') then
    initial_prefs := jsonb_set(initial_prefs, '{locale}', to_jsonb(raw_locale));
  end if;
  if raw_terms is not null and btrim(raw_terms) <> '' then
    initial_prefs := jsonb_set(initial_prefs, '{termsAcceptedAt}', to_jsonb(raw_terms));
  end if;
  insert into public.profiles (id, prefs) values (new.id, initial_prefs);
  return new;
end;
$$;
