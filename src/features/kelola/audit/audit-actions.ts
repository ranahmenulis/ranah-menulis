/** The actions the audit log knows a sentence for. Kept apart so storage code can import it without a cycle. */
export const AUDIT_ACTIONS = [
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
