import { cleanup, configure, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ToastProvider } from "@/components/ui/toast";
import { installDialogShim } from "@/test/dialog-shim";
import { createMemoryPostStore } from "@/features/community/storage/memory-store";
import type { PostStore, StoredPost } from "@/features/community/storage/post-store";
import { ComposeView } from "@/features/community/components/compose/compose-view";

const holder = vi.hoisted(() => ({ store: null as unknown as PostStore }));
vi.mock("@/features/community/storage/store", () => ({
  get postStore() {
    return holder.store;
  },
}));
const nav = vi.hoisted(() => ({ back: vi.fn(), push: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => nav }));

installDialogShim();
// Several jsdom files run at once; the editor and stores can be slow to settle under load.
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

const overLimitText = "a".repeat(1050);

const draft = (over: Partial<StoredPost> = {}): StoredPost => ({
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
  ...over,
});

function renderCompose(draftId: string | null = null) {
  return render(
    <ToastProvider>
      <ComposeView draftId={draftId} />
    </ToastProvider>,
  );
}

const publish = () => screen.getByRole("button", { name: "Terbitkan" }) as HTMLButtonElement;

describe("ComposeView, the simple form", () => {
  it("has no title input, no 500-word counter/notices, and toggles format tips on info click (FB-0112-02)", async () => {
    renderCompose();
    const infoBtn = await screen.findByRole("button", { name: "Panduan format penulisan" });
    expect(screen.queryByLabelText("Judul postingan")).toBeNull();
    expect(screen.queryByText(/\/ 500 kata/)).toBeNull();
    expect(screen.queryByText(/Yang menjadi publik hanya teks ini\./)).toBeNull();
    expect(screen.queryByRole("tab")).toBeNull();
    expect(screen.queryByText("Dari dokumen Studio")).toBeNull();
    expect(screen.queryByLabelText("Genre")).toBeNull();
    expect(screen.queryByText("Jenis")).toBeNull();
    expect(screen.queryByText("Siapa yang bisa membaca")).toBeNull();
    expect(screen.queryByRole("radio")).toBeNull();
    expect(screen.queryByText("Pratinjau untuk pembaca")).toBeNull();
    expect(screen.getByRole("button", { name: /Tambah gambar/ })).toBeTruthy();
    expect(publish().disabled).toBe(true);

    expect(screen.queryByRole("note")).toBeNull();
    fireEvent.click(infoBtn);
    expect(screen.getByRole("note").textContent).toContain("Awali baris dengan >");
    fireEvent.click(infoBtn);
    expect(screen.queryByRole("note")).toBeNull();
  });

  it("publishes a reopened draft as a plain public post and shows the success page", async () => {
    await holder.store.putPost(draft({ title: "" }));
    renderCompose("draf-1");
    await waitFor(() => expect(publish().disabled).toBe(false));
    fireEvent.click(publish());

    await screen.findByText("Postinganmu sudah terbit.");
    const [stored] = await holder.store.listPosts();
    expect(stored).toMatchObject({
      status: "published",
      visibility: "publik",
      genre: null,
      sourceTitle: null,
      blocks: [{ type: "paragraph", text: "Hujan pertama datang sore." }],
    });
  });

  it("makes a draft that was group-only public when it is published, since the audience is gone", async () => {
    await holder.store.putPost(
      draft({ genre: "Cerpen", visibility: "grup", groupId: "penulis-pesisir" }),
    );
    renderCompose("draf-1");
    await waitFor(() => expect(publish().disabled).toBe(false));
    fireEvent.click(publish());

    await screen.findByText("Postinganmu sudah terbit.");
    const [stored] = await holder.store.listPosts();
    expect(stored.visibility).toBe("publik");
    expect(stored.groupId).toBeUndefined();
  });

  it("shows the 2000-character limit alert and blocks Terbitkan while allowing Simpan sebagai draf", async () => {
    await holder.store.putPost(
      draft({
        title: "",
        blocks: [
          { type: "paragraph", text: overLimitText },
          { type: "paragraph", text: overLimitText },
        ],
      }),
    );
    renderCompose("draf-1");

    await screen.findByRole("alert");
    expect(screen.getByRole("alert").textContent).toContain("Lebih 101 karakter dari batas 2.000");
    expect(publish().disabled).toBe(true);
    const save = screen.getByRole("button", { name: "Simpan sebagai draf" }) as HTMLButtonElement;
    expect(save.disabled).toBe(false);
    fireEvent.click(save);
    await waitFor(async () => {
      const [saved] = await holder.store.listPosts();
      expect(saved.blocks).toHaveLength(2);
    });
  });
});

describe("ComposeView, reopening a draft", () => {
  it("explains a draft that is not on this device", async () => {
    renderCompose("hilang");
    await screen.findByText("Draf ini tidak ada di perangkat ini.");
  });
});
