"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { AuthorAvatar } from "@/features/community/components/author-avatar";
import { ME_ID } from "@/features/community/fixtures/authors";
import type { FollowListKind } from "@/features/community/storage/remote/follow-counts";
import type { Author } from "@/features/community/types";
import { useT } from "@/lib/i18n/provider";
import { profileHref } from "../profile-href";

export function FollowRequestRow({
  author,
  acceptLabel,
  declineLabel,
  onClose,
  onRespond,
}: {
  author: Author;
  acceptLabel: string;
  declineLabel: string;
  onClose: () => void;
  onRespond: (id: string, accept: boolean) => void;
}) {
  const displayName = author.private ? `@${author.handle}` : author.name;
  const avatarAuthor = author.private
    ? { id: author.id, name: author.handle, avatarUrl: author.avatarUrl }
    : author;

  return (
    <li className="flex items-center justify-between gap-2 rounded-xl px-1 py-1.5">
      <Link
        href={profileHref(author.handle)}
        onClick={onClose}
        className="flex min-w-0 flex-1 items-center gap-3 no-underline"
      >
        <AuthorAvatar author={avatarAuthor} size={44} className="shrink-0" />
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-ink">{displayName}</p>
          <p className="truncate text-xs text-ink-muted">@{author.handle}</p>
        </div>
      </Link>
      <div className="flex shrink-0 items-center gap-1.5">
        <Button size="sm" onClick={() => onRespond(author.id, true)}>
          {acceptLabel}
        </Button>
        <Button variant="secondary" size="sm" onClick={() => onRespond(author.id, false)}>
          {declineLabel}
        </Button>
      </div>
    </li>
  );
}

export function FollowListRow({
  item,
  viewerId,
  own,
  kind,
  following,
  requested,
  onClose,
  onToggleFollow,
}: {
  item: Author;
  viewerId: string | null;
  own: boolean;
  kind: FollowListKind;
  following: boolean;
  requested: boolean;
  onClose: () => void;
  onToggleFollow: (id: string, name: string) => void;
}) {
  const t = useT().profile;
  const isSelf = item.id === ME_ID || item.id === viewerId;
  const active = following || requested;
  const followLabel = following
    ? t.following
    : requested
      ? t.requested
      : own && kind === "followers"
        ? t.followBack
        : t.follow;
  const hideName = Boolean(item.private && !isSelf && !following);
  const displayName = hideName ? `@${item.handle}` : item.name;
  const avatarAuthor = hideName
    ? { id: item.id, name: item.handle, avatarUrl: item.avatarUrl }
    : item;

  return (
    <li className="flex items-center justify-between gap-3 rounded-xl px-1 py-1.5">
      <Link
        href={profileHref(item.handle)}
        onClick={onClose}
        className="flex min-w-0 flex-1 items-center gap-3 no-underline"
      >
        <AuthorAvatar author={avatarAuthor} size={44} className="shrink-0" />
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-ink">{displayName}</p>
          <p className="truncate text-xs text-ink-muted">@{item.handle}</p>
        </div>
      </Link>
      {!isSelf && (
        <Button
          variant={active ? "secondary" : "primary"}
          size="sm"
          aria-pressed={active}
          onClick={() => onToggleFollow(item.id, item.name)}
          className="shrink-0"
        >
          {followLabel}
        </Button>
      )}
    </li>
  );
}
