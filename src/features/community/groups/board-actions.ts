import type { DailyLog } from "@/features/studio/daily-progress";
import type { DocumentSummary } from "@/features/studio/storage/document-store";
import { personById } from "@/features/kelola/admin/people";
import { challengeState, freezeBoard, isDay, periodOf } from "./board-model";
import { linkedActiveWords, linkedDays, linkedDocIdsFor, mergeOwnWords } from "./board-sync";
import {
  changeGroup,
  doneGroup,
  refuseGroup,
  saveGroupChange,
  type GroupResult,
} from "./group-actions";
import { memberOf, type CircleWords, type GroupMember, type LinkedWork } from "./group-model";

function withoutMemberWords(
  words: readonly CircleWords[] | undefined,
  member: Pick<GroupMember, "authorId" | "membershipId">,
): CircleWords[] {
  return (words ?? []).filter(
    (row) => !(row.authorId === member.authorId && row.membershipId === member.membershipId),
  );
}

/**
 * Links one Studio document or book to the member's place on this circle's leaderboard, or unlinks
 * it when `work` is null (FB-2911-06). The member stays on the board either way (0 words without a
 * work). Unlinking or switching works immediately clears previous words for this membership so the
 * leaderboard reflects only the currently linked work.
 */
export function setLinkedWork(id: string, work: LinkedWork | null, today: string): GroupResult {
  if (work && !isDay(today)) return refuseGroup("unavailable");
  return changeGroup(id, (group, groups, { authorId }) => {
    const member = memberOf(group, authorId);
    if (!member) return refuseGroup("blocked");

    if (!work) {
      const members = group.members.map((item) =>
        item.authorId !== authorId ? item : { ...item, linkedWork: undefined },
      );
      const words = withoutMemberWords(group.words, member);
      saveGroupChange(groups, { ...group, members, words }, authorId);
      return doneGroup("workUnlinked");
    }

    const sameTarget = member.linkedWork?.kind === work.kind && member.linkedWork?.id === work.id;
    if (sameTarget && member.linkedWork?.title === work.title) {
      return doneGroup("workLinked");
    }

    const switchedTarget =
      member.linkedWork &&
      (member.linkedWork.kind !== work.kind || member.linkedWork.id !== work.id);

    const members = group.members.map((item) =>
      item.authorId !== authorId ? item : { ...item, linkedWork: work },
    );
    const words = switchedTarget ? withoutMemberWords(group.words, member) : group.words;
    saveGroupChange(groups, { ...group, members, ...(words ? { words } : {}) }, authorId);
    return doneGroup("workLinked");
  });
}

/**
 * Copies daily word counts strictly for the member's linked Studio document or book (all active
 * chapters) into the circle for the active period (with fallback to the linked work's current
 * active word count when no daily logs exist in the period, FB-3011-28).
 */
export function syncOwnWords(
  id: string,
  history: readonly DailyLog[],
  docs?: readonly DocumentSummary[],
  today?: string,
): GroupResult {
  return changeGroup(id, (group, groups, { authorId }) => {
    const member = memberOf(group, authorId);
    if (!member?.linkedWork) return refuseGroup("blocked");
    if (!today || !isDay(today)) return refuseGroup("unavailable");
    const docIds = linkedDocIdsFor(member.linkedWork, docs);
    const referenceDay = today;
    const period = periodOf(group, referenceDay);
    const since = period.from;
    const fallbackWords = linkedActiveWords(member.linkedWork, docs);
    const fallbackDay =
      referenceDay >= period.from && referenceDay <= period.to ? referenceDay : period.from;
    const existing = group.words ?? [];
    const words = mergeOwnWords(
      existing,
      member.authorId,
      member.membershipId,
      linkedDays(
        history,
        docIds,
        since,
        fallbackWords > 0 ? { day: fallbackDay, words: fallbackWords } : undefined,
      ),
    );
    if (words === existing) return doneGroup("boardOn");
    saveGroupChange(groups, { ...group, words: [...words] }, authorId);
    return doneGroup("boardOn");
  });
}

/**
 * Stores the result of a challenge once its last day has passed, so the archive no longer depends
 * on live rows. Read again when called; a circle already frozen, or still running, is left alone.
 */
export function freezeFinishedChallenge(id: string, today: string): GroupResult {
  return changeGroup(id, (group, groups, { authorId }) => {
    if (!memberOf(group, authorId)) return refuseGroup("blocked");
    if (challengeState(group, today) !== "finished" || group.finalBoard) {
      return refuseGroup("unavailable");
    }
    const finalBoard = freezeBoard(group, (who) => personById(who)?.name ?? "");
    saveGroupChange(groups, { ...group, finalBoard }, authorId, { action: "group.board.freeze" });
    return doneGroup("boardOn");
  });
}
