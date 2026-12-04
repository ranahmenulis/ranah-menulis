"use client";

import { createLocalListStore } from "@/lib/local-list-store";
import { auditLogRemoteSync } from "../storage/remote-kelola-lists";

/**
 * The log of sensitive actions (PLT-05: who, what, when). Append-only: there is no function that
 * changes or removes an entry, and none may be added (AC-SA4). Kept in localStorage `ranah.auditLog`
 * until the backend exists, where it becomes a table nobody can update or delete. The screen that
 * reads it is 6g-6.
 */
const AUDIT_ACTIONS = [
  "role.grant",
  "role.revoke",
  "account.suspend",
  "account.restore",
  /** Written by the account itself when its owner deletes it; the actor is gone afterwards. */
  "account.delete",
  "staff.assign",
  "staff.unassign",
  "report.dismiss",
  "content.hide",
  "content.restore",
  "content.delete",
  "contest.results.amend",
  "pick.add",
  "pick.remove",
  "pick.move",
  "featured.add",
  "featured.remove",
  "setting.communityLink.set",
  "setting.communityLink.clear",
  "group.create",
  "group.update",
  "group.invite",
  "group.join",
  "group.leave",
  "group.remove",
  "group.admin.grant",
  "group.admin.revoke",
  "group.official.grant",
  "group.official.revoke",
  "group.delete",
  "group.code",
  "group.request.accept",
  "group.request.decline",
  "group.board.freeze",
  "group.post.hide",
  "event.create",
  "event.update",
  "testimonial.hide",
  "testimonial.restore",
  "bugreport.progress",
  "bugreport.resolve",
  /** Not stored here: read from the judging log (BR-PRJ-09) when the log is shown. */
  "contest.reopen",
] as const;

export type AuditAction = (typeof AUDIT_ACTIONS)[number];

export const isAuditAction = (value: unknown): value is AuditAction =>
  (AUDIT_ACTIONS as readonly unknown[]).includes(value);

export type AuditEntry = {
  id: string;
  at: number;
  actorId: string;
  action: AuditAction;
  /** The person the action is about; none for an action on a contest. */
  targetId?: string;
  /** What else it is about: "post:<id>" or "comment:<id>" for moderation. */
  ref?: string;
  /** A name for what the action is about, kept when the thing itself can be gone (a post title). */
  label?: string;
  /** The role granted, revoked or assigned. */
  role?: string;
  /** The project an assignment belongs to. */
  slug?: string;
  reason?: string;
};

const optionalText = (value: unknown) => value === undefined || typeof value === "string";

const isEntry = (value: unknown): value is AuditEntry => {
  if (typeof value !== "object" || value === null) return false;
  const e = value as Record<string, unknown>;
  return (
    typeof e.id === "string" &&
    Number.isFinite(e.at) &&
    typeof e.actorId === "string" &&
    isAuditAction(e.action) &&
    optionalText(e.targetId) &&
    optionalText(e.ref) &&
    optionalText(e.label) &&
    optionalText(e.role) &&
    optionalText(e.slug) &&
    optionalText(e.reason)
  );
};

export const auditLog = createLocalListStore<AuditEntry>(
  "ranah.auditLog",
  isEntry,
  [],
  auditLogRemoteSync,
);

export type NewAuditEntry = Omit<AuditEntry, "id" | "at">;

/** Adds entries in one write, all stamped with the same moment. */
export function appendAudit(entries: readonly NewAuditEntry[], at = Date.now()) {
  if (entries.length === 0) return;
  const current = auditLog.read();
  const added = entries.map((entry, i) => ({ ...entry, id: `${at}-${current.length + i}`, at }));
  auditLog.write([...current, ...added]);
}

export const useAuditLog = auditLog.use;
