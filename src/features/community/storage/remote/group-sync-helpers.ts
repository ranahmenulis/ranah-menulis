import type { accountSession } from "@/features/studio/storage/store";
import type { GroupMember, LinkedWork, WritingGroup } from "../../groups/group-model";
import { isUuid } from "./row-mapping";

type AccountSession = NonNullable<Awaited<ReturnType<typeof accountSession>>>;

function sameLinkedWork(a?: LinkedWork, b?: LinkedWork): boolean {
  if (!a && !b) return true;
  if (!a || !b) return false;
  return a.kind === b.kind && a.id === b.id && a.title === b.title;
}

function linkedWorkColumns(work: GroupMember["linkedWork"]) {
  return work && isUuid(work.id)
    ? {
        linked_work_kind: work.kind,
        linked_work_id: work.id,
        linked_work_title: work.title,
      }
    : {
        linked_work_kind: null,
        linked_work_id: null,
        linked_work_title: null,
      };
}

export async function syncGroupRow(
  session: AccountSession,
  g: WritingGroup,
  old: WritingGroup | undefined,
  uid: string,
) {
  if (!old) {
    await session.client.from("writing_groups").insert({
      id: g.id,
      name: g.name,
      description: g.description,
      visibility: g.visibility,
      code: g.code,
      logo_url: g.logoUrl ?? null,
      code_enabled: g.codeEnabled ?? true,
      ...(g.inviteToken ? { invite_token: g.inviteToken } : {}),
      invite_link_enabled: g.inviteLinkEnabled ?? true,
      kind: g.kind ?? null,
      starts_on: g.startsOn ?? null,
      ends_on: g.endsOn ?? null,
      final_board: g.finalBoard ?? null,
      ...(g.official ? { official: true } : {}),
      created_by: uid,
    });
    return;
  }
  const officialChanged = Boolean(old.official) !== Boolean(g.official);
  const logoChanged = (old.logoUrl ?? null) !== (g.logoUrl ?? null);
  const codeEnabledChanged = (old.codeEnabled ?? true) !== (g.codeEnabled ?? true);
  const codeChanged = old.code !== g.code;
  const tokenChanged = (old.inviteToken ?? null) !== (g.inviteToken ?? null);
  const linkEnabledChanged = (old.inviteLinkEnabled ?? true) !== (g.inviteLinkEnabled ?? true);
  const changed =
    old.name !== g.name ||
    old.description !== g.description ||
    old.visibility !== g.visibility ||
    codeChanged ||
    old.finalBoard !== g.finalBoard ||
    officialChanged ||
    logoChanged ||
    codeEnabledChanged ||
    tokenChanged ||
    linkEnabledChanged;
  if (!changed) return;
  await session.client
    .from("writing_groups")
    .update({
      name: g.name,
      description: g.description,
      visibility: g.visibility,
      // Non-managers load an empty code; never write it back over the real one.
      ...(codeChanged && g.code ? { code: g.code } : {}),
      final_board: g.finalBoard ?? null,
      ...(logoChanged ? { logo_url: g.logoUrl ?? null } : {}),
      ...(codeEnabledChanged ? { code_enabled: g.codeEnabled ?? true } : {}),
      ...(tokenChanged && g.inviteToken ? { invite_token: g.inviteToken } : {}),
      ...(linkEnabledChanged ? { invite_link_enabled: g.inviteLinkEnabled ?? true } : {}),
      ...(officialChanged ? { official: Boolean(g.official) } : {}),
    })
    .eq("id", g.id);
}

export async function syncGroupMembers(
  session: AccountSession,
  g: WritingGroup,
  old: WritingGroup | undefined,
  resolveUser: (id: string) => string,
) {
  const oldMembers = new Map((old?.members ?? []).map((m) => [resolveUser(m.authorId), m]));
  const nextIds = new Set<string>();
  for (const m of g.members) {
    const memberUid = resolveUser(m.authorId);
    if (!isUuid(memberUid)) continue;
    nextIds.add(memberUid);
    const prevM = oldMembers.get(memberUid);
    if (!prevM) {
      await session.client.from("group_members").insert({
        group_id: g.id,
        user_id: memberUid,
        membership_id: m.membershipId,
        is_admin: m.admin,
        board: Boolean(m.board),
        board_since: m.boardSince ?? null,
        ...linkedWorkColumns(m.linkedWork),
      });
    } else if (
      prevM.admin !== m.admin ||
      Boolean(prevM.board) !== Boolean(m.board) ||
      prevM.boardSince !== m.boardSince ||
      !sameLinkedWork(prevM.linkedWork, m.linkedWork)
    ) {
      await session.client
        .from("group_members")
        .update({
          is_admin: m.admin,
          board: Boolean(m.board),
          board_since: m.boardSince ?? null,
          ...linkedWorkColumns(m.linkedWork),
        })
        .eq("group_id", g.id)
        .eq("user_id", memberUid);
    }
  }
  for (const oldUid of oldMembers.keys()) {
    if (!nextIds.has(oldUid) && isUuid(oldUid)) {
      await session.client
        .from("group_members")
        .delete()
        .eq("group_id", g.id)
        .eq("user_id", oldUid);
    }
  }
}

/**
 * Syncs pending join requests AFTER `syncGroupMembers`, because `group_members_insert` RLS checks
 * that a matching `group_join_requests` row exists when a Circle Admin accepts a request.
 */
export async function syncGroupRequests(
  session: AccountSession,
  g: WritingGroup,
  old: WritingGroup | undefined,
  resolveUser: (id: string) => string,
) {
  const oldIds = new Set((old?.requests ?? []).map((r) => resolveUser(r.authorId)).filter(isUuid));
  const nextIds = new Set((g.requests ?? []).map((r) => resolveUser(r.authorId)).filter(isUuid));
  for (const reqUid of nextIds) {
    if (!oldIds.has(reqUid)) {
      await session.client
        .from("group_join_requests")
        .upsert({ group_id: g.id, user_id: reqUid }, { onConflict: "group_id,user_id" });
    }
  }
  for (const oldUid of oldIds) {
    if (!nextIds.has(oldUid)) {
      await session.client
        .from("group_join_requests")
        .delete()
        .eq("group_id", g.id)
        .eq("user_id", oldUid);
    }
  }
}

export async function syncOwnBoardWords(
  session: AccountSession,
  g: WritingGroup,
  old: WritingGroup | undefined,
  uid: string,
  resolveUser: (id: string) => string,
) {
  const nextMine = (g.words ?? []).filter((w) => resolveUser(w.authorId) === uid);
  const prevMine = (old?.words ?? []).filter((w) => resolveUser(w.authorId) === uid);
  const nextDays = new Set(nextMine.map((w) => w.day));

  for (const w of nextMine) {
    await session.client.from("group_board_words").upsert(
      {
        group_id: g.id,
        user_id: uid,
        membership_id: w.membershipId,
        day: w.day,
        words: w.words,
      },
      { onConflict: "group_id,user_id,day" },
    );
  }

  for (const oldW of prevMine) {
    if (!nextDays.has(oldW.day)) {
      await session.client
        .from("group_board_words")
        .delete()
        .eq("group_id", g.id)
        .eq("user_id", uid)
        .eq("day", oldW.day);
    }
  }
}
