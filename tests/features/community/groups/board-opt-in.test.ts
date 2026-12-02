import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { ME_ID } from "@/features/kelola/identity";
import { setLinkedWork, syncOwnWords } from "@/features/community/groups/board-actions";
import {
  linkedDays,
  linkedDocIdsFor,
  mergeOwnWords,
  ownDays,
} from "@/features/community/groups/board-sync";
import { COASTAL_GROUP_ID, memberOf } from "@/features/community/groups/group-model";
import { writingGroups } from "@/features/community/groups/group-store";
import type { DailyLog } from "@/features/studio/daily-progress";
import type { DocumentSummary } from "@/features/studio/storage/document-store";

const log = (day: string, ...words: number[]): DailyLog => ({
  day,
  docs: Object.fromEntries(words.map((w, i) => [`d${i}`, { title: "t", words: w }])),
});
const circle = () => writingGroups.read().find((g) => g.id === COASTAL_GROUP_ID)!;
const me = () => memberOf(circle(), ME_ID)!;
const mine = () => (circle().words ?? []).filter((row) => row.authorId === ME_ID);

beforeEach(() => {
  sessionStorage.clear();
  writingGroups.reset();
});
afterEach(() => writingGroups.reset());

describe("ownDays", () => {
  it("sums the documents of a day, from the opt-in day, and skips empty days", () => {
    const days = ownDays(
      [log("2026-11-20", 300), log("2026-11-25", 100, 50), log("2026-11-26")],
      "2026-11-25",
    );
    expect(days).toEqual([{ day: "2026-11-25", words: 150 }]);
  });
});

describe("mergeOwnWords", () => {
  const other = { authorId: "x", membershipId: "m:x", day: "2026-11-25", words: 9 };
  it("replaces only this membership's rows", () => {
    const next = mergeOwnWords([other], "me", "m:me", [{ day: "2026-11-25", words: 5 }]);
    expect(next).toContainEqual(other);
    expect(next).toContainEqual({
      authorId: "me",
      membershipId: "m:me",
      day: "2026-11-25",
      words: 5,
    });
  });
  it("returns the same array when nothing changed", () => {
    const rows = [{ authorId: "me", membershipId: "m:me", day: "2026-11-25", words: 5 }];
    expect(mergeOwnWords(rows, "me", "m:me", [{ day: "2026-11-25", words: 5 }])).toBe(rows);
  });
});

describe("syncOwnWords", () => {
  it("counts nothing for a member who has not linked a work, who is still on the board", () => {
    expect(
      syncOwnWords(COASTAL_GROUP_ID, [log("2026-11-25", 120)], undefined, "2026-11-25").ok,
    ).toBe(false);
    expect(mine()).toEqual([]);
    expect(me()).toBeTruthy();
  });

  it("needs the day of the reader to know the active period", () => {
    setLinkedWork(COASTAL_GROUP_ID, { kind: "document", id: "d0", title: "Satu" }, "2026-11-25");
    expect(syncOwnWords(COASTAL_GROUP_ID, [log("2026-11-25", 100)]).code).toBe("unavailable");
  });

  it("writes the linked document's words across the active period and ignores unlinked notes (FB-3011-28)", () => {
    setLinkedWork(COASTAL_GROUP_ID, { kind: "document", id: "d0", title: "Satu" }, "2026-11-25");
    syncOwnWords(
      COASTAL_GROUP_ID,
      [log("2026-10-31", 500), log("2026-11-24", 900), log("2026-11-25", 120, 700)],
      undefined,
      "2026-11-25",
    );
    expect(mine()).toEqual([
      { authorId: ME_ID, membershipId: me().membershipId, day: "2026-11-24", words: 900 },
      { authorId: ME_ID, membershipId: me().membershipId, day: "2026-11-25", words: 120 },
    ]);
  });

  it("falls back to the linked document's active wordCount when no daily log exists in the current period (FB-3011-28)", () => {
    setLinkedWork(COASTAL_GROUP_ID, { kind: "document", id: "d0", title: "Satu" }, "2026-12-01");
    syncOwnWords(
      COASTAL_GROUP_ID,
      [log("2026-11-29", 137)],
      [summary("d0", null, { wordCount: 137 })],
      "2026-12-01",
    );
    expect(mine()).toEqual([
      { authorId: ME_ID, membershipId: me().membershipId, day: "2026-12-01", words: 137 },
    ]);
  });
});

