import { cleanup, configure, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { Activity } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ToastProvider } from "@/components/ui/toast";
import { installDialogShim } from "@/test/dialog-shim";
import { createMemoryPostStore } from "@/features/community/storage/memory-store";
import type { PostStore } from "@/features/community/storage/post-store";
import type { PostBlock } from "@/features/community/types";
import { ComposeView } from "@/features/community/components/compose/compose-view";

const holder = vi.hoisted(() => ({ store: null as unknown as PostStore }));
vi.mock("@/features/community/storage/store", () => ({
  get postStore() {
    return holder.store;
  },
}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ back: vi.fn(), push: vi.fn() }) }));
// Tiptap cannot be typed into in jsdom; a plain textarea stands in for the writing surface.
vi.mock("@/features/community/components/compose/direct-editor", () => ({
  DirectEditor: ({
    initialBlocks,
    onBlocksChange,
  }: {
    initialBlocks: PostBlock[];
    onBlocksChange: (blocks: PostBlock[]) => void;
  }) => (
    <textarea
      aria-label="Isi tulisan"
      defaultValue={initialBlocks.map((b) => ("text" in b ? b.text : "")).join("\n")}
      onChange={(e) => onBlocksChange([{ type: "paragraph", text: e.target.value }])}
    />
  ),
}));

installDialogShim();
configure({ asyncUtilTimeout: 5000 });

beforeEach(() => {
  holder.store = createMemoryPostStore();
});
afterEach(cleanup);

const tree = (mode: "visible" | "hidden") => (
  <ToastProvider>
    <Activity mode={mode}>
      <ComposeView draftId={null} />
    </Activity>
  </ToastProvider>
);

describe("ComposeView kept in the route cache", () => {
  it("starts a fresh form when /tulis is shown again after publishing (FB-0112-13)", async () => {
    const view = render(tree("visible"));
    fireEvent.change(await screen.findByLabelText("Isi tulisan"), {
      target: { value: "Hujan pertama datang sore." },
    });
    const publish = () => screen.getByRole("button", { name: "Terbitkan" }) as HTMLButtonElement;
    await waitFor(() => expect(publish().disabled).toBe(false));
    fireEvent.click(publish());
    await screen.findByText("Postinganmu sudah terbit.");

    // Leaving hides the cached page; the pencil button shows it again.
    view.rerender(tree("hidden"));
    view.rerender(tree("visible"));

    await waitFor(() => expect(screen.queryByText("Postinganmu sudah terbit.")).toBeNull());
    expect((screen.getByLabelText("Isi tulisan") as HTMLTextAreaElement).value).toBe("");
    expect(publish().disabled).toBe(true);
    expect(await holder.store.listPosts()).toHaveLength(1);
  });
});
