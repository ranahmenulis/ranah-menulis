import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { admin, anonClient, cleanupTestUsers, createTestUser, type TestUser } from "./helpers";

/**
 * RM-26: the app deletes a comment by blanking its text (the column needs one character) and,
 * when nobody replied, setting deleted_at. Only the comment's author may do that.
 */
describe("RLS: deleting your own comment", () => {
  let a: TestUser; // writes the post
  let b: TestUser; // comments
  let c: TestUser; // another reader
  let postId: string;

  beforeAll(async () => {
    a = await createTestUser("cdel-a");
    b = await createTestUser("cdel-b");
    c = await createTestUser("cdel-c");
    postId = randomUUID();
    const post = await a.client.from("community_posts").insert({
      id: postId,
      author_id: a.id,
      status: "published",
      title: "Tulisan untuk uji hapus komentar",
      kind: "prolog",
      blocks: [{ type: "paragraph", text: "Isi" }],
      visibility: "publik",
      published_at: new Date().toISOString(),
    });
    expect(post.error).toBeNull();
  });
  afterAll(async () => {
    await admin.from("community_posts").delete().eq("id", postId);
    await cleanupTestUsers();
  });

  async function comment(client: TestUser, text: string, parentId: string | null = null) {
    const id = randomUUID();
    const res = await client.client.from("community_comments").insert({
      id,
      post_id: postId,
      author_id: client.id,
      parent_id: parentId,
      text,
    });
    expect(res.error).toBeNull();
    return id;
  }

  const visibleTo = async (reader: { from: TestUser["client"]["from"] }, id: string) =>
    (await reader.from("community_comments").select("id, text").eq("id", id)).data ?? [];

  it("erases the text and hides the row from everyone else when nobody replied", async () => {
    const id = await comment(b, "Kalimat yang kusesali");
    const res = await b.client
      .from("community_comments")
      .update({ text: " ", deleted_at: new Date().toISOString() })
      .eq("id", id)
      .select("id");
    expect(res.error).toBeNull();
    expect(res.data).toHaveLength(1);

    expect(await visibleTo(a.client, id)).toEqual([]);
    expect(await visibleTo(c.client, id)).toEqual([]);
    expect(await visibleTo(anonClient(), id)).toEqual([]);
    // The text is gone for good, even where the row can still be read (the author, admins).
    const raw = await admin.from("community_comments").select("text").eq("id", id).single();
    expect(raw.data?.text).toBe(" ");
  });

  it("keeps the row readable, with the text erased, when someone replied", async () => {
    const parent = await comment(b, "Komentar yang punya balasan");
    const replyId = await comment(c, "Balasan C", parent);
    const res = await b.client
      .from("community_comments")
      .update({ text: " " })
      .eq("id", parent)
      .select("id");
    expect(res.error).toBeNull();
    expect(res.data).toHaveLength(1);

    for (const reader of [a.client, c.client, anonClient()]) {
      expect(await visibleTo(reader, parent)).toEqual([{ id: parent, text: " " }]);
      expect(await visibleTo(reader, replyId)).toEqual([{ id: replyId, text: "Balasan C" }]);
    }
  });

  it("does not let anyone else erase a comment, not even the post's author", async () => {
    const id = await comment(b, "Punya B");
    for (const other of [a, c]) {
      const res = await other.client
        .from("community_comments")
        .update({ text: " ", deleted_at: new Date().toISOString() })
        .eq("id", id)
        .select("id");
      expect(res.data ?? []).toHaveLength(0);
    }
    const raw = await admin.from("community_comments").select("text, deleted_at").eq("id", id);
    expect(raw.data?.[0]).toEqual({ text: "Punya B", deleted_at: null });
  });

  it("refuses an empty text, so a blank must be the single-space tombstone", async () => {
    const id = await comment(b, "Tidak boleh kosong");
    const res = await b.client.from("community_comments").update({ text: "" }).eq("id", id);
    expect(res.error).not.toBeNull();
  });
});
