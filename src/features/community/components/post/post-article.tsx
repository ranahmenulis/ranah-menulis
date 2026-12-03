"use client";

import { AuthorAvatar } from "../author-avatar";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/button";
import { format, useLocale, useT } from "@/lib/i18n/provider";
import { formatDay } from "../../format-time";
import { AuthorLink } from "@/features/profile/author-link";
import { authorOf } from "../../post-model";
import type { Author, Genre, Post, PostBlock } from "../../types";
import { PostFigure } from "./post-figure";

/** Opening letter three lines tall, in the serif of the text (not for poems). */
const DROP_CAP =
  "first-letter:float-left first-letter:mr-2.5 first-letter:mt-1 first-letter:text-[3.4em] first-letter:leading-[0.8] first-letter:font-semibold";

/** Prose gets a drop cap; poems do not, because their line breaks would break around it. */
export const hasDropCap = (genre: Genre | null) => genre !== "Puisi";

/** The public text itself, in reading typography (DESIGN.md 4.2). Used by the post and by previews. */
export function PostText({
  blocks,
  dropCap = false,
}: {
  blocks: PostBlock[];
  /** A larger first letter on the opening paragraph; prose only, never poems. */
  dropCap?: boolean;
}) {
  return (
    <>
      <div className="grid gap-[1.1em]">
        {blocks.map((block, i) =>
          block.type === "quote" ? (
            <blockquote
              key={i}
              className="border-l-3 border-line-strong pl-5 read-body whitespace-pre-line text-ink-read italic"
            >
              {block.text}
            </blockquote>
          ) : block.type === "heading" ? (
            <h2 key={i} className="mt-4 read-h2 text-ink-read">
              {block.text}
            </h2>
          ) : (
            <p
              key={i}
              className={cn(
                "read-body whitespace-pre-line text-ink-read",
                dropCap && i === 0 && DROP_CAP,
              )}
            >
              {block.text}
            </p>
          ),
        )}
      </div>
    </>
  );
}

type Props = {
  post: Post;
  now: number;
  /** Hidden for your own post: you do not follow yourself. */
  showFollow: boolean;
  following: boolean;
  requested?: boolean;
  onFollow: (author: Author) => void;
};

/**
 * Clean Substack/Threads-style post header and body (client Wafiy, 30 November 2026):
 * author row on top, clean title and readable text without a drop cap, then optional photo.
 */
export function PostArticle({
  post,
  now,
  showFollow,
  following,
  requested = false,
  onFollow,
}: Props) {
  const locale = useLocale();
  const updatedWord = useT().community.updated;
  const t = useT().post;
  const author = authorOf(post.authorId);
  const updated = post.updatedAt !== undefined && post.updatedAt - post.publishedAt > 60_000;

  return (
    <article>
      <div className="flex items-center gap-3">
        <AuthorAvatar author={author} size={44} />
        <div className="grid min-w-0 flex-1 gap-0.5">
          <div className="flex min-w-0 items-center gap-1.5 text-[15px] leading-[22px] font-medium">
            <AuthorLink handle={author.handle} className="truncate">
              {author.name}
            </AuthorLink>
          </div>
          <span className="truncate text-xs text-ink-muted">
            @{author.handle}
            {post.groupName && (
              <> · {format(t.article.inGroup, { group: post.groupName })}</>
            )} · {formatDay(post.publishedAt, now, locale)}
            {updated && (
              <>
                {" "}
                · {updatedWord} {formatDay(post.updatedAt!, now, locale)}
              </>
            )}
          </span>
        </div>
        {showFollow && (
          <Button
            variant={following || requested ? "secondary" : "primary"}
            size="sm"
            aria-pressed={following || requested}
            onClick={() => onFollow(author)}
            className="shrink-0"
          >
            {following ? t.following : requested ? t.requested : t.follow}
          </Button>
        )}
      </div>

      {post.title.trim() && (
        <h1 className="mt-5 font-serif text-[24px] leading-8 font-semibold text-ink-read md:text-[28px] md:leading-9">
          {post.title}
        </h1>
      )}

      <div className={post.title.trim() ? "mt-4" : "mt-5"}>
        <PostText blocks={post.blocks} />
      </div>

      {post.image && <PostFigure image={post.image} />}
    </article>
  );
}
