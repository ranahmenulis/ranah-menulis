"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  summarizeDocument,
  type DocumentStore,
  type DocumentSummary,
  type StudioDocument,
  type StudioFolder,
  type FolderInit,
  type FolderPatch,
} from "../storage/document-store";
import { onDocumentListChanged } from "../storage/document-events";
import { isTrashedFolder } from "../storage/folder-trash";

export type DocumentList<T extends DocumentSummary = DocumentSummary> = {
  status: "loading" | "ready" | "error";
  /** When the list was read; relative times ("2 jam lalu") are measured from here. */
  loadedAt: number;
  docs: T[];
  /** Folders and books outside Sampah. */
  folders: StudioFolder[];
  /** Books in Sampah (their chapters are in `docs` with the same `deletedAt`). */
  trashedBooks: StudioFolder[];
  reload: () => void;
  rename: (id: string, title: string) => Promise<void>;
  updateClassification: DocumentStore["updateClassification"];
  duplicateActive: DocumentStore["duplicateActive"];
  setArchived: DocumentStore["setArchived"];
  moveTo: (id: string, folderId: string | null) => Promise<void>;
  trash: (id: string) => Promise<boolean>;
  restore: (id: string) => Promise<void>;
  deleteForever: (id: string) => Promise<void>;
  createFolder: (name: string, init?: FolderInit) => Promise<void>;
  updateFolder: (id: string, patch: FolderPatch) => Promise<void>;
  renameFolder: (id: string, name: string) => Promise<void>;
  /** A book and its chapters to Sampah; false when it changed elsewhere first. */
  trashBook: (id: string) => Promise<boolean>;
  restoreBook: (id: string) => Promise<void>;
  /** A plain folder at once, or a book from Sampah for good; false when nothing was removed. */
  deleteFolder: (id: string) => Promise<boolean>;
};

const nowMs = () => Date.now();

const fullDocuments = {
  read: (store: DocumentStore) => store.list(),
  project: (doc: StudioDocument) => doc,
};
const documentSummaries = {
  read: (store: DocumentStore, signal: AbortSignal) => store.listSummaries(signal),
  project: summarizeDocument,
};

export function useDocumentList(store: DocumentStore) {
  return useList(store, fullDocuments);
}

export function useDocumentSummaryList(store: DocumentStore) {
  return useList(store, documentSummaries);
}

function useList<T extends DocumentSummary>(
  store: DocumentStore,
  source: {
    read: (store: DocumentStore, signal: AbortSignal) => Promise<T[]>;
    project: (doc: StudioDocument) => T;
  },
): DocumentList<T> {
  const [status, setStatus] = useState<DocumentList["status"]>("loading");
  const [docs, setDocs] = useState<T[]>([]);
  const [folders, setFolders] = useState<StudioFolder[]>([]);
  const [loadedAt, setLoadedAt] = useState(0);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    Promise.all([source.read(store, signal), store.listFolders()])
      .then(([list, folderList]) => {
        if (signal.aborted) return;
        setDocs(list);
        setFolders(folderList);
        setLoadedAt(Date.now());
        setStatus("ready");
      })
      .catch(() => !signal.aborted && setStatus("error"));
    return () => controller.abort();
  }, [store, source, attempt]);

  // Same arrays between renders, so memoized search candidates keep their identity.
  const activeFolders = useMemo(() => folders.filter((f) => !isTrashedFolder(f)), [folders]);
  const trashedBooks = useMemo(() => folders.filter(isTrashedFolder), [folders]);

  // Actions write, then reload: the list is small and this keeps one source of truth.
  const refresh = useCallback(() => setAttempt((n) => n + 1), []);
  useEffect(() => onDocumentListChanged(refresh), [refresh]);

  function reflect(doc: StudioDocument | null) {
    if (doc) {
      setDocs((current) => [...current.filter(({ id }) => id !== doc.id), source.project(doc)]);
    } else {
      refresh();
    }
    return doc;
  }

  const act = useCallback(
    <A extends unknown[]>(fn: (...args: A) => Promise<unknown>) =>
      async (...args: A) => {
        await fn(...args);
        refresh();
      },
    [refresh],
  );

  return {
    status,
    loadedAt,
    docs,
    folders: activeFolders,
    trashedBooks,
    reload: () => {
      setStatus("loading");
      refresh();
    },
    rename: act((id: string, title: string) => store.updateMeta(id, { title })),
    updateClassification: async (id, expected, changes) => {
      const result = await store.updateClassification(id, expected, changes);
      if (result.status === "saved") {
        setDocs((current) =>
          current.map((doc) => (doc.id === id ? source.project(result.doc) : doc)),
        );
        refresh();
      }
      return result;
    },
    duplicateActive: async (id) => reflect(await store.duplicateActive(id)),
    setArchived: async (id, archived) => reflect(await store.setArchived(id, archived)),
    moveTo: act((id: string, folderId: string | null) => store.updateMeta(id, { folderId })),
    trash: async (id) => {
      const doc = await store.updateMeta(id, { deletedAt: nowMs() });
      refresh();
      return doc !== null;
    },
    restore: act((id: string) => store.updateMeta(id, { deletedAt: null })),
    deleteForever: act((id: string) => store.deletePermanently(id)),
    createFolder: act((name: string, init?: FolderInit) => store.createFolder(name, init)),
    updateFolder: act((id: string, patch: FolderPatch) => store.updateFolder(id, patch)),
    renameFolder: act((id: string, name: string) => store.renameFolder(id, name)),
    trashBook: async (id) => {
      const folder = await store.trashFolder(id);
      refresh();
      return folder !== null;
    },
    restoreBook: act((id: string) => store.restoreFolder(id)),
    deleteFolder: async (id) => {
      const removed = await store.deleteFolder(id);
      refresh();
      return removed;
    },
  };
}
