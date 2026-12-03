import { LockSimple } from "@phosphor-icons/react/dist/ssr";
import { Button } from "@/components/ui/button";
import { heroCardClass } from "@/components/ui/card";
import { cn } from "@/lib/cn";
import { useT } from "@/lib/i18n/provider";
import { AuthorAvatar } from "@/features/community/components/author-avatar";
import type { Author } from "@/features/community/types";

/**
 * What others see of a private profile (FB-0112-14 + follow support): the photo, the username,
 * a lock, and the Follow button. Name, counts, tabs, and works remain hidden.
 */
export function PrivateProfile({
  author,
  isFollowing,
  requested = false,
  onFollow,
}: {
  author: Author;
  isFollowing: boolean;
  requested?: boolean;
  onFollow: () => void;
}) {
  const t = useT().profile;
  const active = isFollowing || requested;
  const label = isFollowing ? t.following : requested ? t.requested : t.follow;
  return (
    <section
      aria-labelledby="profile-title"
      className={cn(
        heroCardClass,
        "mx-auto grid w-full max-w-md justify-items-center gap-3 text-center",
      )}
    >
      {/* Initials from the username, so the hidden name does not show through the avatar. */}
      <AuthorAvatar
        author={{ id: author.id, name: author.handle, avatarUrl: author.avatarUrl }}
        size={88}
        className="max-md:size-16"
      />
      <h1 id="profile-title" className="text-base font-semibold [overflow-wrap:anywhere]">
        @{author.handle}
      </h1>
      <p className="inline-flex items-center gap-1.5 text-sm text-ink-muted">
        <LockSimple size={16} weight="bold" aria-hidden />
        {t.private.title}
      </p>
      <Button
        variant={active ? "secondary" : "primary"}
        size="sm"
        aria-pressed={active}
        onClick={onFollow}
        className="mt-1 min-w-28"
      >
        {label}
      </Button>
    </section>
  );
}

/** The small mark on your own profile while it is private. */
export function PrivateBadge() {
  const t = useT().profile;
  return (
    <p className="inline-flex items-center gap-1.5 rounded-full bg-subtle px-3 py-1 text-sm text-ink-muted">
      <LockSimple size={16} weight="bold" aria-hidden />
      {t.private.badge}
    </p>
  );
}
