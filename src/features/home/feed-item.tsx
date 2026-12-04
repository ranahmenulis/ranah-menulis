"use client";

import { AuthorAvatar } from "@/features/community/components/author-avatar";
import {
  ArrowSquareOut,
  BookmarkSimple,
  ChatCircle,
  Heart,
  LinkSimple,
  ShareNetwork,
} from "@phosphor-icons/react/dist/ssr";
import Link from "next/link";
import { Menu } from "@/components/ui/menu";
import { useOptionalToast } from "@/components/ui/toast";
import { cn } from "@/lib/cn";
import { useLocale, useT } from "@/lib/i18n/provider";
import { formatAgo } from "@/features/community/format-time";
import { usePostLabel } from "@/features/community/hooks/use-post-label";
import { authorOf, excerptOf, isNote, isPostEdited } from "@/features/community/post-model";
import type { Post } from "@/features/community/types";
import { AuthorLink } from "@/features/profile/author-link";

function Action({
  icon: Icon,
  label,
  count,
  pressed,
  onClick,
}: {
  icon: typeof Heart;
  label: string;
  count?: number;
  pressed?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={pressed}
      onClick={onClick}
      className="flex h-9 cursor-pointer items-center gap-1.5 text-[13px] text-ink-muted hover:text-ink aria-pressed:text-ink md:text-xs"
    >
      <Icon size={20} weight={pressed ? "fill" : "regular"} aria-hidden />
      {count !== undefined && <span className="tabular-nums">{count}</span>}
    </button>
  );
}

type Props = {
  post: Post;
  now: number;
  comments: number;
  appreciated: boolean;
  saved: boolean;
  onAppreciate: () => void;
  onSave: () => void;
};

/**
 * Feed entry without a card, separated by a line (DESIGN.md 6.2). A photo, when the author attached
 * one, sits on the right at 3:2. A work shows title and excerpt
 * with an honest label ("Prolog · Esai"); a short text is shown straight away with its title under
 * it. Every entry opens the post page.
 */
export function FeedItem({ post, now, comments, appreciated, saved, onAppreciate, onSave }: Props) {
  const t = useT().home.item;
  const editedWord = useT().post.article.edited;
  const locale = useLocale();
  const toast = useOptionalToast();
  const postLabel = usePostLabel();
  const author = authorOf(post.authorId);
  const note = isNote(post);
  const href = `/postingan/${post.id}`;
  const link = "text-ink no-underline after:absolute after:inset-0 hover:underline";

  async function copyLink() {
    try {
      const url = `${window.location.origin}${href}`;
      await navigator.clipboard.writeText(url);
      toast?.({ message: t.linkCopied, key: `copy-${post.id}` });
    } catch {
      toast?.({ message: t.linkFailed, tone: "error", key: `copy-${post.id}` });
    }
  }

  async function share() {
    const url = `${window.location.origin}${href}`;
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title: post.title, url });
      } catch {
        // Closing the native share sheet is not an error.
      }
      return;
    }
    await copyLink();
  }

  return (
    <article className="relative grid gap-2.5 border-b border-line py-7 md:py-6">
      <div className="flex items-center gap-2 text-[13px] leading-[18px] md:text-xs md:leading-4">
        <AuthorAvatar author={author} size={note ? 32 : 20} />
        <span className="min-w-0">
          {post.visibility === "grup" && post.groupName && (
            <>
              {t.inGroup} <b className="font-medium">{post.groupName}</b> {t.byAuthor}{" "}
            </>
          )}
          <AuthorLink handle={author.handle} className="font-medium">
            {author.name}
          </AuthorLink>
          <span className="text-ink-muted">
            {" "}
            · {formatAgo(post.publishedAt, now, locale)}
            {isPostEdited(post) && ` · ${editedWord}`}
          </span>
        </span>
      </div>

      <div
        className={cn(
          "grid gap-2.5",
          post.image &&
            "grid-cols-[minmax(0,1fr)_5rem] items-start gap-x-4 md:grid-cols-[minmax(0,1fr)_10rem] md:gap-x-6",
        )}
      >
        <div className="grid min-w-0 gap-2.5">
          {note ? (
            post.title.trim() ? (
              <>
                <p className="line-clamp-[8] font-serif text-base leading-[26px] whitespace-pre-line text-ink-read">
                  {post.blocks.map((b) => b.text).join("\n\n")}
                </p>
                <p className="text-[13px] leading-[18px] text-ink-muted md:text-xs md:leading-4">
                  {postLabel()} {t.from} “
                  <Link href={href} className={link}>
                    {post.title}
                  </Link>
                  ”
                </p>
              </>
            ) : (
              <p className="line-clamp-[8] font-serif text-base leading-[26px] whitespace-pre-line text-ink-read">
                <Link href={href} className={link}>
                  {post.blocks.map((b) => b.text).join("\n\n")}
                </Link>
              </p>
            )
          ) : (
            <>
              {post.title.trim() ? (
                <>
                  <h3 className="feed-title">
                    <Link href={href} className={link}>
                      {post.title}
                    </Link>
                  </h3>
                  <p className="line-clamp-2 feed-excerpt whitespace-pre-line">{excerptOf(post)}</p>
                </>
              ) : (
                <p className="line-clamp-4 font-serif text-base leading-[26px] whitespace-pre-line text-ink-read">
                  <Link href={href} className={link}>
                    {excerptOf(post)}
                  </Link>
                </p>
              )}
              <p className="text-[13px] leading-[18px] text-ink-muted md:text-xs md:leading-4">
                {postLabel()}
              </p>
            </>
          )}
        </div>
        {post.image && (
          // Already resized WebP in /public; see the Jelajahi tile.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={post.image.src}
            alt={post.image.alt}
            width={160}
            height={107}
            loading="lazy"
            decoding="async"
            className="aspect-3/2 w-full rounded-xl bg-subtle object-cover"
          />
        )}
      </div>

      <div className={cn("relative z-10 flex items-center gap-3 md:gap-4", !note && "-mt-1")}>
        <Action
          icon={Heart}
          label={t.appreciate}
          count={post.appreciations}
          pressed={appreciated}
          onClick={onAppreciate}
        />
        <Link
          href={`${href}#komentar`}
          aria-label={t.comment}
          className="flex h-9 items-center gap-1.5 text-[13px] text-ink-muted no-underline hover:text-ink md:text-xs"
        >
          <ChatCircle size={20} aria-hidden />
          <span className="tabular-nums">{comments}</span>
        </Link>
        <span className="flex-1" />
        <Action icon={ShareNetwork} label={t.share} onClick={() => void share()} />
        <Action icon={BookmarkSimple} label={t.save} pressed={saved} onClick={onSave} />
        <Menu
          label={t.more}
          items={[
            {
              id: "open",
              label: t.openPost,
              icon: <ArrowSquareOut aria-hidden />,
              href,
            },
            {
              id: "copy",
              label: t.copyLink,
              icon: <LinkSimple aria-hidden />,
              onSelect: () => void copyLink(),
            },
            {
              id: "save",
              label: saved ? t.unsave : t.save,
              icon: <BookmarkSimple weight={saved ? "fill" : "regular"} aria-hidden />,
              onSelect: onSave,
            },
          ]}
        />
      </div>
    </article>
  );
}
