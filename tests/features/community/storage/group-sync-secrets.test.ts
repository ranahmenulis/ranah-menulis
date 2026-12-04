import { describe, expect, it, vi } from "vitest";
import { syncGroupRow } from "@/features/community/storage/remote/group-sync-helpers";
import type { syncGroupRow as SyncGroupRow } from "@/features/community/storage/remote/group-sync-helpers";
import type { WritingGroup } from "@/features/community/groups/group-model";

function fakeSession() {
  const update = vi.fn(() => ({ eq: vi.fn(async () => ({ error: null })) }));
  const session = { client: { from: vi.fn(() => ({ update })) } } as unknown as Parameters<
    typeof SyncGroupRow
  >[0];
  return { session, update };
}

const base = {
  id: "g1",
  name: "Circle",
  description: "",
  visibility: "publik",
  code: "",
  members: [],
  invites: [],
  requests: [],
  progress: [],
  hiddenPosts: [],
  words: [],
} as unknown as WritingGroup;

describe("syncGroupRow and hidden circle secrets", () => {
  it("never writes an empty code back when another field changes", async () => {
    const { session, update } = fakeSession();
    await syncGroupRow(session, { ...base, name: "Renamed" }, base, "u1");
    const payload = (update.mock.calls[0] as unknown as [Record<string, unknown>])[0];
    expect(payload.name).toBe("Renamed");
    expect(payload).not.toHaveProperty("code");
  });

  it("writes the code when a manager rotates it", async () => {
    const { session, update } = fakeSession();
    const old = { ...base, code: "OLDCODE12345" };
    await syncGroupRow(session, { ...old, code: "NEWCODE12345" }, old, "u1");
    const payload = (update.mock.calls[0] as unknown as [Record<string, unknown>])[0];
    expect(payload.code).toBe("NEWCODE12345");
  });
});
