-- 0013: Pisahkan Nama Dokumen (`title`) dan Judul Tulisan di kanvas (`heading`) pada Studio (FB-3011-22 & FB-3011-24).
-- Dokumen lama di-backfill dengan `heading = title` agar judul tulisan yang sudah ada tetap tampil di kanvas.

alter table public.studio_documents
  add column if not exists heading text check (heading is null or char_length(heading) <= 500);

alter table public.studio_versions
  add column if not exists heading text check (heading is null or char_length(heading) <= 500);

update public.studio_documents
   set heading = title
 where heading is null;

update public.studio_versions
   set heading = title
 where heading is null;

-- Perbarui `studio_put_version` agar ikut menyimpan `heading`.
create or replace function public.studio_put_version(p_doc uuid, p_owner uuid, e jsonb)
returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if e ->> 'id' is null or left(e ->> 'id', length(p_doc::text) + 2) <> p_doc::text || ':v' then
    raise exception 'versi tidak cocok dengan dokumen' using errcode = '22023';
  end if;
  insert into public.studio_versions (id, doc_id, owner_id, saved_at, title, heading, content, word_count, reason)
  values (
    e ->> 'id', p_doc, p_owner,
    to_timestamp((e ->> 'savedAt')::double precision / 1000),
    coalesce(e ->> 'title', ''),
    coalesce(e ->> 'heading', e ->> 'title', ''),
    e -> 'content', (e ->> 'wordCount')::integer, e ->> 'reason'
  )
  on conflict (id) do update
    set saved_at = excluded.saved_at, title = excluded.title, heading = excluded.heading,
        content = excluded.content, word_count = excluded.word_count, reason = excluded.reason;
end;
$$;

-- Drop signature lama `studio_save_document` & `studio_insert_copy` agar tidak ada overload ambigu di PostgREST.
drop function if exists public.studio_save_document(
  uuid, text, jsonb, integer, integer, jsonb, jsonb, uuid, date, integer, jsonb, jsonb
);

create function public.studio_save_document(
  p_id uuid,
  p_title text,
  p_content jsonb,
  p_word_count integer,
  p_base_version integer,
  p_targets jsonb default null,
  p_layout jsonb default null,
  p_folder_id uuid default null,
  p_day date default null,
  p_doc_words integer default null,
  p_activity jsonb default null,
  p_versions jsonb default '[]'::jsonb,
  p_heading text default null
)
returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_doc public.studio_documents;
  v_docs jsonb;
  v_act jsonb;
  v_hour text;
  v_added integer;
  v_progress jsonb := null;
  e jsonb;
