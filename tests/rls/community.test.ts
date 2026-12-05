import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { admin, anonClient, cleanupTestUsers, createTestUser, type TestUser } from "./helpers";

const PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=",
  "base64",
);

describe("RLS: Community", () => {
  let a: TestUser;
  let b: TestUser;
  let mod: TestUser;
  let publicPostId: string;
  let groupPostId: string;

  beforeAll(async () => {
    a = await createTestUser("comm-a");
    b = await createTestUser("comm-b");
    mod = await createTestUser("comm-mod");
    await admin.from("platform_roles").insert({ user_id: mod.id, role: "administrator" });
  });

  afterAll(async () => {
    await cleanupTestUsers();
  });

  it("keeps drafts private and exposes published public posts to visitors and other users", async () => {
    const draftId = randomUUID();
    const pubId = randomUUID();
    publicPostId = pubId;

    const draft = await a.client.from("community_posts").insert({
      id: draftId,
      status: "draft",
      title: "Draf A",
      kind: "prolog",
      blocks: [{ type: "paragraph", text: "rahasia" }],
    });
    expect(draft.error).toBeNull();

    const pub = await a.client.from("community_posts").insert({
      id: pubId,
      status: "published",
      title: "Karya Publik A",
      kind: "cuplikan",
      genre: "Cerpen",
      visibility: "publik",
      blocks: [{ type: "paragraph", text: "terbit" }],
      published_at: new Date().toISOString(),
    });
    expect(pub.error).toBeNull();

    const bSees = await b.client.from("community_posts").select("id").in("id", [draftId, pubId]);
    expect(bSees.data?.map((r) => r.id)).toEqual([pubId]);

    // Administrators can moderate published posts, but must never see another writer's drafts (FB-0412-05).
    const modSees = await mod.client
      .from("community_posts")
      .select("id")
      .in("id", [draftId, pubId]);
    expect(modSees.data?.map((r) => r.id)).toEqual([pubId]);

    const anonSees = await anonClient()
      .from("community_posts")
      .select("id")
      .in("id", [draftId, pubId]);
    expect(anonSees.data?.map((r) => r.id)).toEqual([pubId]);
  });

  it("restricts private group and group posts to members only", async () => {
    const gId = randomUUID();
    const grp = await a.client.from("writing_groups").insert({
      id: gId,
      name: "Lingkar Privat",
      visibility: "privat",
      code: `PRV-${randomUUID().slice(0, 6)}`,
    });
    expect(grp.error).toBeNull();

    const mem = await a.client.from("group_members").insert({
      group_id: gId,
      user_id: a.id,
      membership_id: `m-${a.id}`,
      is_admin: true,
    });
    expect(mem.error).toBeNull();

    groupPostId = randomUUID();
    const gp = await a.client.from("community_posts").insert({
      id: groupPostId,
      status: "published",
      title: "Post Grup",
      kind: "prolog",
      genre: "Cerpen",
      visibility: "grup",
      group_id: gId,
      blocks: [{ type: "paragraph", text: "khusus anggota" }],
      published_at: new Date().toISOString(),
    });
    expect(gp.error).toBeNull();

    // Since 0015 a "privat" group is Private – Discoverable: non-member B sees that it exists
    // (to ask to join), but never its posts. An unlisted group stays out of sight entirely.
    expect((await b.client.from("writing_groups").select("id").eq("id", gId)).data).toEqual([
      { id: gId },
    ]);
    expect(
      (await b.client.from("community_posts").select("id").eq("id", groupPostId)).data,
    ).toEqual([]);

    // Non-member B cannot post into A's group.
    const spoof = await b.client.from("community_posts").insert({
      status: "published",
      title: "Penyusup",
      kind: "prolog",
      genre: "Cerpen",
      visibility: "grup",
      group_id: gId,
      blocks: [],
    });
    expect(spoof.error).not.toBeNull();

    // Non-member B cannot force-join a private group without an invite or approved request.
    const intrude = await b.client.from("group_members").insert({
      group_id: gId,
      user_id: b.id,
      membership_id: `m-${b.id}`,
      is_admin: true,
    });
    expect(intrude.error).not.toBeNull();
  });

  it("keeps marks private per user while exposing aggregate post counts", async () => {
    const ins = await b.client
      .from("community_marks")
      .insert([{ key: `ap:${publicPostId}` }, { key: `sv:${publicPostId}` }]);
    expect(ins.error).toBeNull();

    // Idempotent appreciate/save mark upsert must not fail on conflict (no UPDATE policy exists).
    const dup = await b.client
      .from("community_marks")
      .upsert(
        { user_id: b.id, key: `ap:${publicPostId}` },
        { onConflict: "user_id,key", ignoreDuplicates: true },
      );
    expect(dup.error).toBeNull();

    // A cannot read B's individual mark rows.
    const aMarks = await a.client
      .from("community_marks")
      .select("user_id, key")
      .eq("user_id", b.id);
    expect(aMarks.data).toEqual([]);

    const counts = await anonClient().rpc("community_post_counts", {
      p_post_ids: [publicPostId],
    });
    expect(counts.error).toBeNull();
    expect(counts.data?.[0]).toMatchObject({
      post_id: publicPostId,
      appreciations: 1,
      saves: 1,
    });
  });

  it("hides reporter identities from authors and lets admins moderate and curate", async () => {
    const rep = await b.client.from("community_reports").insert({
      kind: "post",
      target_id: publicPostId,
      reason: "spam",
    });
    expect(rep.error).toBeNull();

    // Post author A cannot see B's report.
    const aReads = await a.client
      .from("community_reports")
      .select("id")
      .eq("target_id", publicPostId);
    expect(aReads.data).toEqual([]);

    // Non-admin B cannot create moderation decisions or editor picks.
    const bDecide = await b.client.from("moderation_decisions").insert({
      kind: "post",
      target_id: publicPostId,
      decision: "sembunyikan",
    });
    expect(bDecide.error).not.toBeNull();

    const bPick = await b.client.from("editor_picks").insert({ post_id: publicPostId });
    expect(bPick.error).not.toBeNull();

    // Admin can curate and moderate; hiding removes the post from non-author feeds.
    const pick = await mod.client.from("editor_picks").insert({
      post_id: publicPostId,
      title: "Karya Publik A",
    });
    expect(pick.error).toBeNull();

    const hide = await mod.client.from("moderation_decisions").insert({
      kind: "post",
      target_id: publicPostId,
      decision: "sembunyikan",
      reason: "uji moderasi",
    });
    expect(hide.error).toBeNull();

    const bAfter = await b.client.from("community_posts").select("id").eq("id", publicPostId);
    expect(bAfter.data).toEqual([]);
  });

  it("enforces owner-only writes on public community-images bucket", async () => {
    const path = `${a.id}/post-1.png`;
    const up = await a.client.storage
      .from("community-images")
      .upload(path, PNG, { contentType: "image/png", upsert: true });
    expect(up.error).toBeNull();

    const publicUrl = anonClient().storage.from("community-images").getPublicUrl(path)
      .data.publicUrl;
    expect((await fetch(publicUrl)).status).toBe(200);

    const intoOther = await b.client.storage
      .from("community-images")
      .upload(`${a.id}/hijack.png`, PNG, { contentType: "image/png" });
    expect(intoOther.error).not.toBeNull();
  });

  it("exposes aggregate follow counts via RPC and syncs private follow notifications", async () => {
    // B follows A via community_marks.
    const follow = await b.client
      .from("community_marks")
      .upsert(
        { user_id: b.id, key: `fo:${a.id}` },
        { onConflict: "user_id,key", ignoreDuplicates: true },
      );
    expect(follow.error).toBeNull();

    const counts = await anonClient().rpc("community_follow_counts", {
      p_user_ids: [a.id, b.id],
    });
    expect(counts.error).toBeNull();
    const byId = new Map(
      (counts.data as { user_id: string; followers: number; following: number }[]).map((r) => [
        r.user_id,
        r,
      ]),
    );
    expect(byId.get(a.id)).toMatchObject({ user_id: a.id, followers: 1, following: 0 });
    expect(byId.get(b.id)).toMatchObject({ user_id: b.id, followers: 0, following: 1 });

    const aFollowers = await a.client.rpc("community_follow_list", {
      p_user_id: a.id,
      p_kind: "followers",
    });
    expect(aFollowers.error).toBeNull();
    expect((aFollowers.data as { id: string }[]).map((r) => r.id)).toEqual([b.id]);

    const bSnoopsList = await b.client.rpc("community_follow_list", {
      p_user_id: a.id,
      p_kind: "followers",
    });
    expect(bSnoopsList.error).toBeNull();
    expect(bSnoopsList.data).toEqual([]);

    const bFollowing = await b.client.rpc("community_follow_list", {
      p_user_id: b.id,
      p_kind: "following",
    });
    expect(bFollowing.error).toBeNull();
    expect((bFollowing.data as { id: string }[]).map((r) => r.id)).toEqual([a.id]);

    // A receives a follow notification; B cannot read A's notifications.
    const aNotifs = await a.client
      .from("user_notifications")
      .select("recipient_id, actor_id, kind")
      .eq("actor_id", b.id)
      .eq("kind", "follow");
    expect(aNotifs.error).toBeNull();
    expect(aNotifs.data).toEqual([{ recipient_id: a.id, actor_id: b.id, kind: "follow" }]);

    const bSnoops = await b.client.from("user_notifications").select("id").eq("recipient_id", a.id);
    expect(bSnoops.error).toBeNull();
    expect(bSnoops.data).toEqual([]);

    // Unfollowing removes the follow notification.
    const unfollow = await b.client
      .from("community_marks")
      .delete()
      .eq("user_id", b.id)
      .eq("key", `fo:${a.id}`);
    expect(unfollow.error).toBeNull();

    const aAfter = await a.client
      .from("user_notifications")
      .select("id")
      .eq("actor_id", b.id)
      .eq("kind", "follow");
    expect(aAfter.error).toBeNull();
    expect(aAfter.data).toEqual([]);
  });

  it("requires approval to follow a private profile and unlocks profile access once accepted", async () => {
    const priv = await a.client
      .from("profiles")
      .update({ is_private: true, bio: "Bio rahasia A" })
      .eq("id", a.id);
    expect(priv.error).toBeNull();

    // Non-follower B cannot read A's bio or follower list, nor bypass via direct mark insert.
    const bioBefore = await b.client
      .from("public_profiles")
      .select("is_private, bio")
      .eq("id", a.id)
      .single();
    expect(bioBefore.data).toEqual({ is_private: true, bio: null });

    const listBefore = await b.client.rpc("community_follow_list", {
      p_user_id: a.id,
      p_kind: "followers",
    });
    expect(listBefore.data).toEqual([]);

    const bypass = await b.client
      .from("community_marks")
      .insert({ user_id: b.id, key: `fo:${a.id}` });
    expect(bypass.error).not.toBeNull();

    // B sends follow request -> A gets follow_request notification -> A declines first.
    const req1 = await b.client
      .from("follow_requests")
      .insert({ requester_id: b.id, target_id: a.id });
    expect(req1.error).toBeNull();

    const aReqNotif = await a.client
      .from("user_notifications")
      .select("actor_id, kind")
      .eq("actor_id", b.id)
      .eq("kind", "follow_request");
    expect(aReqNotif.data).toEqual([{ actor_id: b.id, kind: "follow_request" }]);

    const declined = await a.client.rpc("respond_follow_request", {
      p_requester_id: b.id,
      p_accept: false,
    });
    expect(declined.error).toBeNull();
    expect(declined.data).toBe(true);

    // B sends again -> A accepts -> B receives follow_accepted and unlocks A's bio & follower list.
    const req2 = await b.client
      .from("follow_requests")
      .insert({ requester_id: b.id, target_id: a.id });
    expect(req2.error).toBeNull();

    const accepted = await a.client.rpc("respond_follow_request", {
      p_requester_id: b.id,
      p_accept: true,
    });
    expect(accepted.error).toBeNull();
    expect(accepted.data).toBe(true);

    const bAcceptedNotif = await b.client
      .from("user_notifications")
      .select("actor_id, kind")
      .eq("actor_id", a.id)
      .eq("kind", "follow_accepted");
    expect(bAcceptedNotif.data).toEqual([{ actor_id: a.id, kind: "follow_accepted" }]);

    const bioAfter = await b.client
      .from("public_profiles")
      .select("is_private, bio")
      .eq("id", a.id)
      .single();
    expect(bioAfter.data).toEqual({ is_private: true, bio: "Bio rahasia A" });

    const listAfter = await b.client.rpc("community_follow_list", {
      p_user_id: a.id,
      p_kind: "followers",
    });
    expect(listAfter.data).toEqual([]);

    const ownListAfter = await a.client.rpc("community_follow_list", {
      p_user_id: a.id,
      p_kind: "followers",
    });
    expect((ownListAfter.data as { id: string }[]).map((r) => r.id)).toEqual([b.id]);

    // Clean up follow & restore public state.
    await b.client.from("community_marks").delete().eq("user_id", b.id).eq("key", `fo:${a.id}`);
    await a.client.from("profiles").update({ is_private: false, bio: "" }).eq("id", a.id);
  });

  it("syncs like, unlike, comment, and reply notifications privately per user", async () => {
    // Create a fresh visible public post (publicPostId was hidden by mod in an earlier test).
    const postId = randomUUID();
    const postIns = await a.client.from("community_posts").insert({
      id: postId,
      author_id: a.id,
      status: "published",
      title: "Tulisan Notifikasi",
      kind: "prolog",
      blocks: [{ type: "paragraph", text: "Isi tulisan uji" }],
      visibility: "publik",
      published_at: new Date().toISOString(),
    });
    expect(postIns.error).toBeNull();

    // B likes A's public post -> A gets a 'like' notification; unlike removes it.
    const like = await b.client
      .from("community_marks")
      .upsert(
        { user_id: b.id, key: `ap:${postId}` },
        { onConflict: "user_id,key", ignoreDuplicates: true },
      );
    expect(like.error).toBeNull();

    const aLikes = await a.client
      .from("user_notifications")
      .select("actor_id, kind, post_id")
      .eq("actor_id", b.id)
      .eq("post_id", postId)
      .eq("kind", "like");
    expect(aLikes.data).toEqual([{ actor_id: b.id, kind: "like", post_id: postId }]);

    await b.client.from("community_marks").delete().eq("user_id", b.id).eq("key", `ap:${postId}`);

    const aLikesAfter = await a.client
      .from("user_notifications")
      .select("id")
      .eq("actor_id", b.id)
      .eq("post_id", postId)
      .eq("kind", "like");
    expect(aLikesAfter.data).toEqual([]);

    // B comments on A's post -> A receives 'comment'; A replies -> B receives 'reply'.
    const cId = randomUUID();
    const rId = randomUUID();
    const cIns = await b.client.from("community_comments").insert({
      id: cId,
      post_id: postId,
      author_id: b.id,
      text: "Bagus sekali!",
    });
    expect(cIns.error).toBeNull();

    const aComments = await a.client
      .from("user_notifications")
      .select("actor_id, kind, post_id, comment_id")
      .eq("comment_id", cId);
    expect(aComments.data).toEqual([
      { actor_id: b.id, kind: "comment", post_id: postId, comment_id: cId },
    ]);

    const rIns = await a.client.from("community_comments").insert({
      id: rId,
      post_id: postId,
      parent_id: cId,
      author_id: a.id,
      text: "Terima kasih!",
    });
    expect(rIns.error).toBeNull();

    const bReplies = await b.client
      .from("user_notifications")
      .select("actor_id, kind, post_id, comment_id")
      .eq("comment_id", rId);
    expect(bReplies.data).toEqual([
      { actor_id: a.id, kind: "reply", post_id: postId, comment_id: rId },
    ]);

    // Clean up comments & post.
    await a.client.from("community_comments").delete().eq("id", rId);
    await b.client.from("community_comments").delete().eq("id", cId);
    await a.client.from("community_posts").delete().eq("id", postId);
  });

  it("restricts challenge circles to RM Admins while allowing custom challenge dates (0026)", async () => {
    const userGroupId = randomUUID();
    const adminGroupId = randomUUID();

    // Non-admin cannot create a challenge circle.
    const deniedInsert = await a.client.from("writing_groups").insert({
      id: userGroupId,
      name: "Tantangan Ilegal",
      description: "",
      visibility: "publik",
      code: `NO${userGroupId.slice(0, 6).toUpperCase()}`,
      kind: "challenge",
      starts_on: "2026-12-01",
      ends_on: "2026-12-30",
      created_by: a.id,
    });
    expect(deniedInsert.error?.code).toBe("42501");

    // Non-admin can create a permanent circle, but cannot promote it to a challenge.
    const permInsert = await a.client.from("writing_groups").insert({
      id: userGroupId,
      name: "Lingkar Biasa",
      description: "",
      visibility: "publik",
      code: `OK${userGroupId.slice(0, 6).toUpperCase()}`,
      kind: "permanent",
      created_by: a.id,
    });
    expect(permInsert.error).toBeNull();

    const deniedUpdate = await a.client
      .from("writing_groups")
      .update({ kind: "challenge", starts_on: "2026-12-01", ends_on: "2026-12-30" })
      .eq("id", userGroupId);
    expect(deniedUpdate.error?.code).toBe("42501");

    // RM Admin can create a 30-day challenge circle.
    const adminInsert = await mod.client.from("writing_groups").insert({
      id: adminGroupId,
      name: "Tantangan Admin 30 Hari",
      description: "",
      visibility: "publik",
      code: `AD${adminGroupId.slice(0, 6).toUpperCase()}`,
      kind: "challenge",
      starts_on: "2026-12-01",
      ends_on: "2026-12-30",
      created_by: mod.id,
    });
    expect(adminInsert.error).toBeNull();

    await a.client.from("writing_groups").delete().eq("id", userGroupId);
    await mod.client.from("writing_groups").delete().eq("id", adminGroupId);
  });
});
