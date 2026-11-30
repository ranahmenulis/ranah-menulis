import { totalWords, type DailyLog } from "@/features/studio/daily-progress";
import { isActiveDocument } from "@/features/studio/document-archive";
import type { DocumentSummary } from "@/features/studio/storage/document-store";
import type { CircleWords, LinkedWork } from "./group-model";

/**
 * Resolves which active Studio document IDs belong to a member's linked work:
 * a single active document, or every active chapter inside a linked book (FB-2911-06).
 */
export function linkedDocIdsFor(
  work: LinkedWork | undefined,
  docs?: readonly DocumentSummary[],
): ReadonlySet<string> {
  if (!work) return new Set();
  if (!docs) return work.kind === "document" ? new Set([work.id]) : new Set();
  if (work.kind === "document") {
    return docs.some((doc) => doc.id === work.id && isActiveDocument(doc))
      ? new Set([work.id])
      : new Set();
  }
  return new Set(
    docs.filter((doc) => doc.folderId === work.id && isActiveDocument(doc)).map((doc) => doc.id),
  );
}

/**
 * Sums daily word counts from `history` starting at `since`, strictly for `docIds` linked to
 * this circle. Unlinked Studio notes are ignored; days with zero linked words are omitted.
 */
export function linkedDays(
  history: readonly DailyLog[],
  docIds: ReadonlySet<string>,
  since: string,
): { day: string; words: number }[] {
  if (docIds.size === 0) return [];
  return history
    .filter((log) => log.day >= since)
    .map((log) => {
      let words = 0;
      for (const id of docIds) {
        words += log.docs[id]?.words ?? 0;
      }
      return { day: log.day, words };
    })
    .filter((entry) => entry.words > 0)
    .sort((a, b) => a.day.localeCompare(b.day));
}

/** Legacy helper summing all Studio documents for a day (kept for compatibility). */
export function ownDays(
  history: readonly DailyLog[],
  since: string,
): { day: string; words: number }[] {
  return history
    .filter((log) => log.day >= since)
    .map((log) => ({ day: log.day, words: totalWords(log) }))
    .filter((entry) => entry.words > 0)
    .sort((a, b) => a.day.localeCompare(b.day));
}

/**
 * Replaces one membership's rows with `days`, leaving everyone else's rows alone. Returns the same
 * array when nothing differs, so a caller can skip the write.
 */
export function mergeOwnWords(
  existing: readonly CircleWords[],
  authorId: string,
  membershipId: string,
  days: readonly { day: string; words: number }[],
): readonly CircleWords[] {
  const mine = (row: CircleWords) => row.authorId === authorId && row.membershipId === membershipId;
  const current = existing.filter(mine);
  const same =
    current.length === days.length &&
    days.every((d) => current.some((row) => row.day === d.day && row.words === d.words));
  if (same) return existing;
  return [
    ...existing.filter((row) => !mine(row)),
    ...days.map((d) => ({ authorId, membershipId, day: d.day, words: d.words })),
  ];
}