begin
  if v_uid is null then raise exception 'akses ditolak' using errcode = '42501'; end if;

  select * into v_doc from public.studio_documents where id = p_id for update;
  if found then
    if v_doc.owner_id <> v_uid then raise exception 'akses ditolak' using errcode = '42501'; end if;
    if v_doc.version <> p_base_version then
      return jsonb_build_object('ok', false, 'conflict', to_jsonb(v_doc));
    end if;
    update public.studio_documents
       set title = p_title,
           heading = coalesce(p_heading, heading),
           content = p_content,
           word_count = p_word_count,
           version = version + 1,
           updated_at = now(),
           targets = coalesce(p_targets, targets),
           layout = coalesce(p_layout, layout)
     where id = p_id
     returning * into v_doc;
  else
    insert into public.studio_documents
      (id, owner_id, folder_id, title, heading, content, word_count, targets, layout)
    values (
      p_id, v_uid, p_folder_id, p_title, coalesce(p_heading, ''), p_content, p_word_count,
      p_targets, p_layout
    )
    returning * into v_doc;
  end if;

  if p_day is not null then
    if abs(p_day - current_date) > 2 then
      raise exception 'tanggal catatan di luar batas' using errcode = '22023';
    end if;
    insert into public.studio_daily_log (owner_id, day) values (v_uid, p_day)
      on conflict do nothing;
    select docs, activity into v_docs, v_act
      from public.studio_daily_log where owner_id = v_uid and day = p_day for update;

    if p_doc_words is not null then
      if p_doc_words not between 0 and 10000000 then
        raise exception 'jumlah kata tidak valid' using errcode = '22023';
      end if;
      v_docs := v_docs || jsonb_build_object(
        p_id::text, jsonb_build_object('title', p_title, 'words', p_doc_words)
      );
    end if;

    if p_activity is not null then
      v_act := coalesce(v_act, '{"wordsReduced":0,"wordsAddedByHour":{}}'::jsonb);
      v_act := jsonb_set(
        v_act, '{wordsReduced}',
        to_jsonb(coalesce((v_act ->> 'wordsReduced')::integer, 0)
                 + greatest(coalesce((p_activity ->> 'reduced')::integer, 0), 0))
      );
      v_added := greatest(coalesce((p_activity ->> 'added')::integer, 0), 0);
      if v_added > 0 then
        v_hour := ((p_activity ->> 'hour')::integer)::text;
        if (p_activity ->> 'hour')::integer not between 0 and 23 then
          raise exception 'jam tidak valid' using errcode = '22023';
        end if;
        v_act := jsonb_set(
          v_act, array['wordsAddedByHour', v_hour],
          to_jsonb(coalesce((v_act -> 'wordsAddedByHour' ->> v_hour)::integer, 0) + v_added), true
        );
      end if;
    end if;

    update public.studio_daily_log set docs = v_docs, activity = v_act
     where owner_id = v_uid and day = p_day;
    v_progress := jsonb_build_object('day', p_day, 'docs', v_docs, 'activity', v_act);
  end if;

  for e in select * from jsonb_array_elements(coalesce(p_versions, '[]'::jsonb)) loop
    perform public.studio_put_version(p_id, v_uid, e);
  end loop;
  perform public.studio_prune_versions(p_id);

  return jsonb_build_object('ok', true, 'doc', to_jsonb(v_doc), 'progress', v_progress);
end;
$$;

-- Perbarui `studio_update_meta` agar juga mendukung `heading` bila dikirim di patch.
create or replace function public.studio_update_meta(p_id uuid, p_patch jsonb)
returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_doc public.studio_documents;
begin
  if v_uid is null then raise exception 'akses ditolak' using errcode = '42501'; end if;
  select * into v_doc from public.studio_documents where id = p_id and owner_id = v_uid for update;
  if not found or (v_doc.deleted_at is null and v_doc.archived_at is not null) then return null; end if;

  update public.studio_documents set
    title      = case when p_patch ? 'title' then coalesce(p_patch ->> 'title', '') else title end,
    heading    = case when p_patch ? 'heading' then coalesce(p_patch ->> 'heading', '') else heading end,
    folder_id  = case when p_patch ? 'folderId' then (p_patch ->> 'folderId')::uuid else folder_id end,
    deleted_at = case when p_patch ? 'deletedAt'
                   then to_timestamp((p_patch ->> 'deletedAt')::double precision / 1000)
                   else deleted_at end,
    synopsis   = case when p_patch ? 'synopsis' then p_patch ->> 'synopsis' else synopsis end,
    targets    = case when p_patch ? 'targets'
                   then nullif(p_patch -> 'targets', 'null'::jsonb) else targets end,
    cover      = case when p_patch ? 'cover'
                   then nullif(p_patch -> 'cover', 'null'::jsonb) else cover end,
    version    = version + 1,
    updated_at = now()
   where id = p_id
   returning * into v_doc;
  return to_jsonb(v_doc);
end;
$$;

drop function if exists public.studio_insert_copy(
  uuid, text, jsonb, integer, uuid, text, text[], text, jsonb, jsonb, jsonb
);

