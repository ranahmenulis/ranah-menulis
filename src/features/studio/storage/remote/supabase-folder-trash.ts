import type { PostgrestError, SupabaseClient } from "@supabase/supabase-js";
import { notifyDocumentListChanged } from "../document-events";
import type { DocumentStore } from "../document-store";
import { folderFromRow, isUuid, type FolderRow } from "./row-mapping";

type FolderTrash = Pick<DocumentStore, "trashFolder" | "restoreFolder" | "deleteFolder">;

function check<T>(res: { data: T; error: PostgrestError | null }): T {
  if (res.error) throw new Error(res.error.message, { cause: res.error });
  return res.data;
}

/**
 * Removing folders and books in the account (migration 0016). Book moves and the permanent delete
 * go through `studio_*` functions so the chapters move in the same transaction; a plain folder is
 * a plain delete, and the foreign keys move its documents and books to the top level.
 */
export function createSupabaseFolderTrash(client: SupabaseClient): FolderTrash {
  async function move(name: string, id: string) {
    if (!isUuid(id)) return null;
    const row = check(await client.rpc(name, { p_id: id })) as FolderRow | null;
    if (!row) return null;
    notifyDocumentListChanged();
    return folderFromRow(row);
  }

  return {
    trashFolder: (id) => move("studio_trash_folder", id),
    restoreFolder: (id) => move("studio_restore_folder", id),

    async deleteFolder(id) {
      if (!isUuid(id)) return false;
      const folder = check(
        await client.from("studio_folders").select("kind,deleted_at").eq("id", id).maybeSingle(),
      ) as Pick<FolderRow, "kind" | "deleted_at"> | null;
      if (!folder) return false;
      let removed: boolean;
      if (folder.kind === "book") {
        const ids = check(await client.rpc("studio_delete_folder_permanently", { p_id: id }));
        removed = ids !== null;
      } else {
        const rows = check(
          await client.from("studio_folders").delete().eq("id", id).select("id"),
        ) as { id: string }[] | null;
        removed = (rows?.length ?? 0) > 0;
      }
      if (removed) notifyDocumentListChanged();
      return removed;
    },
  };
}
