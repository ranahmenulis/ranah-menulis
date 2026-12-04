import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { admin, anonClient, cleanupTestUsers, createTestUser, type TestUser } from "./helpers";

// Migration 0028 (RM-08): the join code and invite token of a Writing Circle are not readable from
// the table; only managers receive them through get_my_group_access().

describe("RLS: circle secrets (0028)", () => {
  let owner: TestUser;
  let member: TestUser;
  let stranger: TestUser;
  let groupId: string;
  const code = randomUUID().slice(0, 12).toUpperCase();

  beforeAll(async () => {
    [owner, member, stranger] = await Promise.all([
      createTestUser("secret-owner"),
      createTestUser("secret-member"),
      createTestUser("secret-stranger"),
    ]);
    const made = await owner.client
      .from("writing_groups")
      .insert({ name: "Secret circle", visibility: "publik", code })
      .select("id")
      .single();
    if (made.error) throw new Error(made.error.message);
    groupId = made.data.id as string;
    const rows = [
      { group_id: groupId, user_id: owner.id, membership_id: randomUUID(), is_admin: true },
      { group_id: groupId, user_id: member.id, membership_id: randomUUID(), is_admin: false },
    ];
    expect((await admin.from("group_members").insert(rows)).error).toBeNull();
  });

  afterAll(async () => {
    await admin.from("writing_groups").delete().eq("id", groupId);
    await cleanupTestUsers();
  });

  it("lets guests and users read the public columns but not code or invite_token", async () => {
    for (const client of [anonClient(), stranger.client, member.client]) {
      const open = await client.from("writing_groups").select("id,name").eq("id", groupId);
      expect(open.error).toBeNull();
      expect(open.data).toHaveLength(1);
      for (const column of ["code", "invite_token", "*"]) {
        const secret = await client.from("writing_groups").select(column).eq("id", groupId);
        expect(secret.error).not.toBeNull();
      }
    }
  });

  it("does not expose the access RPC to guests", async () => {
    const result = await anonClient().rpc("get_my_group_access");
    expect(result.error).not.toBeNull();
  });

  it("returns code and token to the circle admin only", async () => {
    const mine = await owner.client.rpc("get_my_group_access");
    expect(mine.error).toBeNull();
    const row = (mine.data as { group_id: string; code: string; invite_token: string }[]).find(
      (r) => r.group_id === groupId,
    );
    expect(row?.code).toBe(code);
    expect(row?.invite_token).toBeTruthy();

    for (const other of [member, stranger]) {
      const theirs = await other.client.rpc("get_my_group_access");
      expect(theirs.error).toBeNull();
      expect((theirs.data as { group_id: string }[]).some((r) => r.group_id === groupId)).toBe(
        false,
      );
    }
  });

  it("keeps the code when the admin edits another field", async () => {
    const edit = await owner.client
      .from("writing_groups")
      .update({ name: "Renamed" })
      .eq("id", groupId);
    expect(edit.error).toBeNull();
    const after = await admin.from("writing_groups").select("name,code").eq("id", groupId).single();
    expect(after.data).toEqual({ name: "Renamed", code });
  });
});
