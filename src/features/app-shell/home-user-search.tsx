"use client";

import { LockSimple, MagnifyingGlass } from "@phosphor-icons/react/dist/ssr";
import Link from "next/link";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/field";
import { iconButtonClass } from "@/components/ui/icon-button";
import { useAccount } from "@/features/account/account-store";
import { showsSampleWorld } from "@/features/account/own-identity";
import { AuthorAvatar } from "@/features/community/components/author-avatar";
import { authors as fixtureAuthors, ME_ID } from "@/features/community/fixtures/authors";
import { searchAuthors } from "@/features/community/storage/remote/author-lookup";
import type { Author } from "@/features/community/types";
import { profileHref } from "@/features/profile/profile-href";
import { useStudioSearchShortcut } from "@/features/studio/hooks/use-studio-search-shortcut";
import { cn } from "@/lib/cn";
import { useT } from "@/lib/i18n/provider";
import { readViewerNow } from "@/lib/viewer";

type SearchState = {
  query: string;
  status: "idle" | "loading" | "ready" | "error";
  items: Author[];
};

function UserResultRow({
  author,
  privateLabel,
  onSelect,
}: {
  author: Author;
  privateLabel: string;
  onSelect: () => void;
}) {
  const displayName = author.private ? `@${author.handle}` : author.name;
  const avatarAuthor = author.private
    ? { id: author.id, name: author.handle, avatarUrl: author.avatarUrl }
    : author;

  return (
    <li>
      <Link
        href={profileHref(author.handle)}
        onClick={onSelect}
        className="flex items-center gap-3 rounded-xl px-2 py-2 no-underline transition-colors hover:bg-subtle focus-visible:bg-subtle focus-visible:outline-none"
      >
        <AuthorAvatar author={avatarAuthor} size={44} className="shrink-0" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-ink">{displayName}</p>
          <p className="truncate text-xs text-ink-muted">@{author.handle}</p>
        </div>
        {author.private && (
          <span
            aria-label={privateLabel}
            className="inline-flex shrink-0 items-center text-ink-muted"
          >
            <LockSimple size={16} weight="bold" aria-hidden />
          </span>
        )}
      </Link>
    </li>
  );
}

function UserSearchDialog({ onClose }: { onClose: () => void }) {
  const t = useT().shell.userSearch;
  const sampleWorld = showsSampleWorld(useAccount());
  const [query, setQuery] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<SearchState>({ query: "", status: "idle", items: [] });
  const inputRef = useRef<HTMLInputElement>(null);
  const inputId = useId();
  const trimmed = query.trim().replace(/^@+/, "");

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!trimmed) return;
    let cancelled = false;
    const samples = sampleWorld ? fixtureAuthors.filter((a) => a.id !== ME_ID) : [];
    const timer = window.setTimeout(() => {
      setState({ query: trimmed, status: "loading", items: [] });
      void searchAuthors(trimmed, samples)
        .then((items) => {
          if (!cancelled) setState({ query: trimmed, status: "ready", items });
        })
        .catch(() => {
          if (!cancelled) setState({ query: trimmed, status: "error", items: [] });
        });
    }, 200);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [trimmed, sampleWorld, attempt]);

  const active = !trimmed
    ? { status: "idle" as const, items: [] as Author[] }
    : state.query === trimmed
      ? state
      : { status: "loading" as const, items: [] as Author[] };

  return (
    <Dialog
      open
      onClose={onClose}
      title={t.title}
      swipeToDismiss
      actions={
        <Button variant="secondary" onClick={onClose}>
          {t.close}
        </Button>
      }
    >
      <div className="grid gap-3">
        <Input
          ref={inputRef}
          id={inputId}
          type="search"
          aria-label={t.title}
          placeholder={t.placeholder}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />

        {active.status === "idle" && (
          <p className="py-6 text-center text-sm text-ink-muted">{t.emptyQuery}</p>
        )}

        {active.status === "loading" && (
          <p className="py-6 text-center text-sm text-ink-muted">{t.loading}</p>
        )}

        {active.status === "error" && (
          <div className="grid justify-items-center gap-3 py-6 text-center">
            <p className="text-sm text-ink-muted">{t.error}</p>
            <Button variant="secondary" size="sm" onClick={() => setAttempt((n) => n + 1)}>
              {t.open}
            </Button>
          </div>
        )}

        {active.status === "ready" && active.items.length === 0 && (
          <p className="py-6 text-center text-sm text-ink-muted">{t.noResults}</p>
        )}

        {active.status === "ready" && active.items.length > 0 && (
          <ul className="grid max-h-[52dvh] gap-1 overflow-y-auto pr-1">
            {active.items.map((author) => (
              <UserResultRow
                key={author.id}
                author={author}
                privateLabel={t.privateLabel}
                onSelect={onClose}
              />
            ))}
          </ul>
        )}
      </div>
    </Dialog>
  );
}

/** Top bar search button on Beranda for finding other writers by name or username. */
export function HomeUserSearch() {
  const t = useT().shell.userSearch;
  const [open, setOpen] = useState(false);
  const show = useCallback(() => {
    if (readViewerNow().viewer === "masuk") setOpen(true);
  }, []);
  useStudioSearchShortcut(!open, show);

  return (
    <>
      <button
        type="button"
        onClick={show}
        aria-label={t.open}
        aria-haspopup="dialog"
        aria-keyshortcuts="Control+K Meta+K"
        className={cn(
          iconButtonClass,
          "ml-auto md:ml-4 md:flex md:h-9 md:w-60 md:items-center md:justify-start md:gap-2 md:bg-subtle md:px-3.5 md:text-sm md:text-ink-muted",
        )}
      >
        <MagnifyingGlass size={20} aria-hidden />
        <span className="max-md:hidden">{t.open}</span>
      </button>
      {open && <UserSearchDialog onClose={() => setOpen(false)} />}
    </>
  );
}
