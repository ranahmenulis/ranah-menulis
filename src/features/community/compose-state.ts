import { compose as idCompose } from "./copy/compose-id";
import { charsOf, MAX_POST_CHARS } from "./post-model";
import type { StoredPost } from "./storage/post-store";
import type { PostBlock, PostImage } from "./types";

/**
 * A post is a title, some text and an optional photo, written directly in Community (client
 * Wafiy, 29 November 2026): no kind, no genre, no audience choice. Everything published here is
 * public; private writing lives in the Studio.
 */
export type ComposeState = {
  title: string;
  directBlocks: PostBlock[];
  /** One optional photo, already resized and re-encoded; its alt text is required to publish. */
  image: PostImage | null;
  draftId: string | null;
};

export const initialCompose: ComposeState = {
  title: "",
  directBlocks: [],
  image: null,
  draftId: null,
};

export type ComposeAction =
  | { type: "title"; value: string }
  | { type: "direct"; blocks: PostBlock[] }
  | { type: "image"; image: PostImage | null }
  | { type: "saved"; draftId: string }
  | { type: "load"; post: StoredPost }
  | { type: "reset" };

export function composeReducer(state: ComposeState, action: ComposeAction): ComposeState {
  switch (action.type) {
    case "title":
      return { ...state, title: action.value };
    case "direct":
      return { ...state, directBlocks: action.blocks };
    case "image":
      return { ...state, image: action.image };
    case "saved":
      return { ...state, draftId: action.draftId };
    case "load":
      return loadDraft(action.post);
    case "reset":
      return initialCompose;
  }
}

/**
 * A draft reopens as plain text. A draft written before this simplification may carry a kind, a
 * genre or an audience; they are dropped here, so publishing it now makes it public.
 */
function loadDraft(p: StoredPost): ComposeState {
  return {
    ...initialCompose,
    draftId: p.id,
    title: p.title,
    directBlocks: p.blocks,
    image: p.image ?? null,
  };
}

/** The text that would become public: what was written. */
export const publicBlocks = (state: ComposeState): PostBlock[] => state.directBlocks;

export type Missing = "title" | "text" | "imageAlt";

/** What still stands between this form and "Terbitkan" (title is no longer required, FB-0112-02). */
export function missingFor(state: ComposeState): Missing[] {
  const missing: Missing[] = [];
  if (publicBlocks(state).length === 0) missing.push("text");
  if (state.image && !state.image.alt.trim()) missing.push("imageAlt");
  return missing;
}

export const isTooLong = (state: ComposeState) => charsOf(publicBlocks(state)) > MAX_POST_CHARS;

/** Publishing requires body text within the 1,500-character limit (and image alt text if attached). */
export const canPublish = (state: ComposeState) =>
  missingFor(state).length === 0 && !isTooLong(state);

type HintCopy = { missingHint: string; missing: Record<Missing, string> };

/** "Untuk menerbitkan, lengkapi judul dan teks." Null when nothing is missing. */
export function missingHint(
  state: ComposeState,
  copy: HintCopy = idCompose.form,
  locale: "id" | "en" = "id",
): string | null {
  const missing = missingFor(state);
  if (missing.length === 0) return null;
  const parts = missing.map((m) => copy.missing[m]);
  const and = locale === "en" && parts.length > 2 ? ", and " : locale === "en" ? " and " : " dan ";
  const list =
    parts.length === 1 ? parts[0] : `${parts.slice(0, -1).join(", ")}${and}${parts.at(-1)}`;
  return copy.missingHint.replace("{list}", list);
}

/** A draft keeps whatever is there, including gaps. It needs only something worth keeping. */
export const canSaveDraft = (state: ComposeState) =>
  state.title.trim().length > 0 || publicBlocks(state).length > 0;

/**
 * The stored record. `kind` stays "prolog" only because the database requires one of its two
 * values; a post without a genre is shown as a plain post, so the kind is never displayed.
 */
export function toStored(
  state: ComposeState,
  id: string,
  status: StoredPost["status"],
  now: number,
): StoredPost {
  return {
    id,
    status,
    title: state.title.trim(),
    kind: "prolog",
    genre: null,
    blocks: publicBlocks(state),
    sourceTitle: null,
    sourceDocId: null,
    visibility: "publik",
    image: state.image ? { ...state.image, alt: state.image.alt.trim() } : undefined,
    updatedAt: now,
    publishedAt: status === "published" ? now : undefined,
  };
}
