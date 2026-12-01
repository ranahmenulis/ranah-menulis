import { describe, expect, it } from "vitest";
import type { StudioDocument, StudioFolder } from "@/features/studio/storage/document-store";
import {
  chaptersTrashedWith,
  planDeletePlainFolder,
  planPurgeFolder,
  planRestoreFolder,
  planTrashFolder,
} from "@/features/studio/storage/folder-trash";

const book: StudioFolder = { id: "b", name: "Buku", createdAt: 1, kind: "book" };
const plain: StudioFolder = { id: "f", name: "Folder", createdAt: 1 };
const doc = (id: string, over: Partial<StudioDocument> = {}): StudioDocument => ({
  id,
  title: id,
  content: { type: "doc" },
  wordCount: 10,
  version: 1,
  updatedAt: 1,
  folderId: "b",
  deletedAt: null,
  ...over,
});

describe("folder trash rules (FB-0112-08, FB-0112-11)", () => {
  it("moves a book and its chapters to Sampah with one timestamp, archived ones too", () => {
    const docs = [
      doc("c1"),
      doc("c2", { archivedAt: 5 }),
      doc("old", { deletedAt: 3 }),
      doc("other", { folderId: null }),
    ];
    const plan = planTrashFolder(book, docs, 100)!;
    expect(plan.folder.deletedAt).toBe(100);
    expect(plan.docs.map((d) => d.id)).toEqual(["c1", "c2"]);
    expect(plan.docs.every((d) => d.deletedAt === 100 && d.version === 2)).toBe(true);
    expect(plan.docs[1].archivedAt).toBe(5);
  });

  it("refuses a plain folder, a book already in Sampah, or a folder that is gone", () => {
    expect(planTrashFolder(plain, [], 1)).toBeNull();
    expect(planTrashFolder({ ...book, deletedAt: 9 }, [], 1)).toBeNull();
    expect(planTrashFolder(undefined, [], 1)).toBeNull();
  });

  it("restores only the chapters that went with the book", () => {
    const trashed = { ...book, deletedAt: 100 };
    const docs = [doc("c1", { deletedAt: 100 }), doc("old", { deletedAt: 3 })];
    const plan = planRestoreFolder(trashed, docs, 200)!;
    expect(plan.folder.deletedAt).toBeUndefined();
    expect(plan.docs.map((d) => [d.id, d.deletedAt])).toEqual([["c1", null]]);
    expect(planRestoreFolder(book, docs, 200)).toBeNull();
  });

  it("deletes a book for good only from Sampah, with the chapters trashed together", () => {
    const trashed = { ...book, deletedAt: 100 };
    const docs = [doc("c1", { deletedAt: 100 }), doc("old", { deletedAt: 3 }), doc("live")];
    expect(planPurgeFolder(trashed, docs)).toEqual(["c1"]);
    expect(chaptersTrashedWith(trashed, docs).map((d) => d.id)).toEqual(["c1"]);
    expect(planPurgeFolder(book, docs)).toBeNull();
  });

  it("deletes a plain folder by moving its documents and books to the top level", () => {
    const docs = [doc("a", { folderId: "f" }), doc("b", { folderId: "x" })];
    const inside: StudioFolder = { ...book, id: "b2", collectionId: "f" };
    const plan = planDeletePlainFolder(plain, docs, [plain, inside])!;
    expect(plan.docs).toEqual([{ ...docs[0], folderId: null }]);
    expect(plan.books).toEqual([{ ...inside, collectionId: null }]);
    expect(planDeletePlainFolder(book, docs, [])).toBeNull();
  });
});
