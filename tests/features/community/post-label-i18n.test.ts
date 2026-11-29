import { describe, expect, it } from "vitest";
import { community as en } from "@/features/community/copy/shared-en";
import { postLabel } from "@/features/community/post-model";
import { toPost } from "@/features/community/storage/post-store";

describe("postLabel", () => {
  it("calls every post a plain post, in both languages: kind and genre are no longer shown", () => {
    expect(postLabel()).toBe("Tulisan");
    expect(postLabel(en.labels)).toBe("Post");
  });
});

describe("a post without a genre (the simple compose form)", () => {
  it("is still a published post on the screens, so it shows up in Community", () => {
    const post = toPost({
      id: "p",
      status: "published",
      title: "Lampu Tempel",
      kind: "prolog",
      genre: null,
      blocks: [{ type: "paragraph", text: "Isi." }],
      sourceTitle: null,
      sourceDocId: null,
      visibility: "publik",
      updatedAt: 1,
      publishedAt: 1,
    });
    expect(post).toMatchObject({ id: "p", genre: null, visibility: "publik" });
  });
});
