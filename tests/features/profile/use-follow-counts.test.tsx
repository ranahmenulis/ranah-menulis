import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useFollowCounts } from "@/features/profile/use-follow-counts";

const mocks = vi.hoisted(() => ({
  fetchFollowCounts: vi.fn(),
  accountSession: vi.fn(),
  readSupabasePublicEnv: vi.fn(),
}));

vi.mock("@/features/community/storage/remote/follow-counts", () => ({
  fetchFollowCounts: mocks.fetchFollowCounts,
}));

vi.mock("@/features/studio/storage/store", () => ({
  accountSession: mocks.accountSession,
}));

vi.mock("@/lib/env", () => ({
  readSupabasePublicEnv: mocks.readSupabasePublicEnv,
}));

const OTHER_UUID = "00000000-0000-4000-8000-000000000042";
const OWN_UUID = "00000000-0000-4000-8000-000000000007";

beforeEach(() => {
  vi.clearAllMocks();
  mocks.readSupabasePublicEnv.mockReturnValue({ url: "https://example.supabase.co", anonKey: "k" });
});

describe("useFollowCounts", () => {
  it("loads own follower count via accountSession userId", async () => {
    mocks.accountSession.mockResolvedValue({ userId: OWN_UUID });
    mocks.fetchFollowCounts.mockResolvedValue(
      new Map([[OWN_UUID, { followers: 6, following: 3 }]]),
    );

    const { result } = renderHook(() =>
      useFollowCounts({ authorId: "me", own: true, ready: true, isFollowingNow: false }),
    );

    await waitFor(() => expect(result.current).toEqual({ followers: 6, following: 3 }));
    expect(mocks.fetchFollowCounts).toHaveBeenCalledWith([OWN_UUID]);
  });

  it("loads another writer's counts and adjusts followers optimistically when toggled", async () => {
    mocks.fetchFollowCounts.mockResolvedValue(
      new Map([[OTHER_UUID, { followers: 10, following: 4 }]]),
    );

    const { result, rerender } = renderHook(
      ({ isFollowingNow }) =>
        useFollowCounts({ authorId: OTHER_UUID, own: false, ready: true, isFollowingNow }),
      { initialProps: { isFollowingNow: false } },
    );

    await waitFor(() => expect(result.current).toEqual({ followers: 10, following: 4 }));

    act(() => rerender({ isFollowingNow: true }));
    expect(result.current).toEqual({ followers: 11, following: 4 });

    act(() => rerender({ isFollowingNow: false }));
    expect(result.current).toEqual({ followers: 10, following: 4 });
  });
});
