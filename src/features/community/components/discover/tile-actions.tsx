"use client";

import { BookmarkSimple, ChatCircle, Heart, ShareNetwork } from "@phosphor-icons/react/dist/ssr";
import Link from "next/link";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Menu } from "@/components/ui/menu";
import { cn } from "@/lib/cn";
import { format, useT } from "@/lib/i18n/provider";
import type { Post } from "../../types";
import { postMenu } from "../post/post-action-bar";

/** What a tile can do; the same set the post page's action bar has (FB-0212-03). */
export type TileHandlers = {
  onAppreciate: () => void;
  onSave: () => void;
  onFollow: () => void;
  onShare: () => void;
  onCopyLink: () => void;
  onReport: () => void;
  /** Only for your own post within the 10-minute edit window (FB-0312-20). */
  onEdit?: () => void;
  /** Only for your own post; replaces Report in the menu. */
  onDelete?: () => void;
};

/** Follow beside the writer's name; hidden for your own posts. */
export function FollowPill({
  following,
  requested = false,
  onClick,
}: {
  following: boolean;
  requested?: boolean;
  onClick: () => void;
}) {
  const t = useT().post;
  const active = following || requested;
  const label = following ? t.following : requested ? t.requested : t.follow;
  return (
    <Button
      variant={active ? "secondary" : "primary"}
      size="sm"
      aria-pressed={active}
      onClick={onClick}
      className="relative z-10 ml-auto h-7! shrink-0 px-3! text-xs!"
    >
      {label}
    </Button>
  );
}

const iconButton =
  "relative z-10 flex h-8 min-w-8 cursor-pointer items-center justify-center gap-1.5 rounded-full tabular-nums hover:text-ink aria-pressed:text-ink";

function IconAction({
  label,
  pressed,
  onClick,
  children,
}: {
  label: string;
  pressed?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={pressed}
      onClick={onClick}
      className={iconButton}
    >
      {children}
    </button>
  );
}

/**
 * The action row under a tile: Appreciate, Comment (opens the replies), then Share, Save, and the
 * ⋯ menu on the right. Buttons sit above the tile's stretched title link (`z-10`).
 */
export function TileActions({
  post,
  href,
  comments,
  appreciated,
  saved,
  handlers,
}: {
  post: Post;
  href: string;
  comments: number;
  appreciated: boolean;
  saved: boolean;
  handlers: TileHandlers;
}) {
  const discover = useT().discover;
  const bar = useT().post.bar;
  return (
    <div data-tour="post-actions" className="flex items-center gap-3 @max-xl:gap-4">
      <IconAction
        label={format(bar.appreciateAria, { count: String(post.appreciations) })}
        pressed={appreciated}
        onClick={handlers.onAppreciate}
      >
        <Heart size={16} weight={appreciated ? "fill" : "regular"} aria-hidden />
        {post.appreciations}
      </IconAction>
      <Link
        href={`${href}#komentar`}
        aria-label={format(discover.comments, { count: String(comments) })}
        className={cn(iconButton, "no-underline")}
      >
        <ChatCircle size={16} aria-hidden />
        {comments}
      </Link>
      <span className="flex-1" />
      <IconAction label={bar.share} onClick={handlers.onShare}>
        <ShareNetwork size={16} aria-hidden />
      </IconAction>
      <IconAction
        label={saved ? discover.unsave : discover.save}
        pressed={saved}
        onClick={handlers.onSave}
      >
        <BookmarkSimple size={16} weight={saved ? "fill" : "regular"} aria-hidden />
      </IconAction>
      <span className="relative z-10">
        <Menu label={bar.more} items={postMenu(handlers, bar)} />
      </span>
    </div>
  );
}
