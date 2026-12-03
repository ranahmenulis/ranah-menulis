import type { CircleKind, CircleWords, FinalRow, GroupMember, WritingGroup } from "./group-model";

/**
 * The leaderboard of a Writing Circle (client, 23 November 2026), as pure rules. Days are
 * `yyyy-mm-dd` strings in the writer's own time zone, passed in by the caller: nothing here reads
 * the clock. Every member of the circle is on the board from the moment they join, also with zero
 * words (client Wafiy, 2 December 2026); only words of their linked work count.
 */
export const CHALLENGE_DAYS = 45;
export const CHALLENGE_DAY_PRESETS = [30, 45, 60, 90] as const;
export const MIN_CHALLENGE_DAYS = 1;
export const MAX_CHALLENGE_DAYS = 365;

const DAY = /^(\d{4})-(\d{2})-(\d{2})$/;

const utc = (day: string) => {
  const [y, m, d] = day.split("-").map(Number);
  return Date.UTC(y, m - 1, d);
};

export function isDay(value: string): boolean {
  const match = DAY.exec(value);
  if (!match) return false;
  const [y, m, d] = [Number(match[1]), Number(match[2]), Number(match[3])];
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d;
}

export function addDays(day: string, days: number): string {
  return new Date(utc(day) + days * 86_400_000).toISOString().slice(0, 10);
}

/** The last day of a challenge that starts on `startsOn` and runs for `days` inclusive days. */
export const challengeEnd = (startsOn: string, days = CHALLENGE_DAYS) =>
  addDays(startsOn, days - 1);

/** Inclusive day length of a challenge circle; defaults to `CHALLENGE_DAYS` when dates are absent. */
export function challengeDaysCount(group: Pick<WritingGroup, "startsOn" | "endsOn">): number {
  if (!group.startsOn || !group.endsOn || !isDay(group.startsOn) || !isDay(group.endsOn)) {
    return CHALLENGE_DAYS;
  }
  const diff = Math.round((utc(group.endsOn) - utc(group.startsOn)) / 86_400_000) + 1;
  return diff >= MIN_CHALLENGE_DAYS ? diff : CHALLENGE_DAYS;
}

export function validateChallengeDays(days: number | undefined): "durationInvalid" | null {
  if (days === undefined) return null;
  if (!Number.isInteger(days) || days < MIN_CHALLENGE_DAYS || days > MAX_CHALLENGE_DAYS) {
    return "durationInvalid";
  }
  return null;
}

export const kindOf = (group: Pick<WritingGroup, "kind">): CircleKind => group.kind ?? "permanent";

/** Formats the readable circle kind label, filling `{days}` for challenge circles. */
export function circleKindLabel(
  group: Pick<WritingGroup, "kind" | "startsOn" | "endsOn">,
  kinds: { permanent: string; challenge: string },
): string {
  const kind = kindOf(group);
  if (kind !== "challenge") return kinds.permanent;
  return kinds.challenge.replace("{days}", String(challengeDaysCount(group)));
}

export type ChallengeState = "upcoming" | "running" | "finished";

export function challengeState(
  group: Pick<WritingGroup, "kind" | "startsOn" | "endsOn">,
  today: string,
): ChallengeState | null {
  if (kindOf(group) !== "challenge" || !group.startsOn || !group.endsOn) return null;
  if (today < group.startsOn) return "upcoming";
  return today > group.endsOn ? "finished" : "running";
}

/** Whole days left including today; 0 once it is over. */
export function daysLeft(group: Pick<WritingGroup, "endsOn">, today: string): number {
  if (!group.endsOn || today > group.endsOn) return 0;
  return Math.round((utc(group.endsOn) - utc(today)) / 86_400_000) + 1;
}

export type Period = { from: string; to: string };

/** A permanent circle counts the calendar month of `today`; a challenge counts its own dates. */
export function periodOf(
  group: Pick<WritingGroup, "kind" | "startsOn" | "endsOn">,
  today: string,
): Period {
  if (kindOf(group) === "challenge" && group.startsOn && group.endsOn) {
    return { from: group.startsOn, to: group.endsOn };
  }
  const first = `${today.slice(0, 7)}-01`;
  const nextMonth = `${addDays(first, 31).slice(0, 7)}-01`;
  return { from: first, to: addDays(nextMonth, -1) };
}

