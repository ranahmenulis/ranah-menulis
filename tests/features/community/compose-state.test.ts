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
const words = (n: number) => para(Array.from({ length: n }, () => "kata").join(" "));

const complete = run([
  { type: "title", value: "Lampu Tempel" },
  { type: "direct", blocks: [para("Listrik baru masuk ke kampung kami.")] },
]);

describe("publishing rules", () => {
  it("needs only a title and some text: no genre, no kind, no audience", () => {
    expect(missingFor(initialCompose)).toEqual(["title", "text"]);
    expect(canPublish(initialCompose)).toBe(false);
    expect(canPublish(complete)).toBe(true);
    expect(missingHint(initialCompose)).toBe("Untuk menerbitkan, lengkapi judul dan teks.");
  });

  it("blocks publishing above 500 words but allows a draft, and cuts nothing", () => {
    const long = run([{ type: "direct", blocks: [words(501)] }], complete);
    expect(canPublish(long)).toBe(false);
    expect(canSaveDraft(long)).toBe(true);
    expect(publicBlocks(long)[0].text.split(" ")).toHaveLength(501);
    expect(canPublish(run([{ type: "direct", blocks: [words(500)] }], complete))).toBe(true);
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
