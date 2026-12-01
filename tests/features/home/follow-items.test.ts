import { afterEach, describe, expect, it } from "vitest";
import { resetAccount, saveAccount } from "@/features/account/account-store";
import { resolveFixturePosts } from "@/features/community/post-model";
import { mark } from "@/features/community/storage/post-store";
import { FRESH_MS, followedAuthors } from "@/features/home/follow-items";

const now = Date.now();
const posts = resolveFixturePosts(now);

afterEach(() => resetAccount());

describe("followedAuthors", () => {
  it("lists the default follows for the untouched dummy reader, linked to existing profiles", () => {
    const items = followedAuthors(posts, {}, now);
    expect(items.map((i) => i.name).sort()).toEqual(
      ["Aina Sofea", "Dimas Pratama", "Hafiz Rahman", "Nur Aisyah"].sort(),
    );
    for (const item of items) expect(item.href).toMatch(/^\/penulis\/[a-z]+$/);
  });

  it("is empty for a new account that follows nobody", () => {
    saveAccount({ registered: true });
    expect(followedAuthors(posts, {}, now)).toEqual([]);
  });

  it("follows only what the account marked", () => {
    saveAccount({ registered: true });
    const items = followedAuthors(posts, { [mark.following("maya-anindita")]: true }, now);
    expect(items.map((i) => i.name)).toEqual(["Maya Anindita"]);
  });

  it("drops a default follow that was turned off, and never lists the reader", () => {
    const marks = {
      [mark.following("hafiz-rahman")]: false,
      [mark.following("rinjani-putri")]: true,
    };
    const names = followedAuthors(posts, marks, now).map((i) => i.name);
    expect(names).not.toContain("Hafiz Rahman");
    expect(names).not.toContain("Rinjani Putri");
  });

  it("marks only authors with a recent public post as new, and lists those first", () => {
    const ago = (ms: number) => ({
      visibility: "publik" as const,
      publishedAt: now - ms,
    });
    const custom = [
      { ...posts[0], authorId: "hafiz-rahman", ...ago(FRESH_MS + 1000) },
      { ...posts[0], authorId: "nur-aisyah", ...ago(1000) },
    ];
    const items = followedAuthors(custom, {}, now);
    expect(items[0]).toMatchObject({ name: "Nur Aisyah", fresh: true });
    expect(items.find((i) => i.name === "Hafiz Rahman")?.fresh).toBe(false);
    expect(items.find((i) => i.name === "Aina Sofea")?.fresh).toBe(false);
  });
});
