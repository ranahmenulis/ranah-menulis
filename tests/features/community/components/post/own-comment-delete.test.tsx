import {
  cleanup,
  configure,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ToastProvider } from "@/components/ui/toast";
import { installDialogShim } from "@/test/dialog-shim";
import { PostView } from "@/features/community/components/post/post-view";
import { ME_ID } from "@/features/community/fixtures/authors";
import { commentCounts } from "@/features/community/post-model";
import { createMemoryPostStore } from "@/features/community/storage/memory-store";
import type { PostStore } from "@/features/community/storage/post-store";
import type { Comment } from "@/features/community/types";

vi.mock("next/navigation", () => ({
  usePathname: () => "/postingan/x",
  useSearchParams: () => new URLSearchParams(),
  useRouter: () => ({ back: vi.fn(), push: vi.fn() }),
}));
const holder = vi.hoisted(() => ({ store: null as unknown as PostStore }));
vi.mock("@/features/community/storage/store", () => ({
  get postStore() {
    return holder.store;
  },
}));

installDialogShim();
configure({ asyncUtilTimeout: 5000 });

const POST = "hujan-pertama-bulan-november";
const MINE = "Catatan yang akan saya hapus.";
const REPLY = "Balasan dari Hafiz yang harus tetap ada.";

const root: Comment = {
  id: "own-root",
  postId: POST,
  parentId: null,
  authorId: ME_ID,
  text: MINE,
  createdAt: Date.now() - 60_000,
};
const reply: Comment = {
  id: "reply-1",
  postId: POST,
  parentId: "own-root",
  authorId: "hafiz-rahman",
  text: REPLY,
  createdAt: Date.now() - 30_000,
};

beforeEach(() => {
  sessionStorage.clear();
  holder.store = createMemoryPostStore();
});
afterEach(cleanup);

function renderPost() {
  return render(
    <ToastProvider>
      <PostView postId={POST} />
    </ToastProvider>,
  );
}

/** Opens the ⋯ menu of the comment with this text and picks "Hapus komentar", then confirms. */
async function deleteComment(text: string) {
  await screen.findByText(text);
  const row = screen.getByText(text).closest("div.relative") as HTMLElement;
  const trigger = within(row).getByRole("button", { name: /Lainnya untuk komentar/ });
  fireEvent.click(trigger);
  const menu = document.getElementById(trigger.getAttribute("aria-controls") ?? "") as HTMLElement;
  fireEvent.click(within(menu).getByRole("menuitem", { name: "Hapus komentar", hidden: true }));
  const dialog = await screen.findByRole("dialog", { name: "Hapus komentar ini?" });
  fireEvent.click(within(dialog).getByRole("button", { name: "Hapus komentar" }));
}

describe("deleting your own comment (RM-26)", () => {
  it("removes a comment nobody replied to, from the screen and from storage", async () => {
    await holder.store.putComment(root);
    renderPost();
    await deleteComment(MINE);
    await waitFor(() => expect(screen.queryByText(MINE)).toBeNull());
    expect(screen.queryByText("Komentar ini sudah dihapus penulisnya.")).toBeNull();
    expect(await holder.store.listComments()).toEqual([]);
  });

  it("keeps a deleted-comment row when others replied, and the replies stay under it", async () => {
    await holder.store.putComment(root);
    await holder.store.putComment(reply);
    renderPost();
    await deleteComment(MINE);
    await screen.findByText("Komentar ini sudah dihapus penulisnya.");
    expect(screen.queryByText(MINE)).toBeNull();
    expect(screen.getByText(REPLY)).toBeTruthy();
    const stored = await holder.store.listComments();
    expect(stored).toHaveLength(2);
    expect(stored.find((c) => c.id === root.id)?.text.trim()).toBe("");
    expect(stored.find((c) => c.id === reply.id)?.text).toBe(REPLY);
  });

  it("tells the user when the comment could not be deleted and leaves it in place", async () => {
    await holder.store.putComment(root);
    vi.spyOn(holder.store, "deleteComment").mockRejectedValue(new Error("denied"));
    renderPost();
    await deleteComment(MINE);
    await screen.findByText("Komentar belum terhapus.");
    expect(screen.getByText(MINE)).toBeTruthy();
    expect((await holder.store.listComments())[0].text).toBe(MINE);
  });
});

describe("comment counts", () => {
  it("do not count deleted-comment rows", () => {
    const deleted = { ...root, text: " " };
    expect(commentCounts([deleted, reply]).get(POST)).toBe(1);
  });
});