const summary = (id: string, folderId: string | null = null, extra = {}): DocumentSummary => ({
  id,
  title: id,
  wordCount: 0,
  version: 1,
  updatedAt: 1,
  folderId,
  ...extra,
});

describe("linkedDocIdsFor", () => {
  const docs = [
    summary("a"),
    summary("b", "buku-1"),
    summary("c", "buku-1"),
    summary("d", "buku-1", { deletedAt: 5 }),
    summary("e", "buku-2"),
  ];

  it("is empty without a linked work", () => {
    expect(linkedDocIdsFor(undefined, docs).size).toBe(0);
  });

  it("is the document itself while it is active", () => {
    expect([...linkedDocIdsFor({ kind: "document", id: "a", title: "A" }, docs)]).toEqual(["a"]);
    expect(linkedDocIdsFor({ kind: "document", id: "d", title: "D" }, docs).size).toBe(0);
  });

  it("is every active chapter of a linked book", () => {
    expect(
      [...linkedDocIdsFor({ kind: "book", id: "buku-1", title: "Buku" }, docs)].sort(),
    ).toEqual(["b", "c"]);
  });
});

describe("linkedDays", () => {
  it("sums only linked documents and drops empty days", () => {
    const history = [log("2026-11-25", 10, 20, 30), log("2026-11-26", 0, 0, 5)];
    expect(linkedDays(history, new Set(["d0", "d2"]), "2026-11-25")).toEqual([
      { day: "2026-11-25", words: 40 },
      { day: "2026-11-26", words: 5 },
    ]);
    expect(linkedDays(history, new Set(), "2026-11-25")).toEqual([]);
  });
});

describe("setLinkedWork", () => {
  const doc = { kind: "document", id: "d0", title: "Satu" } as const;
  const book = { kind: "book", id: "buku-1", title: "Buku" } as const;

  it("links a work and can switch to another", () => {
    expect(setLinkedWork(COASTAL_GROUP_ID, doc, "2026-11-25").code).toBe("workLinked");
    expect(me()).toMatchObject({ linkedWork: doc });
    setLinkedWork(COASTAL_GROUP_ID, book, "2026-11-30");
    expect(me()).toMatchObject({ linkedWork: book });
  });

  it("removes counted words when the work is changed or unlinked", () => {
    setLinkedWork(COASTAL_GROUP_ID, doc, "2026-11-25");
    syncOwnWords(COASTAL_GROUP_ID, [log("2026-11-25", 120)], undefined, "2026-11-25");
    expect(mine()).toHaveLength(1);
    setLinkedWork(COASTAL_GROUP_ID, book, "2026-11-25");
    expect(mine()).toEqual([]);
    syncOwnWords(COASTAL_GROUP_ID, [log("2026-11-25", 50)], [summary("x", "buku-1")], "2026-11-25");
    expect(mine()).toEqual([]);
    setLinkedWork(COASTAL_GROUP_ID, doc, "2026-11-25");
    syncOwnWords(COASTAL_GROUP_ID, [log("2026-11-25", 120)], undefined, "2026-11-25");
    expect(mine()).toHaveLength(1);
    expect(setLinkedWork(COASTAL_GROUP_ID, null, "2026-11-25").code).toBe("workUnlinked");
    expect(mine()).toEqual([]);
    expect(me().linkedWork).toBeUndefined();
  });

  it("lets the same work be linked to two circles independently", () => {
    const first = writingGroups.read().find((g) => g.id === "ruang-cerpen")!;
    writingGroups.write(
      writingGroups.read().map((g) =>
        g.id === first.id
          ? {
              ...g,
              members: [...g.members, { authorId: ME_ID, membershipId: "m", admin: false }],
            }
          : g,
      ),
    );
    setLinkedWork(COASTAL_GROUP_ID, doc, "2026-11-25");
    setLinkedWork("ruang-cerpen", doc, "2026-11-25");
    const both = writingGroups
      .read()
      .map((g) => g.members.find((m) => m.authorId === ME_ID)?.linkedWork?.id);
    expect(both.filter((id) => id === "d0")).toHaveLength(2);
  });

  it("refuses a missing circle and a non-member", () => {
    expect(setLinkedWork("tidak-ada", doc, "2026-11-25").code).toBe("unavailable");
    expect(setLinkedWork("ruang-cerpen", doc, "2026-11-25").code).toBe("blocked");
  });
});
