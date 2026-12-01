import { accountSession } from "@/features/studio/storage/store";
import { createClient } from "@/lib/supabase/client";
import { kindOf } from "./board-model";
import {
  changeGroup,
  doneGroup,
  refuseGroup,
  saveGroupChange,
  type GroupResult,
} from "./group-actions";
import { canManageGroup, memberOf, type GroupPreview, type WritingGroup } from "./group-model";
import { groupMessage, type GroupCode } from "./group-messages";
import { writingGroups } from "./group-store";
import { readGroupReader } from "./group-viewer";

export type GroupPreviewResult =
  { ok: true; group: GroupPreview } | { ok: false; code: GroupCode; message: string };

const refusePreview = (code: GroupCode): GroupPreviewResult => ({
  ok: false,
  code,
  message: groupMessage(code),
});

const newInviteToken = () => crypto.randomUUID().replaceAll("-", "");

function localPreviewOf(group: WritingGroup, reader: string | null): GroupPreview {
  return {
    id: group.id,
    name: group.name,
    description: group.description,
    visibility: group.visibility,
    kind: kindOf(group),
    official: group.official,
    logoUrl: group.logoUrl,
    alreadyMember: Boolean(memberOf(group, reader)),
    requestPending: Boolean(
      reader && (group.requests ?? []).some((item) => item.authorId === reader),
    ),
  };
}

/** Local synchronous preview by Access Code (offline / unit tests). */
export function previewGroupByCode(raw: string): GroupPreviewResult {
  const reader = readGroupReader();
  if (!reader) return refusePreview("blocked");
  const value = raw.trim().toUpperCase();
  const group = value && writingGroups.read().find((item) => item.code.toUpperCase() === value);
  if (!group) return refusePreview("invalidCode");
  if (group.codeEnabled === false) return refusePreview("codeDisabled");
  return { ok: true, group: localPreviewOf(group, reader) };
}

/** Remote preview via security-definer RPC so Unlisted Circles remain hidden from direct SELECT. */
export async function previewGroupByCodeRemote(raw: string): Promise<GroupPreviewResult> {
  const session = await accountSession();
  if (!session) return refusePreview("blocked");
  const { data, error } = await session.client.rpc("preview_group_by_code", { p_code: raw });
  if (error || !data || typeof data !== "object") return refusePreview("invalidCode");
  const res = data as { ok?: boolean; code?: GroupCode; group?: GroupPreview };
  if (res.ok && res.group) return { ok: true, group: res.group };
  return refusePreview(res.code ?? "invalidCode");
}

/**
 * Joins via Access Code in local store:
 * - Unlisted & Public -> instant membership (FB-0112-06)
 * - Private-Discoverable -> pending join request (FB-3011-05)
 */
export function confirmJoinByCode(raw: string): GroupResult & { id?: string } {
  const reader = readGroupReader();
  if (!reader) return refuseGroup("blocked");
  const value = raw.trim().toUpperCase();
  const group = value && writingGroups.read().find((item) => item.code.toUpperCase() === value);
  if (!group) return refuseGroup("invalidCode");
  if (group.codeEnabled === false) return refuseGroup("codeDisabled");
  if (memberOf(group, reader)) return { ...doneGroup("alreadyMember"), id: group.id };

  if (group.visibility === "unlisted" || group.visibility === "publik") {
    const joined = addMemberDirect(group.id);
    return joined.ok ? { ...joined, id: group.id } : joined;
  }
  return requestToJoinGroup(group.id);
}

export async function confirmJoinByCodeRemote(raw: string): Promise<GroupResult & { id?: string }> {
  const session = await accountSession();
  if (!session) return refuseGroup("blocked");
  const { data, error } = await session.client.rpc("join_group_by_code", { p_code: raw });
  if (error || !data || typeof data !== "object") return refuseGroup("invalidCode");
  const res = data as { ok?: boolean; code?: GroupCode; id?: string };
  if (res.ok && (res.code === "joined" || res.code === "alreadyMember") && res.id) {
    await writingGroups.refresh();
    return { ...doneGroup(res.code), id: res.id };
  }
  if (res.ok && res.code === "requestSent") {
    await writingGroups.refresh();
    return doneGroup("requestSent");
  }
  return refuseGroup(res.code ?? "invalidCode");
}

/** Preview via Invitation Link token (/grup/undangan/[token]). Guests can also preview. */
export function previewGroupByToken(token: string): GroupPreviewResult {
  const reader = readGroupReader();
  const value = token.trim();
  const group = value && writingGroups.read().find((item) => item.inviteToken === value);
  if (!group) return refusePreview("inviteUnavailable");
  if (group.inviteLinkEnabled === false) return refusePreview("inviteLinkDisabled");
  return { ok: true, group: localPreviewOf(group, reader) };
}

export async function previewGroupByTokenRemote(token: string): Promise<GroupPreviewResult> {
  const session = await accountSession();
  const client = session?.client ?? createClient();
  if (!client) return refusePreview("inviteUnavailable");
  const { data, error } = await client.rpc("preview_group_by_invite_token", { p_token: token });
  if (error || !data || typeof data !== "object") return refusePreview("inviteUnavailable");
  const res = data as { ok?: boolean; code?: GroupCode; group?: GroupPreview };
  if (res.ok && res.group) return { ok: true, group: res.group };
  return refusePreview(res.code ?? "inviteUnavailable");
}

