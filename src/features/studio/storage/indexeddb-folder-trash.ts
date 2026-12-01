import { notifyDocumentListChanged } from "./document-events";
import type { DocumentStore, StudioDocument, StudioFolder } from "./document-store";
import {
  planDeletePlainFolder,
  planPurgeFolder,
  planRestoreFolder,
  planTrashFolder,
} from "./folder-trash";

type Idb = {
  db: () => Promise<IDBDatabase>;
  request: <T>(req: IDBRequest<T>) => Promise<T>;
  done: (tx: IDBTransaction) => Promise<void>;
  stores: { docs: string; folders: string; versions: string };
};

type FolderTrash = Pick<DocumentStore, "trashFolder" | "restoreFolder" | "deleteFolder">;

/** Removing folders and books on this device (see folder-trash.ts), each in one transaction. */
export function createIdbFolderTrash({ db, request, done, stores }: Idb): FolderTrash {
  async function read(mode: IDBTransactionMode, id: string, withVersions = false) {
    const names = [stores.docs, stores.folders, ...(withVersions ? [stores.versions] : [])];
    const tx = (await db()).transaction(names, mode);
    const folders = tx.objectStore(stores.folders);
    const docs = tx.objectStore(stores.docs);
    const [folder, allDocs] = await Promise.all([
      request(folders.get(id)) as Promise<StudioFolder | undefined>,
      request(docs.getAll()) as Promise<StudioDocument[]>,
    ]);
    return { tx, folders, docs, folder, allDocs };
  }

  async function move(id: string, trash: boolean) {
    const { tx, folders, docs, folder, allDocs } = await read("readwrite", id);
    const now = Date.now();
    const plan = trash
      ? planTrashFolder(folder, allDocs, now)
      : planRestoreFolder(folder, allDocs, now);
    if (plan) {
      folders.put(plan.folder);
      for (const doc of plan.docs) docs.put(doc);
    }
    await done(tx);
    if (plan) notifyDocumentListChanged();
    return plan?.folder ?? null;
  }

  return {
    trashFolder: (id) => move(id, true),
    restoreFolder: (id) => move(id, false),

    async deleteFolder(id) {
      const { tx, folders, docs, folder, allDocs } = await read("readwrite", id, true);
      let removed = false;
      const purge = planPurgeFolder(folder, allDocs);
      if (purge) {
        const versions = tx.objectStore(stores.versions);
        for (const docId of purge) {
          docs.delete(docId);
          const keys = (await request(versions.index("docId").getAllKeys(docId))) as IDBValidKey[];
          for (const key of keys) versions.delete(key);
        }
        folders.delete(id);
        removed = true;
      } else {
        const allFolders = (await request(folders.getAll())) as StudioFolder[];
        const plain = planDeletePlainFolder(folder, allDocs, allFolders);
        if (plain) {
          for (const doc of plain.docs) docs.put(doc);
          for (const book of plain.books) folders.put(book);
          folders.delete(id);
          removed = true;
        }
      }
      await done(tx);
      if (removed) notifyDocumentListChanged();
      return removed;
    },
  };
}
