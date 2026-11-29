import { act, renderHook } from "@testing-library/react";
import { Activity, type ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { emptyLog } from "@/features/studio/daily-progress";
import { useStudioDocument } from "@/features/studio/hooks/use-studio-document";
import type { DocumentStore, SaveResult } from "@/features/studio/storage/document-store";

const content = { type: "doc", content: [{ type: "paragraph" }] };

function makeStore() {
  const save = vi.fn<DocumentStore["save"]>(async (input, base): Promise<SaveResult> => ({
    ok: true,
    doc: { ...input, version: base + 1, updatedAt: Date.now() },
    progress: emptyLog(),
  }));
  const store = {
    save,
    today: vi.fn(async () => emptyLog()),
    listFolders: vi.fn(async () => []),
  } as unknown as DocumentStore;
  return { store, save };
}

async function advance(ms: number) {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
  });
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.spyOn(window.history, "replaceState").mockImplementation(() => {});
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("useStudioDocument: the cached 'new document' page shown again", () => {
  // Next keeps the previous page hidden (Activity) and reveals it, state included, on the next
  // visit to the same address. The second new note must not reuse the first note's id.
  it("starts a blank draft with a fresh id instead of overwriting the previous note", async () => {
    const { store, save } = makeStore();
    let mode: "visible" | "hidden" = "visible";
    const wrapper = ({ children }: { children: ReactNode }) => (
      <Activity mode={mode}>{children}</Activity>
    );
    const { result, rerender } = renderHook(() => useStudioDocument("baru", store), { wrapper });
    await advance(0);

    act(() => result.current.onContentChange(content, 3));
    await advance(1000);
    const firstId = save.mock.calls[0][0].id;
    expect(save).toHaveBeenCalledTimes(1);

    mode = "hidden";
    rerender();
    await advance(0);
    mode = "visible";
    rerender();
    await advance(0);

    expect(result.current.words).toBe(0);
    expect(result.current.title).toBe("");
    act(() => result.current.onContentChange(content, 5));
    await advance(1000);

    const secondCall = save.mock.calls.at(-1)!;
    expect(secondCall[0].id).not.toBe(firstId);
    expect(secondCall[1]).toBe(0); // a brand-new document, not an update of the first
  });
});
