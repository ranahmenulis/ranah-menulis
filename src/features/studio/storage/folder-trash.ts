import type { StudioDocument, StudioFolder } from "./document-store";

/**
 * Folder rules shared by every store (FB-0112-08, FB-0112-11), the same as migration 0016:
 * - a plain folder is only a grouping, so it is deleted at once and its documents and books move
 *   back to the top level;
 * - a book goes to Sampah with its chapters, all with one timestamp, so a restore brings back
 *   exactly the chapters that went with it (archived chapters too: they return to Arsip);
 * - only a book in Sampah can be deleted for good, with the chapters trashed together with it.
 */

type Located = Pick<StudioDocument, "folderId" | "deletedAt">;

export const isBookFolder = (folder: StudioFolder) => folder.kind === "book";
export const isTrashedFolder = (folder: StudioFolder) => folder.deletedAt != null;

/** The chapters that went to Sampah together with `folder`. */
export function chaptersTrashedWith<T extends Located>(folder: StudioFolder, docs: readonly T[]) {
  if (folder.deletedAt == null) return [];
  return docs.filter((d) => d.folderId === folder.id && d.deletedAt === folder.deletedAt);
}

type Plan = { folder: StudioFolder; docs: StudioDocument[] };

const touched = (doc: StudioDocument, deletedAt: number | null, now: number): StudioDocument => ({
  ...doc,
  deletedAt,
  version: doc.version + 1,
  updatedAt: now,
});

/** Book to Sampah; null when it is not an active book. */
export function planTrashFolder(
  folder: StudioFolder | undefined,
  docs: readonly StudioDocument[],
  now: number,
): Plan | null {
  if (!folder || !isBookFolder(folder) || isTrashedFolder(folder)) return null;
  return {
    folder: { ...folder, deletedAt: now },
    docs: docs
      .filter((d) => d.folderId === folder.id && d.deletedAt == null)
      .map((d) => touched(d, now, now)),
  };
}

/** Book back from Sampah; null when it is not in Sampah. */
export function planRestoreFolder(
  folder: StudioFolder | undefined,
  docs: readonly StudioDocument[],
  now: number,
): Plan | null {
  if (!folder || !isTrashedFolder(folder)) return null;
  const { deletedAt: _gone, ...rest } = folder;
  void _gone;
  return {
    folder: rest,
    docs: chaptersTrashedWith(folder, docs).map((d) => touched(d, null, now)),
  };
}

/** Ids of the chapters removed with a book deleted for good; null when it is not in Sampah. */
export function planPurgeFolder(
  folder: StudioFolder | undefined,
  docs: readonly StudioDocument[],
): string[] | null {
  if (!folder || !isTrashedFolder(folder)) return null;
  return chaptersTrashedWith(folder, docs).map((d) => d.id);
}

/** What deleting a plain folder changes: its documents and books move to the top level. */
export function planDeletePlainFolder(
  folder: StudioFolder | undefined,
  docs: readonly StudioDocument[],
  folders: readonly StudioFolder[],
): { docs: StudioDocument[]; books: StudioFolder[] } | null {
  if (!folder || isBookFolder(folder)) return null;
  return {
    docs: docs.filter((d) => d.folderId === folder.id).map((d) => ({ ...d, folderId: null })),
    books: folders
      .filter((f) => f.collectionId === folder.id)
      .map((f) => ({ ...f, collectionId: null })),
  };
}