create function public.studio_insert_copy(
  p_id uuid, p_title text, p_content jsonb, p_word_count integer,
  p_folder_id uuid default null, p_kind text default null, p_tags text[] default null,
  p_synopsis text default null, p_targets jsonb default null, p_layout jsonb default null,
  p_cover jsonb default null, p_heading text default null
)
returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_doc public.studio_documents;
begin
  if v_uid is null then raise exception 'akses ditolak' using errcode = '42501'; end if;
  insert into public.studio_documents
    (id, owner_id, folder_id, title, heading, content, word_count, kind, tags, synopsis, targets, layout, cover)
  values
    (p_id, v_uid, p_folder_id, p_title, coalesce(p_heading, ''), p_content, p_word_count, p_kind,
     p_tags, p_synopsis, p_targets, p_layout, p_cover)
  returning * into v_doc;
  return to_jsonb(v_doc);
end;
$$;

create or replace function public.studio_duplicate_active(p_source uuid, p_new_id uuid, p_title text)
returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_src public.studio_documents;
  v_doc public.studio_documents;
begin
  if v_uid is null then raise exception 'akses ditolak' using errcode = '42501'; end if;
  select * into v_src from public.studio_documents where id = p_source and owner_id = v_uid;
  if not found or v_src.deleted_at is not null or v_src.archived_at is not null then return null; end if;
  insert into public.studio_documents
    (id, owner_id, folder_id, title, heading, content, word_count, kind, tags, layout)
  values
    (p_new_id, v_uid, v_src.folder_id, p_title, coalesce(v_src.heading, v_src.title), v_src.content,
     v_src.word_count, v_src.kind, v_src.tags, v_src.layout)
  returning * into v_doc;
  return to_jsonb(v_doc);
end;
$$;

create or replace function public.studio_import_document(p_doc jsonb)
returns boolean
language plpgsql security definer set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_folder uuid := (p_doc ->> 'folderId')::uuid;
  v_updated timestamptz :=
    coalesce(to_timestamp((p_doc ->> 'updatedAt')::double precision / 1000), now());
  n integer;
begin
  if v_uid is null then raise exception 'akses ditolak' using errcode = '42501'; end if;
  if v_folder is not null and not exists (
    select 1 from public.studio_folders where id = v_folder and owner_id = v_uid
  ) then
    v_folder := null;
  end if;
  insert into public.studio_documents (
    id, owner_id, folder_id, title, heading, content, word_count, version, created_at, updated_at,
    deleted_at, archived_at, kind, tags, synopsis, cover, targets, layout
  ) values (
    (p_doc ->> 'id')::uuid, v_uid, v_folder,
    coalesce(p_doc ->> 'title', ''),
    coalesce(p_doc ->> 'heading', p_doc ->> 'title', ''),
    p_doc -> 'content',
    coalesce((p_doc ->> 'wordCount')::integer, 0),
    greatest(coalesce((p_doc ->> 'version')::integer, 1), 1),
    coalesce(to_timestamp((p_doc ->> 'createdAt')::double precision / 1000), v_updated), v_updated,
    to_timestamp((p_doc ->> 'deletedAt')::double precision / 1000),
    to_timestamp((p_doc ->> 'archivedAt')::double precision / 1000),
    p_doc ->> 'kind',
    case when p_doc ? 'tags' and jsonb_typeof(p_doc -> 'tags') = 'array'
         then array(select jsonb_array_elements_text(p_doc -> 'tags')) end,
    p_doc ->> 'synopsis', nullif(p_doc -> 'cover', 'null'::jsonb),
    nullif(p_doc -> 'targets', 'null'::jsonb), nullif(p_doc -> 'layout', 'null'::jsonb)
  )
  on conflict (id) do nothing;
  get diagnostics n = row_count;
  return n = 1;
end;
$$;

revoke execute on function
  public.studio_save_document(uuid, text, jsonb, integer, integer, jsonb, jsonb, uuid, date, integer, jsonb, jsonb, text),
  public.studio_insert_copy(uuid, text, jsonb, integer, uuid, text, text[], text, jsonb, jsonb, jsonb, text)
  from public, anon;

grant execute on function
  public.studio_save_document(uuid, text, jsonb, integer, integer, jsonb, jsonb, uuid, date, integer, jsonb, jsonb, text),
  public.studio_insert_copy(uuid, text, jsonb, integer, uuid, text, text[], text, jsonb, jsonb, jsonb, text)
  to authenticated;
