import { countWords } from "@/lib/text-stats";
import { readAccount, type Account } from "@/features/account/account-store";
import { ownAuthor } from "@/features/account/own-identity";
import { ME_ID, authors } from "./fixtures/authors";
import { fixtureComments } from "./fixtures/comments";
import { postsA } from "./fixtures/posts-a";
import { postsB } from "./fixtures/posts-b";
import { isDeletedComment, type StoredPost } from "./storage/post-store";
import type { Author, Comment, Post, PostBlock } from "./types";

/** COM-01: a post is a prolog or an excerpt of at most 500 words. */
export const MAX_POST_WORDS = 500;

/** Maximum character count for a published community post body. */
export const MAX_POST_CHARS = 2000;

/** Published posts can be edited by their author within 10 minutes of publishing (FB-0312-20). */
export const POST_EDIT_WINDOW_MS = 10 * 60 * 1000;

/** True when a published post is still within its 10-minute edit window. */
export function canEditPost(
  post: { status?: "draft" | "published"; publishedAt?: number },
  now: number,
): boolean {
  if (post.status === "draft") return false;
  return post.publishedAt !== undefined && now - post.publishedAt <= POST_EDIT_WINDOW_MS;
}

/** True when a published post was edited after publication (>5s avoids publish-time clock skew). */
export function isPostEdited(post: { publishedAt?: number; updatedAt?: number }): boolean {
  return (
    post.updatedAt !== undefined &&
    post.publishedAt !== undefined &&
    post.updatedAt - post.publishedAt > 5_000
  );
}

/** A note is a short text shown before its title (DESIGN.md 6.8). [usulan] threshold. */
const NOTE_MAX_WORDS = 45;

export const blocksText = (blocks: PostBlock[]) => blocks.map((b) => b.text).join(" ");

export const charsOf = (blocks: PostBlock[]) => blocksText(blocks).length;

export const wordsOf = (blocks: PostBlock[]) => countWords(blocksText(blocks));

/**
 * What a post is called wherever it is listed. Kind and genre are no longer shown (client Wafiy,
 * 29 November 2026): every post is a plain "Tulisan", old ones included. The stored values stay.
 */
export type PostLabels = { post: string };

const ID_LABELS: PostLabels = { post: "Tulisan" };

export const postLabel = (labels: PostLabels = ID_LABELS): string => labels.post;

export type TileForm = "note" | "titled" | "cover" | "image" | "inset";

/** A photo at least this much wider than tall can lead a wide tile. [usulan] */
const COVER_RATIO = 1.25;

/** A short text is a note; anything longer is shown under its title (DESIGN.md 6.8). */
export const isNote = (post: Post) => wordsOf(post.blocks) <= NOTE_MAX_WORDS;

/**
 * Which tile shape a post takes in Jelajahi (DESIGN.md 6.8). Without a photo: note or titled. With
 * one: a note keeps its text first and the photo below it ("inset"); a titled post with a
 * landscape photo becomes a wide tile led by the photo ("cover"), otherwise the photo sits above
 * the title in a normal tile ("image").
 */
export function tileForm(post: Post): TileForm {
  const note = isNote(post);
  if (!post.image) return note ? "note" : "titled";
  if (note) return "inset";
  return post.image.width / post.image.height >= COVER_RATIO ? "cover" : "image";
}

/** First block that is running text; used as the excerpt under a title. */
export function excerptOf(post: Post): string {
  return (post.blocks.find((b) => b.type !== "heading") ?? post.blocks[0])?.text ?? "";
}

const authorIndex = new Map(authors.map((a) => [a.id, a]));

/** Adds real author profiles fetched from the database so `authorOf` resolves their names. */
export function registerAuthors(list: readonly Author[]): void {
  for (const author of list) authorIndex.set(author.id, author);
}

/** Returns a fixture or DB-registered author without synthesizing a fallback entry. */
export function registeredAuthor(id: string): Author | undefined {
  return authorIndex.get(id);
}

/**
 * The author behind an id. The reader's own entry follows the saved account (name, username), so
 * a registered account is not shown as the dummy reader. Pass `account` from `useAccount()` in
 * components that must re-render when the account changes.
 */
export function authorOf(id: string, account: Account = readAccount()): Author {
  if (id === ME_ID) return ownAuthor(account);
  return authorIndex.get(id) ?? { id, name: "Penulis", handle: id, country: "ID" };
}

export function authorByHandle(handle: string, account: Account = readAccount()) {
  const me = ownAuthor(account);
  if (me.handle === handle) return me;
  // Sample authors and writers loaded from the database (posts, circles, profile lookups).
  for (const author of authorIndex.values()) {
    if (author.id !== ME_ID && author.handle === handle) return author;
  }
  return undefined;
}

/** Fixture posts with "how long ago" turned into timestamps at the moment of `now`. */
export function resolveFixturePosts(now: number): Post[] {
  return [...postsA, ...postsB].map(({ agoMs, updatedAgoMs, ...core }) => ({
    ...core,
    publishedAt: now - agoMs,
    updatedAt: updatedAgoMs === undefined ? undefined : now - updatedAgoMs,
  }));
}

export function resolveFixtureComments(now: number): Comment[] {
  return fixtureComments.map(({ agoMs, ...rest }) => ({ ...rest, createdAt: now - agoMs }));
}

/** How many comments each post has, from a flat list of comments. */
export function commentCounts(comments: readonly Comment[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const c of comments) {
    if (isDeletedComment(c)) continue;
    counts.set(c.postId, (counts.get(c.postId) ?? 0) + 1);
  }
  return counts;
}

/** Related reading: same genre first, then the most appreciated; never the post itself. [konfirmasi] */
export function relatedPosts(post: Post, publicPosts: Post[], limit = 5): Post[] {
  return publicPosts
    .filter((p) => p.id !== post.id)
    .sort((a, b) => {
      return b.appreciations - a.appreciations || a.id.localeCompare(b.id);
    })
    .slice(0, limit);
}

/**
 * Studio documents that have a published post copied from them (the "Dibagikan" tag, DESIGN.md 6.4).
 * Drafts do not count: nothing public exists yet.
 */
export function sharedDocumentIds(posts: readonly StoredPost[]): Set<string> {
  const ids = new Set<string>();
  for (const p of posts) if (p.status === "published" && p.sourceDocId) ids.add(p.sourceDocId);
  return ids;
}
