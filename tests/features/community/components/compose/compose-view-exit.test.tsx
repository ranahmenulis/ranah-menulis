import { cleanup, configure, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ToastProvider } from "@/components/ui/toast";
import { installDialogShim } from "@/test/dialog-shim";
import { createMemoryPostStore } from "@/features/community/storage/memory-store";
import type { PostStore } from "@/features/community/storage/post-store";
import { ComposeView } from "@/features/community/components/compose/compose-view";

const holder = vi.hoisted(() => ({ store: null as unknown as PostStore }));
vi.mock("@/features/community/storage/store", () => ({
  get postStore() {
    return holder.store;
  },
}));

const nav = vi.hoisted(() => ({ back: vi.fn(), push: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => nav }));
vi.mock("@/features/community/components/compose/direct-editor", () => ({
  DirectEditor: ({
    onBlocksChange,
  }: {
    onBlocksChange: (blocks: { type: "paragraph"; text: string }[]) => void;
  }) => (
    <textarea
      aria-label="Isi postingan"
      onChange={(e) =>
        onBlocksChange(e.target.value ? [{ type: "paragraph", text: e.target.value }] : [])
      }
    />
  ),
}));

installDialogShim();
configure({ asyncUtilTimeout: 5000 });

beforeEach(() => {
  holder.store = createMemoryPostStore();
  nav.back.mockReset();
  nav.push.mockReset();
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const publish = () => screen.getByRole("button", { name: "Terbitkan" }) as HTMLButtonElement;

function renderCompose(draftId: string | null = null) {
  return render(
    <ToastProvider>
      <ComposeView draftId={draftId} />
    </ToastProvider>,
  );
}

describe("ComposeView, ways out", () => {
  /** Writing body text is enough to have something that would be lost on closing. */
  async function typeBody() {
    renderCompose();
    fireEvent.change(await screen.findByLabelText("Isi postingan"), {
      target: { value: "Isi uji" },
    });
  }

  it("shows a labelled 'Tutup' button that closes straight away when nothing was changed", async () => {
    vi.spyOn(window.history, "length", "get").mockReturnValue(3);
    renderCompose();
    await screen.findByLabelText("Isi postingan");
    const close = screen.getByRole("button", { name: "Tutup tanpa menerbitkan" });
    expect(close.textContent).toBe("Batal");

    fireEvent.click(close);
    expect(nav.back).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("asks before closing a post with unsaved text", async () => {
    await typeBody();
    fireEvent.click(screen.getByRole("button", { name: "Tutup tanpa menerbitkan" }));
    expect(screen.getByRole("dialog", { name: "Tutup tanpa menerbitkan?" })).toBeTruthy();
    expect(nav.back).not.toHaveBeenCalled();
  });

  it("saves the draft and then leaves to where the author came from", async () => {
    vi.spyOn(window.history, "length", "get").mockReturnValue(3);
    await typeBody();
    fireEvent.click(screen.getByRole("button", { name: "Simpan sebagai draf" }));

    await waitFor(() => expect(nav.back).toHaveBeenCalledTimes(1));
    const [saved] = await holder.store.listPosts();
    expect(saved.status).toBe("draft");
    expect(await screen.findByText("Draf disimpan di perangkat ini.")).toBeTruthy();
  });

  it("falls back to Jelajahi when there is no page to go back to", async () => {
    vi.spyOn(window.history, "length", "get").mockReturnValue(1);
    await typeBody();
    fireEvent.click(screen.getByRole("button", { name: "Simpan sebagai draf" }));

    await waitFor(() => expect(nav.push).toHaveBeenCalledWith("/jelajahi"));
    expect(nav.back).not.toHaveBeenCalled();
  });

  it("stays on the page with an error when the draft could not be saved", async () => {
    await typeBody();
    vi.spyOn(holder.store, "putPost").mockRejectedValue(new Error("full"));
    fireEvent.click(screen.getByRole("button", { name: "Simpan sebagai draf" }));

    expect(await screen.findByText("Draf belum tersimpan. Coba lagi.")).toBeTruthy();
    expect(nav.back).not.toHaveBeenCalled();
    expect(nav.push).not.toHaveBeenCalled();
  });

  it("closes a published post without asking, under the plain label 'Tutup'", async () => {
    vi.spyOn(window.history, "length", "get").mockReturnValue(3);
    await holder.store.putPost({
      id: "draf-1",
      status: "draft",
      title: "Hujan Pertama",
      kind: "prolog",
      genre: null,
      blocks: [{ type: "paragraph", text: "Hujan pertama datang sore." }],
      sourceTitle: null,
      sourceDocId: null,
      visibility: null,
      updatedAt: Date.now(),
    });
    renderCompose("draf-1");
    await waitFor(() => expect(publish().disabled).toBe(false));
    fireEvent.click(publish());
    await screen.findByText("Postinganmu sudah terbit.");

    expect(screen.queryByRole("button", { name: "Tutup tanpa menerbitkan" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Tutup" }));

    expect(screen.queryByRole("dialog")).toBeNull();
    expect(nav.back).toHaveBeenCalledTimes(1);
  });

  it("closes the leave dialog before leaving, so coming back does not reopen it", async () => {
    vi.spyOn(window.history, "length", "get").mockReturnValue(3);
    await typeBody();
    fireEvent.click(screen.getByRole("button", { name: "Tutup tanpa menerbitkan" }));
    fireEvent.click(screen.getByRole("button", { name: "Buang" }));

    expect(nav.back).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });
});