export type BoardRow = { authorId: string; words: number; rank: number };

/** Counts a member's words inside the period (the words of the work they linked, FB-3011-28). */
function wordsOf(member: GroupMember, entries: readonly CircleWords[], period: Period): number {
  return entries
    .filter(
      (e) =>
        e.authorId === member.authorId &&
        e.membershipId === member.membershipId &&
        e.day >= period.from &&
        e.day <= period.to,
    )
    .reduce((sum, e) => sum + e.words, 0);
}

/** Everyone in the circle is on the leaderboard; there is no opt-in any more. */
export const boardMembers = (group: Pick<WritingGroup, "members">) => group.members;

/**
 * The live ranking: most words first, equal non-zero words share a rank (1, 1, 3), while members
 * with zero words are numbered sequentially (FB-0212-10), ties ordered by id so the list never
 * shuffles. A finished challenge reads its frozen result instead.
 */
export function boardRows(group: WritingGroup, today: string): BoardRow[] {
  const period = periodOf(group, today);
  const sorted = boardMembers(group)
    .map((member) => ({
      authorId: member.authorId,
      words: wordsOf(member, group.words ?? [], period),
    }))
    .sort((a, b) => b.words - a.words || a.authorId.localeCompare(b.authorId));
  const rows: BoardRow[] = [];
  sorted.forEach((row, i) => {
    const tied = i > 0 && row.words > 0 && sorted[i - 1].words === row.words;
    rows.push({ ...row, rank: tied ? rows[i - 1].rank : i + 1 });
  });
  return rows;
}

/** All the words of the circle's members in the current period. */
export const circleTotal = (group: WritingGroup, today: string): number =>
  boardRows(group, today).reduce((sum, row) => sum + row.words, 0);

/**
 * The result of a finished challenge, for storing. A name is kept so the archive stays readable;
 * `nameOf` is the caller's way to find it.
 */
export function freezeBoard(group: WritingGroup, nameOf: (authorId: string) => string): FinalRow[] {
  return boardRows(group, group.endsOn ?? "").map((row) => ({
    authorId: row.authorId,
    name: nameOf(row.authorId),
    words: row.words,
    rank: row.rank,
  }));
}

/** A person who left: the frozen line stays, without their name or identity. */
export const forgetMember = (
  rows: readonly FinalRow[],
  authorId: string,
  anonymous: string,
): FinalRow[] =>
  rows.map((row) =>
    row.authorId === authorId ? { ...row, authorId: null, name: anonymous } : row,
  );

export type CircleDateProblem = "startRequired" | "startInvalid" | "startInPast";

/** A challenge needs a start day that exists and is not in the past. Permanent circles need none. */
export function validateCircleStart(
  kind: CircleKind,
  startsOn: string,
  today: string,
): CircleDateProblem | null {
  if (kind !== "challenge") return null;
  if (startsOn.trim() === "") return "startRequired";
  if (!isDay(startsOn)) return "startInvalid";
  return startsOn < today ? "startInPast" : null;
}

/** Validates kind, duration, and start date when creating a circle, returning stored fields. */
export function resolveCircleKind(
  input: Pick<WritingGroup, "kind" | "startsOn" | "durationDays">,
  today: string,
): {
  problem: CircleDateProblem | "durationInvalid" | null;
  extra: Partial<Pick<WritingGroup, "kind" | "startsOn" | "endsOn">>;
} {
  const kind = input.kind ?? "permanent";
  if (kind !== "challenge") return { problem: null, extra: {} };
  const days = input.durationDays === undefined ? CHALLENGE_DAYS : input.durationDays;
  const durationProblem = validateChallengeDays(days);
  if (durationProblem) return { problem: durationProblem, extra: {} };
  const problem = validateCircleStart(kind, input.startsOn ?? "", today);
  const startsOn = input.startsOn;
  return {
    problem,
    extra: startsOn ? { kind, startsOn, endsOn: challengeEnd(startsOn, days) } : {},
  };
}
