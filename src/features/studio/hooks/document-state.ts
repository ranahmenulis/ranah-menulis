import type { JSONContent } from "@tiptap/react";
import { sanitizeLayout, type DocumentLayout } from "../document-layout";
import { sanitizeTargets, type DocumentTarget } from "../document-targets";
import type { DocumentStore, SaveInput, StudioDocument } from "../storage/document-store";
import { versionId } from "../versions";

export const EMPTY_DOC: JSONContent = { type: "doc", content: [{ type: "paragraph" }] };
export const AUTOSAVE_DELAY_MS = 800;
export const RETRY_DELAY_MS = 5000;

export type LoadState = "loading" | "ready" | "missing" | "archived" | "error";
export type SaveStatus = "draft" | "saved" | "saving" | "failed";
export type ConflictChoice = "local" | "remote" | "both";
export type Conflict = { local: SaveInput; remote: StudioDocument };

export const blankLatest = (): LatestDocument => ({
  title: "",
  heading: "",
  content: EMPTY_DOC,
  words: 0,
  targets: [],
});

export const blankInitial = () => ({ title: "", heading: "", content: EMPTY_DOC });

export function restoredLatest(
  target: { title: string; heading?: string; content: JSONContent; wordCount: number },
  current: Pick<LatestDocument, "targets" | "layout">,
): LatestDocument {
  return {
    title: target.title,
    heading: target.heading ?? target.title,
    content: target.content,
    words: target.wordCount,
    targets: current.targets,
    layout: current.layout,
  };
}

/** What the editor holds right now and would write on the next save. */
export type LatestDocument = {
  title: string;
  heading: string;
  content: JSONContent;
  words: number;
  targets: DocumentTarget[];
  /** Stays undefined until the writer changes it (or the stored document already has one). */
  layout?: DocumentLayout;
};

export function isBlankDraft(
  version: number,
  title: string,
  heading: string,
  words: number,
): boolean {
  return version === 0 && title.trim() === "" && heading.trim() === "" && words === 0;
}

/** A stored layout is repaired field by field; a document that never had one keeps none. */
export function storedLayout(layout: unknown): DocumentLayout | undefined {
  return layout ? sanitizeLayout(layout) : undefined;
}

/** What the editor holds right after opening a stored document. */
export function latestOf(doc: StudioDocument): LatestDocument {
  return {
    title: doc.title,
    // Legacy documents created before heading separation keep their title as the initial canvas heading.
    heading: doc.heading ?? doc.title,
    content: doc.content,
    words: doc.wordCount,
    targets: sanitizeTargets(doc.targets),
    layout: storedLayout(doc.layout),
  };
}

/** What one save writes. The folder only travels with the first save of a new document. */
export function saveInputOf(
  id: string,
  latest: LatestDocument,
  firstSave: boolean,
  folderId: string | null,
): SaveInput {
  const { title, heading, content, words, targets, layout } = latest;
  return {
    id,
    title,
    heading,
    content,
    wordCount: words,
    targets,
    ...(layout ? { layout } : {}),
    ...(firstSave && folderId ? { folderId } : {}),
  };
}

/** The folder a new document is filed in, or null when it is gone (or none was asked for). */
export async function existingFolderId(
  store: DocumentStore,
  folderId: string | undefined,
): Promise<string | null> {
  if (!folderId) return null;
  const folders = await store.listFolders();
  return folders.some((f) => f.id === folderId && f.deletedAt == null) ? folderId : null;
}

/**
 * Keeps what is written now as a version before an older one is put back, so the restore can
 * itself be undone. False when the version could not be stored (nothing has been changed then).
 */
export async function storeRestoreSnapshot(
  store: DocumentStore,
  docId: string,
  version: number,
  latest: LatestDocument,
): Promise<boolean> {
  try {
    await store.addVersion({
      id: versionId(docId, version),
      docId,
      savedAt: Date.now(),
      title: latest.title,
      heading: latest.heading,
      content: latest.content,
      wordCount: latest.words,
      reason: "pemulihan",
    });
    return true;
  } catch {
    return false;
  }
}
