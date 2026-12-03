import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { admin, cleanupTestUsers, createTestUser, type TestUser } from "./helpers";

// Migration 0025: the attacks found in the December 2026 audit (RM-01, RM-02, RM-03, RM-06)
// must fail, and the legitimate flows of the app must keep working.

const DAY = 86_400_000;
type Entry = { status: string; at: number; by: string; reason?: string; dueAt?: number };
type Version = { version: number; content: object; wordCount: number; hash: string };

const version = (n: number): Version => ({
  version: n,
  content: { type: "doc", content: [] },
  wordCount: 10 * n,
  hash: `hash-${n}`,
});

async function readSubmission(id: string) {
  const { data, error } = await admin
    .from("project_submissions")
    .select("status,status_log,versions,doc_id,doc_title")
    .eq("id", id)
    .single();
  if (error) throw new Error(error.message);
  return data as {
    status: string;
    status_log: Entry[];
    versions: Version[];
    doc_id: string;
    doc_title: string;
  };
}

describe("RLS: audit fixes (0025)", () => {
  let owner: TestUser;
  let member: TestUser;
  let writer: TestUser;
  let pending: TestUser;
  let stranger: TestUser;
  let organizer: TestUser;
  let editor: TestUser;

  const suffix = randomUUID().slice(0, 8);
  const openSlug = `rls-fix-open-${suffix}`;
  const closedSlug = `rls-fix-closed-${suffix}`;
  const classSlug = `rls-fix-kelas-${suffix}`;
  const slugs = [openSlug, closedSlug, classSlug];
  let publicGroup: string;
  let privateGroup: string;

  beforeAll(async () => {
    [owner, member, writer, pending, stranger, organizer, editor] = await Promise.all([
      createTestUser("fix-owner"),
      createTestUser("fix-member"),
      createTestUser("fix-writer"),
      createTestUser("fix-pending"),
      createTestUser("fix-stranger"),
      createTestUser("fix-org"),
      createTestUser("fix-ed"),
    ]);
    await admin.from("staff_roles").insert([
      { user_id: organizer.id, role: "organizer" },
      { user_id: editor.id, role: "editor" },
    ]);

    const project = (slug: string, category: string, extra: Record<string, unknown>) => ({
      slug,
      category,
      publication: "terbit",
      title: `Uji ${slug}`,
      owner_id: organizer.id,
      block:
        category === "kelas"
          ? { kind: "kelas", teacher: { name: "Mentor", bio: "" }, modules: [] }
          : { kind: "antologi", theme: "Uji", stages: [] },
      ...extra,
    });
    const rules = { minWords: 0, maxWords: 100000, maxWorks: 2 };
    const made = await admin.from("projects").insert([
      project(openSlug, "antologi", {
        submission_rules: rules,
        closes_at: new Date(Date.now() + 7 * DAY).toISOString(),
      }),
      project(closedSlug, "antologi", {
        submission_rules: rules,
        closes_at: new Date(Date.now() - DAY).toISOString(),
      }),
      project(classSlug, "kelas", {}),
    ]);
    expect(made.error).toBeNull();
    await admin.from("staff_assignments").insert({
      project_slug: openSlug,
      role: "editor",
      staff_id: editor.id,
    });
    const registration = (slug: string, user: TestUser, status = "terdaftar") => ({
      slug,
      user_id: user.id,
      status,
      terms_version: "v1",
    });
    const regs = await admin
      .from("project_registrations")
      .insert([
        registration(openSlug, writer),
        registration(closedSlug, writer),
        registration(classSlug, writer),
        registration(openSlug, pending, "menunggu-pembayaran"),
      ]);
    expect(regs.error).toBeNull();

    const group = async (visibility: string) => {
      const { data, error } = await owner.client
        .from("writing_groups")
        .insert({ name: `Fix ${visibility}`, visibility, code: randomUUID().slice(0, 12) })
        .select("id")
        .single();
      if (error) throw new Error(error.message);
      await owner.client.from("group_members").insert({
        group_id: data.id,
        user_id: owner.id,
        membership_id: randomUUID(),
        is_admin: true,
      });
      return data.id as string;
    };
    publicGroup = await group("publik");
    privateGroup = await group("privat");
    const joined = await member.client
      .from("group_members")
      .insert({ group_id: publicGroup, user_id: member.id, membership_id: randomUUID() });
    expect(joined.error).toBeNull();
  });

  afterAll(async () => {
    await admin.from("project_submissions").delete().in("slug", slugs);
    await admin.from("staff_assignments").delete().in("project_slug", slugs);
    await admin.from("projects").delete().in("slug", slugs);
    await cleanupTestUsers();
  });

  describe("RM-01: circle membership", () => {
    it("does not let a member move their membership into a private circle", async () => {
      const moved = await member.client
        .from("group_members")
        .update({ group_id: privateGroup })
        .eq("group_id", publicGroup)
        .eq("user_id", member.id);
      expect(moved.error?.code).toBe("42501");

      const inPrivate = await admin
        .from("group_members")
        .select("user_id")
        .eq("group_id", privateGroup)
        .eq("user_id", member.id);
      expect(inPrivate.data).toEqual([]);
    });

    it("keeps the legitimate membership changes working", async () => {
      const own = await member.client
        .from("group_members")
        .update({
          board: true,
          linked_work_kind: "document",
          linked_work_id: randomUUID(),
          linked_work_title: "Naskah uji",
        })
        .eq("group_id", publicGroup)
        .eq("user_id", member.id);
      expect(own.error).toBeNull();

      const promoted = await owner.client
        .from("group_members")
        .update({ is_admin: true })
        .eq("group_id", publicGroup)
        .eq("user_id", member.id)
        .select("is_admin");
      expect(promoted.error).toBeNull();
      expect(promoted.data?.[0]?.is_admin).toBe(true);

      const left = await member.client
        .from("group_members")
        .delete()
        .eq("group_id", publicGroup)
        .eq("user_id", member.id);
      expect(left.error).toBeNull();
    });
  });

  describe("RM-06: event entries and class hand-ins keep their identity", () => {
    it("does not let a participant move an event entry to another event", async () => {
      const event = (title: string) => ({
        title,
        owner_id: organizer.id,
        starts_at: new Date(Date.now() - DAY).toISOString(),
        ends_at: new Date(Date.now() + DAY).toISOString(),
        zone: "WIB",
        target: 1000,
      });
      const { data: events, error } = await admin
        .from("writing_events")
        .insert([event("Fix A"), event("Fix B")])
        .select("id");
      expect(error).toBeNull();
      const [first, second] = (events ?? []).map((e) => e.id as string);

      const entered = await member.client
        .from("event_participants")
        .insert({ event_id: first, user_id: member.id });
      expect(entered.error).toBeNull();
      const moved = await member.client
        .from("event_participants")
        .update({ event_id: second })
        .eq("event_id", first)
        .eq("user_id", member.id);
      expect(moved.error?.code).toBe("42501");
    });

    it("does not let a participant move a class hand-in to another class", async () => {
      const id = randomUUID();
      const handedIn = await writer.client.from("class_assignments").insert({
        id,
        slug: classSlug,
        assignment_id: "tugas-1",
        source: "teks",
        status: "dikumpulkan",
      });
      expect(handedIn.error).toBeNull();
      const moved = await writer.client
        .from("class_assignments")
        .update({ slug: openSlug })
        .eq("id", id);
      expect(moved.error?.code).toBe("42501");
    });
  });

  describe("RM-03: comments", () => {
    it("lets only the comment's author change it, on its own post", async () => {
      const post = async () => {
        const { data, error } = await owner.client
          .from("community_posts")
          .insert({
            status: "published",
            kind: "prolog",
            visibility: "publik",
            title: "",
            blocks: [],
          })
          .select("id")
          .single();
        if (error) throw new Error(error.message);
        return data.id as string;
      };
      const postId = await post();
      const otherPostId = await post();
      const commentId = randomUUID();
      const written = await member.client
        .from("community_comments")
        .insert({ id: commentId, post_id: postId, text: "Komentar asli" });
      expect(written.error).toBeNull();

      const byPostAuthor = await owner.client
        .from("community_comments")
        .update({ text: "Diubah penulis postingan" })
        .eq("id", commentId)
        .select("id");
      expect(byPostAuthor.data ?? []).toEqual([]);

      const edited = await member.client
        .from("community_comments")
        .upsert(
          { id: commentId, post_id: postId, author_id: member.id, text: "Saya perbaiki" },
          { onConflict: "id" },
        );
      expect(edited.error).toBeNull();

      const moved = await member.client
        .from("community_comments")
        .update({ post_id: otherPostId })
        .eq("id", commentId);
      expect(moved.error?.code).toBe("42501");

      const row = await admin.from("community_comments").select("text,post_id").eq("id", commentId);
      expect(row.data).toEqual([{ text: "Saya perbaiki", post_id: postId }]);
    });
  });

  describe("RM-02: submissions", () => {
    const sent = (user: TestUser, slug: string, docId: string, log?: Entry[]) =>
      user.client
        .from("project_submissions")
        .insert({
          id: randomUUID(),
          slug,
          title: "Karya uji",
          genre: "Cerpen",
          doc_id: docId,
          status: "terkirim",
          status_log: log ?? [{ status: "terkirim", at: Date.now(), by: "sistem" }],
          versions: [version(1)],
        })
        .select("id")
        .single();

    /** One step: the next status with one entry appended, as the app's store sends it. */
    async function step(user: TestUser, id: string, entry: Omit<Entry, "at">, extra = {}) {
      const row = await readSubmission(id);
      return user.client
        .from("project_submissions")
        .update({
          status: entry.status,
          status_log: [...row.status_log, { ...entry, at: Date.now() }],
          ...extra,
        })
        .eq("id", id)
        .select("id");
    }

    async function revise(id: string) {
      const row = await readSubmission(id);
      return step(
        writer,
        id,
        { status: "revisi-terkirim", by: "peserta" },
        { versions: [...row.versions, version(row.versions.length + 1)], doc_id: randomUUID() },
      );
    }

    it("refuses works from anyone who is not a registered participant", async () => {
      expect((await sent(stranger, openSlug, randomUUID())).error?.code).toBe("42501");
      expect((await sent(pending, openSlug, randomUUID())).error?.code).toBe("42501");
    });

    it("refuses works to a class, after the deadline, or with a forged log", async () => {
      expect((await sent(writer, classSlug, randomUUID())).error?.code).toBe("42501");
      expect((await sent(writer, closedSlug, randomUUID())).error?.code).toBe("42501");
      const forged = await sent(writer, openSlug, randomUUID(), [
        { status: "diterima", at: Date.now(), by: "editor" },
      ]);
      expect(forged.error?.code).toBe("22023");
    });

    it("accepts a document once and stops at the project's limit", async () => {
      const docId = randomUUID();
      const first = await sent(writer, openSlug, docId);
      expect(first.error).toBeNull();
      expect((await sent(writer, openSlug, docId)).error?.code).toBe("23505");
      const second = await sent(writer, openSlug, randomUUID());
      expect(second.error).toBeNull();
      expect((await sent(writer, openSlug, randomUUID())).error?.code).toBe("23514");

      // Withdrawing frees the slot again (canAdd ignores withdrawn works).
      const withdrawn = await step(writer, second.data!.id, { status: "ditarik", by: "peserta" });
      expect(withdrawn.error).toBeNull();
      const again = await sent(writer, openSlug, randomUUID());
      expect(again.error).toBeNull();
      await step(writer, again.data!.id, { status: "ditarik", by: "peserta" });
      await step(writer, first.data!.id, { status: "ditarik", by: "peserta" });
    });

    it("keeps the history and identity of a work out of the author's reach", async () => {
      const { data } = await sent(writer, openSlug, randomUUID());
      const id = data!.id;
      const row = await readSubmission(id);

      const rewritten = await writer.client
        .from("project_submissions")
        .update({ status_log: [{ ...row.status_log[0], by: "editor" }] })
        .eq("id", id);
      expect(rewritten.error?.code).toBe("42501");
      expect((await step(writer, id, { status: "ditarik", by: "editor" })).error?.code).toBe(
        "42501",
      );
      const moved = await writer.client
        .from("project_submissions")
        .update({ slug: closedSlug })
        .eq("id", id);
      expect(moved.error?.code).toBe("42501");
      expect((await revise(id)).error).not.toBeNull();

      // Clean slot for the next test.
      expect((await step(writer, id, { status: "ditarik", by: "peserta" })).error).toBeNull();
    });

    it("runs the review: two revision rounds, then no more, and the Editor decides", async () => {
      const { data } = await sent(writer, openSlug, randomUUID());
      const id = data!.id;
      const askRevision = async (dueInMs: number) => {
        expect((await step(editor, id, { status: "peninjauan", by: "editor" })).error).toBeNull();
        const asked = await step(editor, id, {
          status: "perlu-revisi",
          by: "editor",
          reason: "Perbaiki bagian akhir.",
          dueAt: Date.now() + dueInMs,
        });
        expect(asked.error).toBeNull();
      };

      await askRevision(7 * DAY);
      expect((await revise(id)).error).toBeNull();
      expect((await revise(id)).error?.code).toBe("42501");
      await askRevision(7 * DAY);
      expect((await revise(id)).error).toBeNull();
      await askRevision(7 * DAY);
      expect((await revise(id)).error?.code).toBe("23514");

      const accepted = await step(editor, id, { status: "diterima", by: "editor" });
      expect(accepted.error).toBeNull();
      const row = await readSubmission(id);
      expect(row.status).toBe("diterima");
      expect(row.versions).toHaveLength(3);

      const selfApproved = await step(writer, id, { status: "diterima", by: "peserta" });
      expect(selfApproved.error).not.toBeNull();
    });

    it("refuses a revision sent after its deadline", async () => {
      // The previous works are accepted or withdrawn, so one slot is free.
      const { data, error } = await sent(writer, openSlug, randomUUID());
      expect(error).toBeNull();
      const id = data!.id;
      expect((await step(editor, id, { status: "peninjauan", by: "editor" })).error).toBeNull();
      const asked = await step(editor, id, {
        status: "perlu-revisi",
        by: "editor",
        dueAt: Date.now() - DAY,
      });
      expect(asked.error).toBeNull();
      expect((await revise(id)).error?.code).toBe("42501");
    });
  });
});
