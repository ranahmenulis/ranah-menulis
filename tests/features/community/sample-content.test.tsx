import { cleanup, renderHook, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { useCommunity } from "@/features/community/hooks/use-community";
import { enableSampleContent } from "@/features/community/sample-content";
import { createMemoryPostStore } from "@/features/community/storage/memory-store";

afterEach(() => {
  cleanup();
  enableSampleContent();
});

describe("Community without the sample posts (FB-0112-12)", () => {
  it("lists nothing but what people wrote once the test samples are off", async () => {
    enableSampleContent(false);
    const store = createMemoryPostStore();
    const { result } = renderHook(() => useCommunity(store));
    await waitFor(() => expect(result.current.status).toBe("ready"));
    expect(result.current.posts).toEqual([]);
    expect(result.current.comments).toEqual([]);
  });

  it("still lists the samples while tests turn them on", async () => {
    const store = createMemoryPostStore();
    const { result } = renderHook(() => useCommunity(store));
    await waitFor(() => expect(result.current.status).toBe("ready"));
    expect(result.current.posts.length).toBeGreaterThan(0);
  });
});
