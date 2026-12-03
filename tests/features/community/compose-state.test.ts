import { describe, expect, it } from "vitest";
import {
  canPublish,
  canSaveDraft,
  composeReducer,
  initialCompose,
  missingFor,
  missingHint,
  publicBlocks,
  toStored,
  type ComposeAction,
  type ComposeState,
} from "@/features/community/compose-state";
import type { PostBlock } from "@/features/community/types";

const run = (actions: ComposeAction[], from: ComposeState = initialCompose) =>
  actions.reduce(composeReducer, from);

const para = (text: string): PostBlock => ({ type: "paragraph", text });
const chars = (n: number) => para("a".repeat(n));

const complete = run([
  { type: "title", value: "Lampu Tempel" },
  { type: "direct", blocks: [para("Listrik baru masuk ke kampung kami.")] },
]);

describe("publishing rules", () => {
  it("needs only text: no title, no genre, no kind, no audience (FB-0112-02)", () => {
    expect(missingFor(initialCompose)).toEqual(["text"]);
    expect(canPublish(initialCompose)).toBe(false);
    expect(canPublish(run([{ type: "direct", blocks: [para("Teks tanpa judul.")] }]))).toBe(true);
    expect(canPublish(complete)).toBe(true);
    expect(missingHint(initialCompose)).toBe("Untuk menerbitkan, lengkapi teks.");
  });

  it("allows publishing up to 1500 characters and blocks publishing above 1500 characters while allowing drafts", () => {
    const exact = run([{ type: "direct", blocks: [chars(1500)] }], complete);
    expect(canPublish(exact)).toBe(true);

    const over = run([{ type: "direct", blocks: [chars(1501)] }], complete);
    expect(canPublish(over)).toBe(false);
    expect(canSaveDraft(over)).toBe(true);
    expect(publicBlocks(over)[0].text).toHaveLength(1501);
  });

  it("lets a draft be saved with only a title or only some text", () => {
    expect(canSaveDraft(initialCompose)).toBe(false);
    expect(canSaveDraft(run([{ type: "title", value: "Judul" }]))).toBe(true);
    expect(canSaveDraft(run([{ type: "direct", blocks: [para("isi")] }]))).toBe(true);
  });
});

describe("what is stored", () => {
  it("is always public, with no genre and no source, and keeps the text as written", () => {
    const stored = toStored(complete, "x", "published", 1000);
    expect(stored).toMatchObject({
      id: "x",
      status: "published",
      title: "Lampu Tempel",
      blocks: [para("Listrik baru masuk ke kampung kami.")],
      genre: null,
      visibility: "publik",
      sourceTitle: null,
      sourceDocId: null,
      publishedAt: 1000,
    });
    expect(stored).not.toHaveProperty("groupId");
    expect(toStored(complete, "x", "draft", 1000).publishedAt).toBeUndefined();
  });
});

describe("loading a draft", () => {
  it("reopens as plain text and drops what the old form had (kind, genre, audience, source)", () => {
    const state = run([
      {
        type: "load",
        post: {
          id: "d",
          status: "draft",
          title: "T",
          kind: "cuplikan",
          genre: "Cerpen",
          blocks: [para("isi")],
          sourceTitle: "Sumber",
          sourceDocId: "doc-1",
          visibility: "grup",
          groupId: "penulis-pesisir",
          updatedAt: 1,
        },
      },
    ]);
    expect(state).toEqual({
      title: "T",
      directBlocks: [para("isi")],
      image: null,
      draftId: "d",
    });
    expect(toStored(state, "d", "published", 5)).toMatchObject({
      genre: null,
      visibility: "publik",
      sourceTitle: null,
    });
  });
});

describe("post image", () => {
  const photo = { src: "data:image/webp;base64,AAAA", width: 1200, height: 800, alt: "" };
  const withPhoto = run([{ type: "image", image: photo }], complete);

  it("needs its alt text before the post can be published", () => {
    expect(missingFor(withPhoto)).toEqual(["imageAlt"]);
    expect(canPublish(withPhoto)).toBe(false);
    expect(missingHint(withPhoto)).toBe("Untuk menerbitkan, lengkapi teks alternatif gambar.");
  });

  it("does not take an alt text made of spaces", () => {
    const blank = run([{ type: "image", image: { ...photo, alt: "   " } }], complete);
    expect(canPublish(blank)).toBe(false);
  });

  it("can be published once the alt text is written, and removing the image lifts the rule", () => {
    const described = run(
      [{ type: "image", image: { ...photo, alt: " Mesin tik tua " } }],
      complete,
    );
    expect(canPublish(described)).toBe(true);
    expect(canPublish(run([{ type: "image", image: null }], withPhoto))).toBe(true);
  });

  it("is stored with a trimmed alt text and comes back when a draft is reopened", () => {
    const described = run(
      [{ type: "image", image: { ...photo, alt: " Mesin tik tua " } }],
      complete,
    );
    const stored = toStored(described, "p1", "draft", 1000);
    expect(stored.image?.alt).toBe("Mesin tik tua");
    expect(composeReducer(initialCompose, { type: "load", post: stored }).image).toEqual(
      stored.image,
    );
  });

  it("leaves a post without an image as before", () => {
    expect(toStored(complete, "p2", "draft", 1000).image).toBeUndefined();
  });
});
