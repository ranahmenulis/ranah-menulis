-- 0025: fixes for audit findings RM-01, RM-02, RM-03, and the RM-06 pattern
-- (docs/audit/audit-keamanan-2026-12.md, 3 December 2026).
--
-- The browser writes straight to these tables, and their policies judged only the new row.
-- Nothing stopped a row from changing its identity (moving a membership into another circle)
-- or its history (a submission's status log). These triggers close that, mirroring the rules
-- the client already applies, so legitimate flows do not change.

-- ============ Shared helpers ============

-- True when p_prefix is the start of p_full (append-only jsonb arrays).
create or replace function public.jsonb_array_has_prefix(p_full jsonb, p_prefix jsonb)
returns boolean
language sql immutable
set search_path = ''
as $$
  select jsonb_typeof(p_full) = 'array'
    and jsonb_typeof(p_prefix) = 'array'
    and jsonb_array_length(p_full) >= jsonb_array_length(p_prefix)
    and not exists (
      select 1 from generate_series(0, jsonb_array_length(p_prefix) - 1) as i
      where p_full -> i is distinct from p_prefix -> i
    );
$$;

-- Rejects an UPDATE that changes any column named in the trigger arguments.
-- The service role and migrations (no auth.uid()) are not affected.
create or replace function public.lock_identity_columns()
returns trigger
language plpgsql security definer
set search_path = ''
as $$
declare
  col text;
begin
  if (select auth.uid()) is null then
    return new;
  end if;
  foreach col in array tg_argv loop
    if (to_jsonb(new) -> col) is distinct from (to_jsonb(old) -> col) then
      raise exception 'kolom % tidak boleh diubah', col using errcode = '42501';
    end if;
  end loop;
  return new;
end;
$$;

revoke all on function public.jsonb_array_has_prefix(jsonb, jsonb) from public, anon, authenticated;
revoke all on function public.lock_identity_columns() from public, anon, authenticated;

-- ============ RM-01: a membership row cannot move to another circle or person ============
create trigger group_members_lock_identity
  before update on public.group_members
  for each row execute function public.lock_identity_columns(
    'group_id', 'user_id', 'membership_id', 'joined_at'
  );

-- ============ RM-06: the same for event entries and class hand-ins ============
create trigger event_participants_lock_identity
  before update on public.event_participants
  for each row execute function public.lock_identity_columns('event_id', 'user_id', 'joined_at');

create trigger class_assignments_lock_identity
  before update on public.class_assignments
  for each row execute function public.lock_identity_columns(
    'id', 'slug', 'user_id', 'assignment_id'
  );

-- ============ RM-03: only the comment's author edits it, and it stays on its post ============
-- The post author's branch is removed: the app hides comments through personal marks,
-- never through this table.
drop policy community_comments_update on public.community_comments;
create policy community_comments_update on public.community_comments
  for update to authenticated
  using (author_id = (select auth.uid()))
  with check (author_id = (select auth.uid()) and public.can_read_post(post_id));

create trigger community_comments_lock_identity
  before update on public.community_comments
  for each row execute function public.lock_identity_columns('post_id', 'author_id', 'parent_id');

-- ============ RM-02: submissions follow the rules of submission-status.ts ============

-- Mirrors submitBlock and canAdd (submission-model.ts, submission-store.ts): a published project
-- that takes works, registration 'terdaftar', before closes_at, one document once, and at most
-- submission_rules.maxWorks active works.
create or replace function public.guard_submission_insert()
returns trigger
language plpgsql security definer
set search_path = ''
as $$
declare
  v_project public.projects;
  v_max integer;
  v_active integer;
begin
  if (select auth.uid()) is null then
    return new;
  end if;

  select * into v_project from public.projects where slug = new.slug;
  if not found or v_project.publication <> 'terbit' or v_project.submission_rules is null then
    raise exception 'proyek ini tidak menerima karya' using errcode = '42501';
  end if;
  if not public.is_registered_participant(new.slug) then
    raise exception 'hanya peserta terdaftar yang dapat mengirim karya' using errcode = '42501';
  end if;
  -- Five minutes of grace for clock skew between the writer's device and the server.
  if v_project.closes_at is not null and now() > v_project.closes_at + interval '5 minutes' then
    raise exception 'pengiriman karya sudah ditutup' using errcode = '42501';
  end if;
  if new.status <> 'terkirim'
     or jsonb_typeof(new.status_log) <> 'array'
     or jsonb_array_length(new.status_log) > 1
     or (jsonb_array_length(new.status_log) = 1
         and new.status_log -> 0 ->> 'status' is distinct from 'terkirim')
     or jsonb_typeof(new.versions) <> 'array'
     or jsonb_array_length(new.versions) > 1 then
    raise exception 'kiriman baru tidak valid' using errcode = '22023';
  end if;

  -- One writer, one project: serialise concurrent sends so the limit cannot be raced.
  perform pg_advisory_xact_lock(hashtextextended(new.slug || ':' || new.author_id::text, 0));
  if exists (
    select 1 from public.project_submissions
    where slug = new.slug and author_id = new.author_id
      and status <> 'ditarik' and doc_id = new.doc_id
  ) then
    raise exception 'dokumen ini sudah dikirim ke proyek ini' using errcode = '23505';
  end if;
  v_max := coalesce((v_project.submission_rules ->> 'maxWorks')::integer, 1);
  select count(*) into v_active from public.project_submissions
    where slug = new.slug and author_id = new.author_id and status <> 'ditarik';
  if v_active >= v_max then
    raise exception 'batas karya untuk proyek ini tercapai' using errcode = '23514';
  end if;
  return new;
end;
$$;

-- For everyone, identity is fixed and history is append-only. Staff (the project's Organizer,
-- Administrator, the assigned Editor) keep their decisions. The author may only withdraw
-- (from terkirim or perlu-revisi) or send a revision (from perlu-revisi, at most two rounds,
-- before dueAt), each adding exactly one entry by 'peserta' (withRevision, withWithdrawal).
create or replace function public.guard_submission_update()
returns trigger
language plpgsql security definer
set search_path = ''
as $$
declare
  v_entry jsonb;
  v_due text;
  v_rounds integer;
begin
  if (select auth.uid()) is null then
    return new;
  end if;

  if new.id <> old.id or new.slug <> old.slug or new.author_id <> old.author_id
     or date_trunc('milliseconds', new.submitted_at)
        <> date_trunc('milliseconds', old.submitted_at)
     or date_trunc('milliseconds', new.originality_agreed_at)
        <> date_trunc('milliseconds', old.originality_agreed_at) then
    raise exception 'identitas kiriman tidak boleh diubah' using errcode = '42501';
  end if;
  if not public.jsonb_array_has_prefix(new.status_log, old.status_log)
     or not public.jsonb_array_has_prefix(new.versions, old.versions) then
    raise exception 'riwayat kiriman tidak boleh diubah' using errcode = '42501';
  end if;

  if public.can_manage_project(old.slug) or public.is_assigned_staff(old.slug, 'editor') then
    return new;
  end if;

  -- The author.
  if (new.title, new.genre, new.note, new.synopsis, new.package_name)
     is distinct from (old.title, old.genre, old.note, old.synopsis, old.package_name) then
    raise exception 'isian kiriman tidak boleh diubah' using errcode = '42501';
  end if;
  if jsonb_array_length(new.status_log) <> jsonb_array_length(old.status_log) + 1 then
    raise exception 'setiap perubahan menambah tepat satu catatan' using errcode = '42501';
  end if;
  v_entry := new.status_log -> -1;
  if v_entry ->> 'status' is distinct from new.status
     or v_entry ->> 'by' is distinct from 'peserta' then
    raise exception 'catatan status tidak valid' using errcode = '42501';
  end if;

  if new.status = 'ditarik' then
    if old.status not in ('terkirim', 'perlu-revisi')
       or new.versions <> old.versions
       or (new.doc_id, new.doc_title) is distinct from (old.doc_id, old.doc_title) then
      raise exception 'kiriman ini tidak dapat ditarik' using errcode = '42501';
    end if;
  elsif new.status = 'revisi-terkirim' then
    if old.status <> 'perlu-revisi'
       or jsonb_array_length(new.versions) <> jsonb_array_length(old.versions) + 1 then
      raise exception 'revisi tidak valid' using errcode = '42501';
    end if;
    select count(*) into v_rounds
      from jsonb_array_elements(old.status_log) as e
      where e ->> 'status' = 'revisi-terkirim';
    if v_rounds >= 2 then
      raise exception 'jatah revisi sudah habis' using errcode = '23514';
    end if;
    select t.e ->> 'dueAt' into v_due
      from jsonb_array_elements(old.status_log) with ordinality as t(e, i)
      where t.e ->> 'status' = 'perlu-revisi'
      order by t.i desc
      limit 1;
    if v_due is not null
       and now() > to_timestamp(v_due::double precision / 1000) + interval '5 minutes' then
      raise exception 'tenggat revisi sudah lewat' using errcode = '42501';
    end if;
  else
    raise exception 'peserta tidak dapat mengubah status ini' using errcode = '42501';
  end if;
  return new;
end;
$$;

revoke all on function public.guard_submission_insert() from public, anon, authenticated;
revoke all on function public.guard_submission_update() from public, anon, authenticated;

create trigger project_submissions_guard_insert
  before insert on public.project_submissions
  for each row execute function public.guard_submission_insert();

create trigger project_submissions_guard_update
  before update on public.project_submissions
  for each row execute function public.guard_submission_update();
