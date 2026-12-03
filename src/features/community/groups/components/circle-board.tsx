"use client";

import { Trophy } from "@phosphor-icons/react/dist/ssr";
import { useEffect } from "react";
import { cn } from "@/lib/cn";
import { Section } from "@/components/ui/section-card";
import { useAccount, type Account } from "@/features/account/account-store";
import { ownAuthor } from "@/features/account/own-identity";
import { AuthorAvatar } from "@/features/community/components/author-avatar";
import { ME_ID } from "@/features/community/fixtures/authors";
import { authorOf, registeredAuthor } from "@/features/community/post-model";
import type { Author } from "@/features/community/types";
import { AuthorLink } from "@/features/profile/author-link";
import { useToday } from "@/features/studio/hooks/use-today";
import { useTourTrigger } from "@/features/tour/tour-context";
import { format, useT } from "@/lib/i18n/provider";
import { useFormat } from "@/lib/i18n/use-format";
import { freezeFinishedChallenge } from "../board-actions";
import { boardRows, challengeState } from "../board-model";
import type { WritingGroup } from "../group-model";

type Line = {
  key: string;
  rank: number;
  author: Pick<Author, "id" | "name" | "avatarUrl">;
  handle: string | null;
  words: number;
  self: boolean;
};

function liveLines(group: WritingGroup, reader: string, today: string, account: Account): Line[] {
  return boardRows(group, today).map((row) => {
    const author = authorOf(row.authorId, account);
    return {
      key: row.authorId,
      rank: row.rank,
      author,
      handle: author.handle,
      words: row.words,
      self: row.authorId === reader,
    };
  });
}

/** A line of the frozen result: someone who left has no name or identity any more. */
function archivedLines(
  group: WritingGroup,
  reader: string,
  leftMember: string,
  account: Account,
): Line[] {
  return (group.finalBoard ?? []).map((row, i) => {
    if (row.authorId === null || !row.name) {
      return {
        key: `${row.authorId ?? "left"}-${i}`,
        rank: row.rank,
        author: { id: "left", name: leftMember },
        handle: null,
        words: row.words,
        self: row.authorId === reader,
      };
    }
    const known = row.authorId === ME_ID ? ownAuthor(account) : registeredAuthor(row.authorId);
    return {
      key: `${row.authorId}-${i}`,
      rank: row.rank,
      author: known ?? { id: row.authorId, name: row.name },
      handle: known?.handle ?? null,
      words: row.words,
      self: row.authorId === reader,
    };
  });
}

/**
 * The ranking of a circle, for its members only. A running circle shows the live list of members
 * (profile photo + clickable `@username`); a challenge whose last day has passed shows its frozen
 * result, and freezes it the first time a member opens the page afterwards.
 */
export function CircleBoard({ group, reader }: { group: WritingGroup; reader: string }) {
  const dict = useT().groups;
  const t = dict.board;
  const { number, date } = useFormat();
  const account = useAccount();
  const today = useToday();
  useTourTrigger("leaderboard");
  const state = today ? challengeState(group, today) : null;
  const finished = state === "finished";

  useEffect(() => {
    if (finished && !group.finalBoard) freezeFinishedChallenge(group.id, today);
  }, [finished, group.finalBoard, group.id, today]);

  if (!today) return null;
  const lines = finished
    ? archivedLines(group, reader, t.leftMember, account)
    : state === "upcoming"
      ? []
      : liveLines(group, reader, today, account);
  const top = Math.max(0, ...lines.map((line) => line.words));
  const [y, m, d] = (group.startsOn ?? today).split("-").map(Number);

  return (
    <Section
      id="circle-board"
      tour="circle-board"
      title={finished ? t.archive : t.title}
      icon={Trophy}
      className="gap-2"
    >
      {state === "upcoming" ? (
        <p className="text-sm text-ink-muted">
          {format(t.upcoming, {
            date: date(new Date(y, m - 1, d), { day: "numeric", month: "long", year: "numeric" }),
          })}
        </p>
      ) : lines.length === 0 ? (
        <p className="text-sm text-ink-muted">{t.empty}</p>
      ) : (
        <ol aria-label={t.list} className="grid gap-2">
          {lines.map((line) => (
            <li
              key={line.key}
              className={cn(
                "grid gap-1.5 rounded-xl border px-3 py-2.5 text-sm",
                line.self ? "border-accent/40 bg-accent-subtle" : "border-line bg-surface",
              )}
            >
              <div className="flex items-center gap-3">
                <span
                  aria-label={`${t.rank} ${line.rank}`}
                  className={cn(
                    "grid size-8 shrink-0 place-items-center rounded-full text-sm font-semibold tabular-nums",
                    line.rank === 1
                      ? "bg-accent text-on-accent"
                      : line.rank <= 3
                        ? "bg-accent-subtle text-accent-ink"
                        : "bg-subtle text-ink-muted",
                  )}
                >
                  {line.rank}
                </span>
                <AuthorAvatar author={line.author} size={32} />
                <span className="min-w-0 flex-1 wrap-anywhere">
                  {line.handle ? (
                    <AuthorLink handle={line.handle} className="font-medium">
                      @{line.handle}
                    </AuthorLink>
                  ) : (
                    <span className="font-medium">{line.author.name}</span>
                  )}
                  {line.self && <span className="ml-2 text-xs text-accent-ink">{t.you}</span>}
                </span>
                <span className="shrink-0 font-medium tabular-nums">
                  {format(t.words, { count: number(line.words) })}
                </span>
              </div>
              <div aria-hidden className="h-1.5 overflow-hidden rounded-full bg-subtle">
                <div
                  className="h-full rounded-full bg-accent transition-[width] duration-300"
                  style={{ width: `${top ? Math.round((line.words / top) * 100) : 0}%` }}
                />
              </div>
            </li>
          ))}
        </ol>
      )}
    </Section>
  );
}
