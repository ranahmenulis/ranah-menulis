-- 0016's check let a plain folder carry deleted_at: `kind = 'book'` is NULL for a plain folder,
-- and a NULL check passes. Only a book may be in Sampah.
alter table public.studio_folders drop constraint studio_folders_trash_book_only;
alter table public.studio_folders
  add constraint studio_folders_trash_book_only
  check (deleted_at is null or kind is not distinct from 'book');
