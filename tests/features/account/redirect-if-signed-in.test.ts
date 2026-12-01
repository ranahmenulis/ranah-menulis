import { beforeEach, describe, expect, it, vi } from "vitest";

const env = vi.hoisted(() => ({
  value: { url: "https://x.supabase.co/", publishableKey: "k" } as null | {
    url: string;
    publishableKey: string;
  },
}));
const db = vi.hoisted(() => ({
  claims: { data: { claims: { sub: "u1" } } } as { data: unknown },
  profile: { data: { onboarded_at: "2026-12-01T00:00:00Z" } } as { data: unknown },
  fail: false,
}));
const redirect = vi.hoisted(() =>
  vi.fn((to: string) => {
    throw new Error(`NEXT_REDIRECT:${to}`);
  }),
);
vi.mock("next/navigation", () => ({ redirect }));
vi.mock("next/server", () => ({ connection: async () => undefined }));
vi.mock("@/lib/env", () => ({ readSupabasePublicEnv: () => env.value }));
vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => {
    if (db.fail) throw new Error("boom");
    return {
      auth: { getClaims: async () => db.claims },
      from: () => ({
        select: () => ({ eq: () => ({ maybeSingle: async () => db.profile }) }),
      }),
    };
  },
}));

import { redirectIfSignedIn } from "@/features/account/redirect-if-signed-in";

beforeEach(() => {
  redirect.mockClear();
  env.value = { url: "https://x.supabase.co/", publishableKey: "k" };
  db.claims = { data: { claims: { sub: "u1" } } };
  db.profile = { data: { onboarded_at: "2026-12-01T00:00:00Z" } };
  db.fail = false;
});

describe("redirectIfSignedIn", () => {
  it("leaves the form for a visitor", async () => {
    db.claims = { data: { claims: null } };
    await redirectIfSignedIn(undefined);
    expect(redirect).not.toHaveBeenCalled();
  });

  it("sends someone signed in to the app", async () => {
    await expect(redirectIfSignedIn(undefined)).rejects.toThrow("NEXT_REDIRECT:/beranda");
  });

  it("keeps a safe destination and ignores an unsafe one", async () => {
    await expect(redirectIfSignedIn("/projects/x")).rejects.toThrow("NEXT_REDIRECT:/projects/x");
    await expect(redirectIfSignedIn("https://evil.example")).rejects.toThrow(
      "NEXT_REDIRECT:/beranda",
    );
    await expect(redirectIfSignedIn("/masuk")).rejects.toThrow("NEXT_REDIRECT:/beranda");
  });

  it("sends a profile that is not finished to Mulai, keeping the destination", async () => {
    db.profile = { data: { onboarded_at: null } };
    await expect(redirectIfSignedIn("/projects/x")).rejects.toThrow(
      "NEXT_REDIRECT:/mulai?lanjut=%2Fprojects%2Fx",
    );
  });

  it("leaves the form in place when Supabase is not configured or the session cannot be read", async () => {
    env.value = null;
    await redirectIfSignedIn(undefined);
    env.value = { url: "https://x.supabase.co/", publishableKey: "k" };
    db.fail = true;
    await redirectIfSignedIn(undefined);
    expect(redirect).not.toHaveBeenCalled();
  });
});
