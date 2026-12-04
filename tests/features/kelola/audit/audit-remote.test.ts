import { beforeEach, describe, expect, it, vi } from "vitest";

const session = vi.hoisted(() => ({ current: null as unknown }));
vi.mock("@/features/studio/storage/store", () => ({ accountSession: async () => session.current }));

import { auditSentence } from "@/features/kelola/audit/audit-text";
import { AUDIT_KINDS, logRows } from "@/features/kelola/audit/audit-model";
import { auditLogRemoteSync } from "@/features/kelola/storage/remote-kelola-lists";

const OWNER = "11111111-1111-4111-8111-111111111111";

function clientWith(rows: unknown[]) {
  const query = {
    select: () => query,
    order: () => query,
    limit: async () => ({ data: rows, error: null }),
  };
  return { from: () => query };
}

const row = (action: string, extra: Record<string, unknown> = {}) => ({
  id: action,
  actor_id: null,
  action,
  target_id: null,
  detail: null,
  created_at: "2026-12-04T08:00:00Z",
  ...extra,
});

describe("audit log from the database", () => {
  beforeEach(() => {
    session.current = null;
  });

  it("reads an account deleted by its owner as a sentence, not a crash", async () => {
    session.current = {
      userId: "someone-else",
      client: clientWith([row("account.delete", { target_id: OWNER })]),
    };
    const entries = (await auditLogRemoteSync.load()) ?? [];
    expect(entries).toHaveLength(1);
    expect(auditSentence(entries[0], "id")).toBe("Akun Pengguna dihapus oleh pemiliknya.");
    expect(auditSentence(entries[0], "en")).toBe("The account of User was deleted by its owner.");
    expect(logRows(entries, [], "role")).toHaveLength(1);
    expect(AUDIT_KINDS.some((k) => k.id === "role")).toBe(true);
  });

  it("leaves out an action the screen has no sentence for", async () => {
    session.current = {
      userId: "someone-else",
      client: clientWith([row("something.new"), row("role.grant", { target_id: OWNER })]),
    };
    const entries = (await auditLogRemoteSync.load()) ?? [];
    expect(entries.map((e) => e.action)).toEqual(["role.grant"]);
  });
});

describe("module loading order", () => {
  it("loads the storage module first without a circular import crash", async () => {
    vi.resetModules();
    await expect(import("@/features/kelola/storage/remote-kelola-lists")).resolves.toBeDefined();
    await expect(import("@/features/kelola/audit/audit-log")).resolves.toBeDefined();
  });
});
