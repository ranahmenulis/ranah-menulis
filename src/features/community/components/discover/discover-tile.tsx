"use client";

import { AuthorAvatar } from "../author-avatar";
import Link from "next/link";
import { cn } from "@/lib/cn";
import { useLocale, useT } from "@/lib/i18n/provider";
import { formatAgo } from "../../format-time";
import { AuthorLink } from "@/features/profile/author-link";
import { revealDelay, useRevealOnce } from "@/lib/use-reveal-once";
import { useRowSpan } from "../../hooks/use-row-span";
import { usePostLabel } from "../../hooks/use-post-label";
import { authorOf, excerptOf, isPostEdited, tileForm, type TileForm } from "../../post-model";
import type { Post, PostImage } from "../../types";
import { FollowPill, TileActions, type TileHandlers } from "./tile-actions";

type Props = {
  post: Post;
  /** Current clock timestamp for relative publish time; 0 before mount. */
  now?: number;
  /** Position in the list; only sets how long the tile waits behind its neighbours. */
  index: number;
  comments: number;
  appreciated: boolean;
  saved: boolean;
  following: boolean;
  requested?: boolean;
  /** Hidden for your own post: you do not follow yourself. */
  showFollow: boolean;
  handlers: TileHandlers;
};

/**
 * "Rinjani Putri" or "Aina Sofea · Kuala Lumpur": who wrote it, small, above the text. With
 * `follow` the Ikuti button sits at the right end.
 */
export function AuthorLine({
  authorId,
  size = 20,
  publishedAt,
  now = 0,
  edited = false,
  follow,
}: {
  authorId: string;
  size?: 20 | 32;
  publishedAt?: number;
  now?: number;
  edited?: boolean;
  follow?: { following: boolean; requested?: boolean; onToggle: () => void };
}) {
  const author = authorOf(authorId);
  const locale = useLocale();
  const editedWord = useT().post.article.edited;
  const timeLabel =
    publishedAt !== undefined && now > 0 ? formatAgo(publishedAt, now, locale) : null;
  const hasMeta = timeLabel !== null || edited;
  const avatarSize = hasMeta && size === 20 ? 32 : size;

  return (
    <div className="flex min-w-0 items-center gap-2.5 text-xs @max-xl:text-[13px]">
      <AuthorAvatar author={author} size={avatarSize} />
      <div className="grid min-w-0 flex-1">
        <span className="min-w-0 truncate">
          <AuthorLink handle={author.handle} className="font-medium">
            {author.name}
          </AuthorLink>
          {author.place && <span className="text-ink-muted"> · {author.place}</span>}
        </span>
        {hasMeta && (
          <span className="truncate text-[11px] leading-4 text-ink-muted">
            {timeLabel}
            {edited && (timeLabel ? ` · ${editedWord}` : editedWord)}
          </span>
        )}
      </div>
      {follow && (
        <FollowPill
          following={follow.following}
          requested={follow.requested}
          onClick={follow.onToggle}
        />
      )}
    </div>
  );
}

/**
 * The photo, at its own aspect ratio in lanes; a small 3:2 thumbnail on the right in the narrow
 * list. "inset" keeps it inside the tile's padding under the text, the others run edge to edge.
 */
function Photo({ image, form }: { image: PostImage; form: TileForm }) {
  return (
    // Plain <img>: the photos are already resized WebP in /public (same reason as landing Plate).
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={image.src}
      alt={image.alt}
      width={image.width}
      height={image.height}
      loading="lazy"
      decoding="async"
      className={cn(
        "block h-auto w-full bg-line object-cover",
        form === "inset" &&
          "@xl:mx-5 @xl:mb-1 @xl:max-h-88 @xl:w-[calc(100%-2.5rem)] @xl:rounded-xl",
        "@max-xl:col-start-2 @max-xl:row-start-1 @max-xl:mt-7 @max-xl:aspect-3/2 @max-xl:w-20 @max-xl:rounded-lg",
      )}
    />
  );
}

