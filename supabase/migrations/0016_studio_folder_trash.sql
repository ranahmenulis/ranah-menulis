-- FB-0112-08 / FB-0112-11: folders and books can be removed.
--
-- * A plain folder is only a grouping: deleting it removes the row at once and the foreign keys
--   (`on delete set null`) move its documents and books back to the top level. Nothing is lost.
-- * A book goes to Sampah together with its chapters. The book and the chapters it takes along
--   share one timestamp in `deleted_at`, so a restore brings back exactly those chapters; a
--   chapter that was already in Sampah before stays there. Archived chapters go along too (their
--   `archived_at` is kept, so a restore puts them back in Arsip).
-- * Only a book in Sampah can be deleted for good, and only with the chapters trashed with it.

alter table public.studio_folders add column deleted_at timestamptz;
alter table public.studio_folders
  add constraint studio_folders_trash_book_only check (deleted_at is null or kind = 'book');

grant delete on public.studio_folders to authenticated;
create policy studio_folders_delete on public.studio_folders
  for delete to authenticated
  using ((select auth.uid()) = owner_id and (kind is null or deleted_at is not null));

-- Book to Sampah, with its chapters (atomic). Returns the folder row, or null when it is not an
-- active book of the caller.
create function public.studio_trash_folder(p_id uuid)
returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_now timestamptz := now();
  v_folder public.studio_folders;
begin
  if v_uid is null then raise exception 'akses ditolak' using errcode = '42501'; end if;
  select * into v_folder from public.studio_folders
   where id = p_id and owner_id = v_uid for update;
  if not found or v_folder.kind is distinct from 'book' or v_folder.deleted_at is not null then
    return null;
  end if;

  update public.studio_documents
     set deleted_at = v_now, version = version + 1, updated_at = v_now
   where owner_id = v_uid and folder_id = p_id and deleted_at is null;

  update public.studio_folders set deleted_at = v_now where id = p_id returning * into v_folder;
  return to_jsonb(v_folder);
end;
$$;

-- Book back from Sampah, with the chapters that went with it.
create function public.studio_restore_folder(p_id uuid)
returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_now timestamptz := now();
  v_folder public.studio_folders;
begin
  if v_uid is null then raise exception 'akses ditolak' using errcode = '42501'; end if;
  select * into v_folder from public.studio_folders
   where id = p_id and owner_id = v_uid for update;
  if not found or v_folder.deleted_at is null then return null; end if;

  update public.studio_documents
     set deleted_at = null, version = version + 1, updated_at = v_now
   where owner_id = v_uid and folder_id = p_id and deleted_at = v_folder.deleted_at;

  update public.studio_folders set deleted_at = null where id = p_id returning * into v_folder;
  return to_jsonb(v_folder);
end;
$$;

-- A book in Sampah deleted for good, with the chapters trashed with it (their versions go through
-- the cascade). Returns the removed chapter ids, or null when the book is not in Sampah.
create function public.studio_delete_folder_permanently(p_id uuid)
returns uuid[]
language plpgsql security definer set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_folder public.studio_folders;
  v_ids uuid[];
begin
  if v_uid is null then raise exception 'akses ditolak' using errcode = '42501'; end if;
  select * into v_folder from public.studio_folders
   where id = p_id and owner_id = v_uid for update;
  if not found or v_folder.deleted_at is null then return null; end if;

  with removed as (
    delete from public.studio_documents
     where owner_id = v_uid and folder_id = p_id and deleted_at = v_folder.deleted_at
    returning id
  )
  select coalesce(array_agg(id), '{}') into v_ids from removed;

  delete from public.studio_folders where id = p_id;
  return v_ids;
end;
$$;

revoke all on function public.studio_trash_folder(uuid) from public, anon;
revoke all on function public.studio_restore_folder(uuid) from public, anon;
revoke all on function public.studio_delete_folder_permanently(uuid) from public, anon;
grant execute on function public.studio_trash_folder(uuid) to authenticated;
grant execute on function public.studio_restore_folder(uuid) to authenticated;
grant execute on function public.studio_delete_folder_permanently(uuid) to authenticated;
