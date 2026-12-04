import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { admin, cleanupTestUsers, createTestUser, type TestUser } from "./helpers";

describe("RLS: Suspended account write restrictions (0029)", () => {
  let target: TestUser;
  let other: TestUser;
  let mod: TestUser;

  beforeAll(async () => {
    target = await createTestUser("susp-target");
    other = await createTestUser("susp-other");
    mod = await createTestUser("susp-mod");
    await admin.from("platform_roles").insert({ user_id: mod.id, role: "administrator" });
  });

  afterAll(async () => {
    await cleanupTestUsers();
  });

  it("blocks suspended accounts from shared writes while still allowing bug reports", async () => {
    const postId = randomUUID();
    const seedPost = await other.client.from("community_posts").insert({
      id: postId,
      status: "published",
      title: "Post untuk uji tangguh",
      kind: "prolog",
      visibility: "publik",
      blocks: [{ type: "paragraph", text: "halo" }],
      published_at: new Date().toISOString(),
    });
    expect(seedPost.error).toBeNull();

    const susp = await mod.client.rpc("suspend_account", {
      p_target: target.id,
      p_reason: "Uji penangguhan RLS 0029",
    });
    expect(susp.error).toBeNull();

    try {
      const postAttempt = await target.client.from("community_posts").insert({
        id: randomUUID(),
        status: "published",
        title: "Terbit saat tertangguh",
        kind: "prolog",
        visibility: "publik",
        blocks: [{ type: "paragraph", text: "seharusnya ditolak" }],
        published_at: new Date().toISOString(),
      });
      expect(postAttempt.error).not.toBeNull();

      const commentAttempt = await target.client.from("community_comments").insert({
        id: randomUUID(),
        post_id: postId,
        text: "komentar saat tertangguh",
      });
      expect(commentAttempt.error).not.toBeNull();

      const markAttempt = await target.client
        .from("community_marks")
        .insert({ user_id: target.id, key: `ap:${postId}` });
      expect(markAttempt.error).not.toBeNull();

      const groupAttempt = await target.client.from("writing_groups").insert({
        id: randomUUID(),
        name: "Grup Tertangguh",
        visibility: "publik",
        code: `SP${randomUUID().slice(0, 6).toUpperCase()}`,
        kind: "permanent",
      });
      expect(groupAttempt.error).not.toBeNull();

      const testiAttempt = await target.client.from("class_testimonials").insert({
        id: randomUUID(),
        slug: "kelas-uji-tangguh",
        display_name: "Target",
        text: "Testimoni tertangguh",
        show_name: false,
      });
      expect(testiAttempt.error).not.toBeNull();

      // Bug reports remain allowed so suspended users can contact support/appeal.
      const bugId = randomUUID();
      const bugReport = await target.client.from("bug_reports").insert({
        id: bugId,
        category: "other",
        description: "Mohon tinjau penangguhan akun saya",
      });
      expect(bugReport.error).toBeNull();
      await admin.from("bug_reports").delete().eq("id", bugId);
    } finally {
      await mod.client.rpc("restore_account", {
        p_target: target.id,
        p_reason: "Selesai uji RLS 0029",
      });
      await other.client.from("community_posts").delete().eq("id", postId);
    }
  });
});
