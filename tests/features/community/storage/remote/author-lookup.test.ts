import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  or: vi.fn(),
  limit: vi.fn(),
  maybeSingle: vi.fn(),
  eq: vi.fn(),
  select: vi.fn(),
  from: vi.fn(),
}));

vi.mock("@/lib/supabase/client", () => ({
  createClient: () => ({ from: mocks.from }),
}));

import type { Author } from "@/features/community/types";
import {
  lookupAuthorByHandle,
  searchAuthors,
} from "@/features/community/storage/remote/author-lookup";

beforeEach(() => {
  vi.clearAllMocks();
  mocks.limit.mockResolvedValue({ data: [], error: null });
  mocks.or.mockReturnValue({ limit: mocks.limit });
  mocks.maybeSingle.mockResolvedValue({ data: null, error: null });
  mocks.eq.mockReturnValue({ maybeSingle: mocks.maybeSingle });
  mocks.select.mockReturnValue({ or: mocks.or, eq: mocks.eq });
  mocks.from.mockReturnValue({ select: mocks.select });
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("searchAuthors", () => {
  it("preserves underscores when matching sample writers without backend", async () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "");

    const samples: Author[] = [
      { id: "u1", name: "Seed Organizer", handle: "seed_organizer", country: "ID" },
      { id: "u2", name: "Hidden Name", handle: "penulis_privat", country: "ID", private: true },
    ];

    const byUnderscore = await searchAuthors("@seed_organizer", samples);
    expect(byUnderscore.map((a) => a.handle)).toEqual(["seed_organizer"]);

    const privateByHandle = await searchAuthors("penulis_privat", samples);
    expect(privateByHandle.map((a) => a.handle)).toEqual(["penulis_privat"]);

    const privateByName = await searchAuthors("Hidden Name", samples);
    expect(privateByName).toEqual([]);
    expect(mocks.from).not.toHaveBeenCalled();
  });

  it("escapes LIKE wildcards (_, %, \\) instead of stripping underscores in PostgREST .or()", async () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://abc.supabase.co");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "key");
    mocks.limit.mockResolvedValueOnce({
      data: [
        {
          id: "11111111-1111-4111-8111-111111111111",
          display_name: "Seed Organizer",
          username: "seed_organizer",
          country: "ID",
          is_private: false,
          avatar_path: null,
        },
      ],
      error: null,
    });

    const res = await searchAuthors(" @seed_organizer ");
    expect(res.map((a) => a.handle)).toEqual(["seed_organizer"]);
    expect(mocks.or).toHaveBeenCalledWith(
      "username.ilike.%seed\\_organizer%,and(is_private.eq.false,display_name.ilike.%seed\\_organizer%)",
    );
  });

  it("escapes %, _ and \\ while stripping PostgREST logic delimiters", async () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://abc.supabase.co");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "key");

    await searchAuthors("a_b%c\\d,()*");
    expect(mocks.or).toHaveBeenCalledWith(
      "username.ilike.%a\\_b\\%c\\\\d%,and(is_private.eq.false,display_name.ilike.%a\\_b\\%c\\\\d%)",
    );
  });

  it("returns empty without querying when query has only whitespace or stripped delimiters", async () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://abc.supabase.co");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "key");

    expect(await searchAuthors("  @ ,()*  ")).toEqual([]);
    expect(mocks.from).not.toHaveBeenCalled();
  });

  it("supports underscore handles in lookupAuthorByHandle", async () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://abc.supabase.co");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "key");
    mocks.maybeSingle.mockResolvedValueOnce({
      data: {
        id: "22222222-2222-4222-8222-222222222222",
        display_name: "Larasati",
        username: "larasati_",
        country: "ID",
        is_private: false,
        avatar_path: null,
      },
      error: null,
    });

    const author = await lookupAuthorByHandle("larasati_");
    expect(author?.handle).toBe("larasati_");
    expect(mocks.eq).toHaveBeenCalledWith("username", "larasati_");
  });
});
