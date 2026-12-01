import { DEFAULT_FOLLOWING, ME_ID } from "@/features/community/fixtures/authors";
import { isFollowing } from "@/features/community/feed";
import { registeredAuthor } from "@/features/community/post-model";
import type { Marks } from "@/features/community/storage/post-store";
import type { Post } from "@/features/community/types";
import { profileHref } from "@/features/profile/profile-href";

/** An author counts as "new" on the phone row when they published within this window. */
export const FRESH_MS = 3 * 24 * 60 * 60 * 1000;

export type FollowItem = { name: string; fresh: boolean; href: string };

/**
 * Authors the reader actually follows, for the phone row on Beranda. Same source as the feed
 * ({@link isFollowing}), so the row and the feed never disagree: a new account follows nobody and
 * gets an empty list. Authors with new public work come first.
 */
export function followedAuthors(posts: readonly Post[], marks: Marks, now: number): FollowItem[] {
  const ids = new Set<string>(DEFAULT_FOLLOWING);
  for (const key of Object.keys(marks)) if (key.startsWith("fo:")) ids.add(key.slice(3));

  const latest = new Map<string, number>();
  for (const post of posts) {
    if (post.visibility !== "publik") continue;
    latest.set(post.authorId, Math.max(latest.get(post.authorId) ?? 0, post.publishedAt));
  }

  return [...ids]
    .filter((id) => id !== ME_ID && isFollowing(marks, id))
    .flatMap((id) => {
      const author = registeredAuthor(id);
      if (!author) return [];
      const at = latest.get(id) ?? 0;
      return [
        {
          name: author.name,
          fresh: now - at <= FRESH_MS && at > 0,
          href: profileHref(author.handle),
          at,
        },
      ];
    })
    .sort(
      (a, b) => Number(b.fresh) - Number(a.fresh) || b.at - a.at || a.name.localeCompare(b.name),
    )
    .map(({ name, fresh, href }) => ({ name, fresh, href }));
}
