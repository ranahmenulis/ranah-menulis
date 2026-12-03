import { afterEach, describe, expect, it, vi } from "vitest";
import { authorFromProfile } from "@/features/community/storage/remote/row-mapping";

const ID = "11111111-1111-4111-8111-111111111111";

afterEach(() => vi.unstubAllEnvs());

describe("authorFromProfile avatar", () => {
  it("builds the public photo address, also for a private profile", () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://abc.supabase.co/");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "key");
    const author = authorFromProfile({
      id: ID,
      display_name: "Ibnul Wafiy",
      username: "ibnulwafiy",
      country: "ID",
      is_private: true,
      avatar_path: `${ID}/avatar.webp`,
    });
    expect(author.private).toBe(true);
    expect(author.avatarUrl).toBe(
      `https://abc.supabase.co/storage/v1/object/public/avatars/${ID}/avatar.webp?v=0`,
    );
  });

  it("leaves the photo out without a path, an unsafe path, or a backend", () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://abc.supabase.co");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "key");
    const base = { id: ID, display_name: "A", username: "a", country: "ID" };
    expect(authorFromProfile({ ...base, avatar_path: null }).avatarUrl).toBeUndefined();
    expect(
      authorFromProfile({ ...base, avatar_path: "../x/avatar.webp" }).avatarUrl,
    ).toBeUndefined();
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
    expect(
      authorFromProfile({ ...base, avatar_path: `${ID}/avatar.webp` }).avatarUrl,
    ).toBeUndefined();
  });

  it("maps trimmed bio when present and omits it when null or whitespace", () => {
    const base = { id: ID, display_name: "A", username: "a", country: "ID", avatar_path: null };
    expect(authorFromProfile({ ...base, bio: "  Menulis di tepi senja.  " }).bio).toBe(
      "Menulis di tepi senja.",
    );
    expect("bio" in authorFromProfile({ ...base, bio: null })).toBe(false);
    expect("bio" in authorFromProfile({ ...base, bio: "   " })).toBe(false);
  });
});