function Text({ post, form, href }: { post: Post; form: TileForm; href: string }) {
  const t = useT().discover;
  const label = usePostLabel()();
  const linkClass = "text-ink no-underline after:absolute after:inset-0 hover:underline";
  const hasTitle = post.title.trim().length > 0;
  if (form === "note" || form === "inset") {
    return hasTitle ? (
      <>
        <p
          className={cn(
            "font-serif text-base leading-[26px] whitespace-pre-line text-ink-read",
            form === "inset" ? "line-clamp-5" : "line-clamp-8",
          )}
        >
          {post.blocks.map((b) => b.text).join("\n\n")}
        </p>
        <p className="text-[13px] leading-[18px] text-ink-muted">
          {label} {t.from} “
          <Link href={href} className={linkClass}>
            {post.title}
          </Link>
          ”
        </p>
      </>
    ) : (
      <p
        className={cn(
          "font-serif text-base leading-[26px] whitespace-pre-line text-ink-read",
          form === "inset" ? "line-clamp-5" : "line-clamp-8",
        )}
      >
        <Link href={href} className={linkClass}>
          {post.blocks.map((b) => b.text).join("\n\n")}
        </Link>
      </p>
    );
  }
  return (
    <>
      <p className="text-[13px] leading-[18px] text-ink-muted">{label}</p>
      {hasTitle ? (
        <>
          <h2
            className={cn(
              "feed-title @max-xl:text-[18px] @max-xl:leading-6",
              form === "cover"
                ? "text-[20px] leading-[26px] @4xl:text-[26px] @4xl:leading-[34px]"
                : "text-[20px] leading-[26px]",
            )}
          >
            <Link href={href} className={linkClass}>
              {post.title}
            </Link>
          </h2>
          <p className="line-clamp-3 feed-excerpt whitespace-pre-line @max-xl:line-clamp-2">
            {excerptOf(post)}
          </p>
        </>
      ) : (
        <p className="line-clamp-4 font-serif text-base leading-[26px] whitespace-pre-line text-ink-read">
          <Link href={href} className={linkClass}>
            {excerptOf(post)}
          </Link>
        </p>
      )}
    </>
  );
}

/**
 * One tile of the Jelajahi grid (DESIGN.md 6.8, Substack Explore). A card (rounded, thin border,
 * light shadow; tahap E of the Streak-style redesign), in one of five shapes (`tileForm`): note, titled, a wide tile led
 * by its photo ("cover", two lanes), a photo above the title ("image"), or a note with its photo
 * under the text ("inset"). The title is a stretched link that opens the post; counts are not
 * buttons. Below 576px of width the tile is a plain row with a small photo on the right.
 */
export function DiscoverTile({
  post,
  now = 0,
  index,
  comments,
  appreciated,
  saved,
  following,
  requested = false,
  showFollow,
  handlers,
}: Props) {
  const form = tileForm(post);
  const href = `/postingan/${post.id}`;
  const ref = useRowSpan<HTMLElement>();
  const seen = useRevealOnce(ref);
  const photoFirst = post.image && (form === "cover" || form === "image");

  return (
    <article
      ref={ref}
      style={{ transitionDelay: seen ? `${revealDelay(index)}ms` : undefined }}
      className={cn(
        "relative grid self-start overflow-hidden",
        "@xl:[grid-row-end:span_var(--span,40)]",
        // A card in lanes (client reference); a plain row of the list card on a phone.
        "@xl:rounded-2xl @xl:border @xl:border-line @xl:bg-surface @xl:shadow-card @xl:hover:border-accent-ink/40",
        form === "cover" && "@4xl:col-span-2",
        // Reveal: a tile rises 12px and fades in once, the first time it is on screen (also new tiles
        // from "Muat lebih banyak" or a category change). Only transform and opacity; none under
        // reduced motion.
        "transition-[opacity,translate,border-color] duration-500 ease-(--ease-out)",
        !seen && "translate-y-3 opacity-0",
        "motion-reduce:translate-y-0 motion-reduce:opacity-100 motion-reduce:transition-none",
        "@max-xl:border-b @max-xl:border-line @max-xl:last:border-b-0",
        post.image && "@max-xl:grid-cols-[minmax(0,1fr)_5rem] @max-xl:items-start @max-xl:gap-x-4",
      )}
    >
      {photoFirst && post.image && <Photo image={post.image} form={form} />}

      <div className="grid min-w-0 gap-2 px-5 pt-5 pb-3 @max-xl:col-start-1 @max-xl:row-start-1 @max-xl:px-0 @max-xl:pt-7">
        <AuthorLine
          authorId={post.authorId}
          publishedAt={post.publishedAt}
          now={now}
          edited={isPostEdited(post)}
          follow={showFollow ? { following, requested, onToggle: handlers.onFollow } : undefined}
        />
        <Text post={post} form={form} href={href} />
      </div>

      {form === "inset" && post.image && <Photo image={post.image} form={form} />}

      <div className="px-5 pt-1 pb-3 text-xs text-ink-muted @max-xl:col-span-full @max-xl:px-0 @max-xl:pb-4 @max-xl:text-[13px]">
        <TileActions
          post={post}
          href={href}
          comments={comments}
          appreciated={appreciated}
          saved={saved}
          handlers={handlers}
        />
      </div>
    </article>
  );
}
