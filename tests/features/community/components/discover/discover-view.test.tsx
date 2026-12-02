import { cleanup, configure, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ToastProvider } from "@/components/ui/toast";
import { installDialogShim } from "@/test/dialog-shim";
import { PAGE_SIZE } from "@/features/community/categories";
import { createMemoryPostStore } from "@/features/community/storage/memory-store";
import type { PostStore, StoredPost } from "@/features/community/storage/post-store";
import { DiscoverView } from "@/features/community/components/discover/discover-view";

const holder = vi.hoisted(() => ({ store: null as unknown as PostStore }));
vi.mock("@/features/community/storage/store", () => ({
  get postStore() {
    return holder.store;
  },
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
  usePathname: () => "/jelajahi",
  useSearchParams: () => new URLSearchParams(),
}));

installDialogShim();
// Several jsdom files run at once; the editor and stores can be slow to settle under load.
configure({ asyncUtilTimeout: 5000 });

beforeEach(() => {
  sessionStorage.clear();
  holder.store = createMemoryPostStore();
});
afterEach(cleanup);

const tiles = () => screen.getAllByRole("article");
const renderView = () =>
  render(
    <ToastProvider>
      <DiscoverView />
    </ToastProvider>,
  );

describe("DiscoverView", () => {
  it("hides the category chips for now and lists every public post", async () => {
    renderView();
    await screen.findAllByRole("article");
    expect(screen.queryByRole("toolbar", { name: "Kategori" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Trending Today" })).toBeNull();
  });

  it("opens Ruang Kata and Lingkar Menulis as Community tabs without Event", async () => {
    renderView();
    await screen.findAllByRole("article");
    const tabs = within(screen.getByRole("navigation", { name: "Bagian Community" }));
    expect(tabs.getByRole("link", { name: "Ruang Kata" }).getAttribute("aria-current")).toBe(
      "page",
    );
    expect(tabs.queryByRole("link", { name: "Event" })).toBeNull();
    expect(tabs.getByRole("link", { name: "Lingkar Menulis" }).getAttribute("href")).toBe("/grup");
  });

  it("leads with a hero: the title, new writing this week, and your own figures", async () => {
    renderView();
    await screen.findAllByRole("article");
    expect(screen.getByRole("heading", { level: 1, name: "Community" })).toBeTruthy();
    // The sample posts are gone from the app (FB-0112-12), so no notice about them.
    expect(screen.getByText("tulisan baru dalam 7 hari")).toBeTruthy();
    expect(screen.queryByText(/contoh dari penulis fiktif/)).toBeNull();
    expect(screen.getByRole("link", { name: /^Tersimpan: \d+$/ }).getAttribute("href")).toBe(
      "/tersimpan",
    );
  });

  it("shows one page and loads the next only on request, then says it is the end", async () => {
    renderView();
    await screen.findAllByRole("article");
    expect(tiles()).toHaveLength(PAGE_SIZE);

    fireEvent.click(screen.getByRole("button", { name: "Muat lebih banyak" }));
    expect(tiles().length).toBeGreaterThan(PAGE_SIZE);
    expect(screen.queryByRole("button", { name: "Muat lebih banyak" })).toBeNull();
    expect(screen.getByText("Itu semua tulisan.")).toBeTruthy();
  });

  it("never shows a group post", async () => {
    renderView();
    await screen.findAllByRole("article");
    fireEvent.click(screen.getByRole("button", { name: "Muat lebih banyak" }));
    expect(screen.queryByText("Garam dan Pelabuhan")).toBeNull();
  });

  it("puts a post published here first and links the tile to its page", async () => {
    const mine: StoredPost = {
      id: "baru-saja",
      status: "published",
      title: "Lampu Tempel",
      kind: "prolog",
      genre: "Cerpen",
      blocks: [{ type: "paragraph", text: "Listrik baru masuk ke kampung kami." }],
      sourceTitle: null,
      sourceDocId: null,
      visibility: "publik",
      updatedAt: Date.now(),
      publishedAt: Date.now(),
    };
    await holder.store.putPost(mine);
    renderView();
    await screen.findAllByRole("article");
    const first = tiles()[0];
    const hrefs = within(first)
      .getAllByRole("link")
      .map((a) => a.getAttribute("href"));
    expect(hrefs).toContain("/postingan/baru-saja");
    expect(hrefs).toContain("/penulis/rinjaniputri"); // the author's name opens the profile
  });

  it("saves a post from its tile and remembers it", async () => {
    renderView();
    await screen.findAllByRole("article");
    fireEvent.click(within(tiles()[0]).getByRole("button", { name: "Simpan" }));
    expect(
      await within(tiles()[0]).findByRole("button", { name: "Hapus dari Tersimpan" }),
    ).toBeTruthy();
    const marks = await holder.store.listMarks();
    expect(Object.keys(marks).some((k) => k.startsWith("sv:") && marks[k])).toBe(true);
  });

  it("gives a tile of another writer Follow, Share, and the ⋯ menu like the post page", async () => {
    renderView();
    await screen.findAllByRole("article");
    const follow = screen.getAllByRole("button", { name: "Ikuti" })[0];
    const tile = within(follow.closest("article") as HTMLElement);
    expect(tile.getByRole("button", { name: "Bagikan" })).toBeTruthy();
    expect(tile.getByRole("button", { name: "Lainnya" })).toBeTruthy();
    fireEvent.click(tile.getByRole("button", { name: "Ikuti" }));
    expect(await tile.findByRole("button", { name: "Mengikuti" })).toBeTruthy();
    const marks = await holder.store.listMarks();
    expect(Object.keys(marks).some((k) => k.startsWith("fo:") && marks[k])).toBe(true);
  });

  it("shows no Follow on your own tile and offers deleting in its menu", async () => {
    await holder.store.putPost({
      id: "punyaku",
      status: "published",
      title: "",
      kind: "prolog",
      genre: null,
      blocks: [{ type: "paragraph", text: "Kalian apa kabar?" }],
      sourceTitle: null,
      sourceDocId: null,
      visibility: "publik",
      updatedAt: Date.now(),
      publishedAt: Date.now(),
    });
    renderView();
    await screen.findAllByRole("article");
    const own = within(tiles()[0]);
    expect(own.queryByRole("button", { name: /^(Ikuti|Mengikuti)$/ })).toBeNull();
    fireEvent.click(own.getByRole("button", { name: "Lainnya" }));
    expect(
      (await screen.findAllByRole("menuitem", { name: "Hapus tulisan" })).length,
    ).toBeGreaterThan(0);
  });

  it("asks a signed-out reader to sign in instead of saving", async () => {
    sessionStorage.setItem("rm-viewer", "tamu");
    renderView();
    await screen.findAllByRole("article");
    expect(screen.queryByRole("link", { name: /Tulis postingan/ })).toBeNull();
    fireEvent.click(within(tiles()[0]).getByRole("button", { name: "Simpan" }));
    await screen.findByRole("dialog", { name: "Masuk untuk menyimpan tulisan" });
    expect(await holder.store.listMarks()).toEqual({});
  });
});