export function confirmJoinByToken(token: string): GroupResult & { id?: string } {
  const reader = readGroupReader();
  if (!reader) return refuseGroup("blocked");
  const value = token.trim();
  const group = value && writingGroups.read().find((item) => item.inviteToken === value);
  if (!group) return refuseGroup("inviteUnavailable");
  if (group.inviteLinkEnabled === false) return refuseGroup("inviteLinkDisabled");
  if (memberOf(group, reader)) return { ...doneGroup("alreadyMember"), id: group.id };

  if (group.visibility === "unlisted" || group.visibility === "publik") {
    const joined = addMemberDirect(group.id);
    return joined.ok ? { ...joined, id: group.id } : joined;
  }
  return requestToJoinGroup(group.id);
}

export async function confirmJoinByTokenRemote(
  token: string,
): Promise<GroupResult & { id?: string }> {
  const session = await accountSession();
  if (!session) return refuseGroup("blocked");
  const { data, error } = await session.client.rpc("join_group_by_invite_token", {
    p_token: token,
  });
  if (error || !data || typeof data !== "object") return refuseGroup("inviteUnavailable");
  const res = data as { ok?: boolean; code?: GroupCode; id?: string };
  if (res.ok && (res.code === "joined" || res.code === "alreadyMember") && res.id) {
    await writingGroups.refresh();
    return { ...doneGroup(res.code), id: res.id };
  }
  if (res.ok && res.code === "requestSent") {
    await writingGroups.refresh();
    return doneGroup("requestSent");
  }
  return refuseGroup(res.code ?? "inviteUnavailable");
}

function addMemberDirect(id: string): GroupResult {
  return changeGroup(id, (group, groups, { authorId }) => {
    if (memberOf(group, authorId)) return doneGroup("alreadyMember");
    const member = { authorId, membershipId: crypto.randomUUID(), admin: false };
    saveGroupChange(
      groups,
      {
        ...group,
        members: [...group.members, member],
        invites: group.invites.filter((invite) => invite.authorId !== authorId),
        requests: (group.requests ?? []).filter((request) => request.authorId !== authorId),
      },
      authorId,
      { action: "group.join", targetId: authorId },
    );
    return doneGroup("joined");
  });
}

/** Sends a Join Request for a Private – Discoverable Circle from its detail page. */
export function requestToJoinGroup(id: string): GroupResult {
  return changeGroup(id, (group, groups, { authorId }) => {
    if (memberOf(group, authorId)) return doneGroup("alreadyMember");
    if (group.visibility !== "privat") return refuseGroup("unavailable");
    const asked = group.requests ?? [];
    if (!asked.some((request) => request.authorId === authorId)) {
      const requests = [...asked, { authorId, at: Date.now() }];
      saveGroupChange(groups, { ...group, requests }, authorId);
    }
    return doneGroup("requestSent");
  });
}

export async function requestJoinDiscoverableRemote(id: string): Promise<GroupResult> {
  const session = await accountSession();
  if (!session) return refuseGroup("blocked");
  const { data, error } = await session.client.rpc("request_join_discoverable_group", {
    p_group_id: id,
  });
  if (error || !data || typeof data !== "object") return refuseGroup("unavailable");
  const res = data as { ok?: boolean; code?: GroupCode };
  if (res.ok) {
    await writingGroups.refresh();
    return doneGroup(res.code ?? "requestSent");
  }
  return refuseGroup(res.code ?? "unavailable");
}

function canControlAccess(group: WritingGroup, authorId: string, platform: boolean) {
  if (group.visibility === "unlisted") return platform;
  return canManageGroup(group, authorId, platform);
}

/** Enables or disables the circle's Access Code (RM Admin only for Unlisted Circles). */
export function setGroupCodeEnabled(id: string, enabled: boolean): GroupResult {
  return changeGroup(id, (group, groups, { authorId, platform }) => {
    if (!canControlAccess(group, authorId, platform)) return refuseGroup("blocked");
    saveGroupChange(groups, { ...group, codeEnabled: enabled }, authorId, {
      action: "group.code",
    });
    return doneGroup(enabled ? "codeEnabled" : "codeDisabledDone");
  });
}

/** Rotates the secret Invitation Link token (invalidating the previous URL). */
export function rotateInviteToken(id: string): GroupResult {
  return changeGroup(id, (group, groups, { authorId, platform }) => {
    if (!canControlAccess(group, authorId, platform)) return refuseGroup("blocked");
    saveGroupChange(
      groups,
      { ...group, inviteToken: newInviteToken(), inviteLinkEnabled: true },
      authorId,
      { action: "group.code" },
    );
    return doneGroup("inviteLinkRotated");
  });
}

/** Enables or revokes/disables the circle's Invitation Link. */
export function setInviteLinkEnabled(id: string, enabled: boolean): GroupResult {
  return changeGroup(id, (group, groups, { authorId, platform }) => {
    if (!canControlAccess(group, authorId, platform)) return refuseGroup("blocked");
    const token = group.inviteToken ?? newInviteToken();
    saveGroupChange(
      groups,
      { ...group, inviteToken: token, inviteLinkEnabled: enabled },
      authorId,
      { action: "group.code" },
    );
    return doneGroup(enabled ? "inviteLinkEnabled" : "inviteLinkDisabledDone");
  });
}
