import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { DocumentStore } from "@/features/studio/storage/document-store";
import { createSupabaseStore } from "@/features/studio/storage/remote/supabase-store";
import { anonClient, cleanupTestUsers, createTestUser, type TestUser } from "./helpers";

// Migration 0016 against the real project: removing folders and books (FB-0112-08, FB-0112-11).

const input = (id: string, folderId: string | null) => ({
  id,
  title: "Bab",
  content: {
    type: "doc",
    content: [{ type: "paragraph", content: [{ type: "text", text: "isi" }] }],
  },
  wordCount: 1,
  folderId,
});

describe("RLS: removing Studio folders and books", () => {
  let a: TestUser;
  let b: TestUser;
  let store: DocumentStore;
  let other: DocumentStore;

  beforeAll(async () => {
    a = await createTestUser("fa");
    b = await createTestUser("fb");
    store = createSupabaseStore(a.client, () => "Asia/Jakarta");
    other = createSupabaseStore(b.client, () => "Asia/Jakarta");
  });
  afterAll(cleanupTestUsers);

  it("moves a book to Sampah with its chapters and restores exactly those", async () => {
    const book = await store.createFolder("Buku", { kind: "book" });
    const [c1, c2, early] = [randomUUID(), randomUUID(), randomUUID()];
    for (const id of [c1, c2, early]) await store.save(input(id, book.id), 0);
    await store.setArchived(c2, true);
    await store.updateMeta(early, { deletedAt: Date.now() - 60_000 });

    const trashed = await store.trashFolder(book.id);
    expect(trashed?.deletedAt).toBeTypeOf("number");
    const [d1, d2, dEarly] = await Promise.all([c1, c2, early].map((id) => store.get(id)));
    expect(d1?.deletedAt).toBe(trashed?.deletedAt);
    expect(d2?.deletedAt).toBe(trashed?.deletedAt);
    expect(d2?.archivedAt).not.toBeNull();
    expect(dEarly?.deletedAt).not.toBe(trashed?.deletedAt);
    expect(await store.trashFolder(book.id)).toBeNull();

    expect((await store.restoreFolder(book.id))?.deletedAt).toBeUndefined();
    expect((await store.get(c1))?.deletedAt).toBeNull();
    expect((await store.get(c2))?.archivedAt).not.toBeNull();
    expect((await store.get(early))?.deletedAt).not.toBeNull();
  });

  it("deletes a book for good only from Sampah, with the chapters that went along", async () => {
    const book = await store.createFolder("Buku Hapus", { kind: "book" });
    const [chapter, early] = [randomUUID(), randomUUID()];
    await store.save(input(chapter, book.id), 0);
    await store.save(input(early, book.id), 0);
    await store.updateMeta(early, { deletedAt: Date.now() - 60_000 });

    expect(await store.deleteFolder(book.id)).toBe(false);
    const direct = await a.client.from("studio_folders").delete().eq("id", book.id).select("id");
    expect(direct.data ?? []).toHaveLength(0);

    await store.trashFolder(book.id);
    expect(await store.deleteFolder(book.id)).toBe(true);
    expect((await store.listFolders()).some((f) => f.id === book.id)).toBe(false);
    expect(await store.get(chapter)).toBeNull();
    // A chapter that was in Sampah before stays there, now at the top level.
    expect((await store.get(early))?.folderId).toBeNull();
  });

  it("deletes a plain folder at once and moves its documents and books out", async () => {
    const folder = await store.createFolder("Folder");
    const doc = randomUUID();
    await store.save(input(doc, folder.id), 0);
    const inside = await store.createFolder("Buku di folder", {
      kind: "book",
      collectionId: folder.id,
    });

    expect(await store.deleteFolder(folder.id)).toBe(true);
    expect((await store.get(doc))?.folderId).toBeNull();
    expect(
      (await store.listFolders()).find((f) => f.id === inside.id)?.collectionId,
    ).toBeUndefined();
  });

  it("lets nobody else trash, restore or delete someone's folder", async () => {
    const book = await store.createFolder("Milik A", { kind: "book" });
    const plain = await store.createFolder("Folder A");
    expect(await other.trashFolder(book.id)).toBeNull();
    expect(await other.deleteFolder(plain.id)).toBe(false);
    await store.trashFolder(book.id);
    expect(await other.restoreFolder(book.id)).toBeNull();
    expect(await other.deleteFolder(book.id)).toBe(false);
    expect((await store.listFolders()).map((f) => f.id)).toEqual(
      expect.arrayContaining([book.id, plain.id]),
    );

    const visitor = anonClient();
    for (const fn of [
      "studio_trash_folder",
      "studio_restore_folder",
      "studio_delete_folder_permanently",
    ]) {
      const { error } = await visitor.rpc(fn, { p_id: book.id });
      expect(error).not.toBeNull();
    }
    expect(b.id).not.toBe(a.id);
  });

  it("refuses to put a plain folder in Sampah", async () => {
    const plain = await store.createFolder("Biasa");
    expect(await store.trashFolder(plain.id)).toBeNull();
    const direct = await a.client
      .from("studio_folders")
      .update({ deleted_at: new Date().toISOString() })
      .eq("id", plain.id);
    expect(direct.error).not.toBeNull();
  });
});
