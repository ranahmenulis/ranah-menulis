"use client";

import Link from "next/link";
import { useT } from "@/lib/i18n/provider";
import { excerptOf } from "../../post-model";
import type { Post } from "../../types";
import { AuthorLine } from "../discover/discover-tile";

/**
 * "Tulisan terkait": at most five, as a plain list under the comments (Substack and Threads style,
 * client Wafiy 30 November 2026): a quiet heading, then title and two lines, no card and no icon.
 */
export function RelatedPosts({ posts, title }: { posts: Post[]; title?: string }) {
  const fallback = useT().post.related.title;
  const heading = title ?? fallback;
  if (posts.length === 0) return null;
  return (
    <section aria-label={heading} className="mt-10">
      <h2 className="text-base font-semibold text-ink">{heading}</h2>
      {posts.map((post) => (
        <article
          key={post.id}
          className="relative grid gap-1.5 border-b border-line py-5 last:border-b-0"
        >
          <AuthorLine authorId={post.authorId} />
          <h3 className="feed-title text-[20px] leading-[26px]">
            <Link
              href={`/postingan/${post.id}`}
              className="text-ink no-underline after:absolute after:inset-0 hover:underline"
            >
              {post.title}
            </Link>
          </h3>
          <p className="line-clamp-2 feed-excerpt whitespace-pre-line">{excerptOf(post)}</p>
        </article>
      ))}
    </section>
  );
}
