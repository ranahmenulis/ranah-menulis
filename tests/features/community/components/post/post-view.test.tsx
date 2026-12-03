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
import { createMemoryPostStore } from "@/features/community/storage/memory-store";
import type { PostStore } from "@/features/community/storage/post-store";
import { PostView } from "@/features/community/components/post/post-view";

vi.mock("next/navigation", () => ({
  usePathname: () => "/postingan/x",
  useSearchParams: () => new URLSearchParams(),
  useRouter: () => ({ back: vi.fn(), push: vi.fn() }),
}));
const holder = vi.hoisted(() => ({ store: null as unknown as PostStore }));
// A fresh store per test, so one test's marks and comments never leak into the next.
vi.mock("@/features/community/storage/store", () => ({
  get postStore() {
    return holder.store;
  },
}));

installDialogShim();
// Several jsdom files run at once; the editor and stores can be slow to settle under load.
configure({ asyncUtilTimeout: 5000 });

beforeEach(() => {
  sessionStorage.clear();
  holder.store = createMemoryPostStore();
});
afterEach(cleanup);

function renderPost(id: string) {
  return render(
    <ToastProvider>
      <PostView postId={id} />
    </ToastProvider>,
  );
}

const POST = "hujan-pertama-bulan-november";
const menuOf = (name: string) =>
  within(screen.getByRole("menu", { name: `Lainnya untuk komentar ${name}`, hidden: true }));

const heading = () =>
  screen.findByRole("heading", { level: 1, name: "Hujan Pertama Bulan November" });

describe("PostView", () => {
  it("shows a simplified Substack/Threads layout without eyebrow, drop cap, or redundant author card", async () => {
    const { container } = renderPost(POST);
    await heading();
    expect(screen.queryByText("Ditulis oleh")).toBeNull();
    expect(screen.queryByText(/^Prolog/, { selector: "span, a" })).toBeNull();
    expect(screen.queryByText(/hanya bagian ini yang publik/)).toBeNull();
    expect(screen.queryByText("Akhir prolog.")).toBeNull();
    expect(container.querySelector("article p")?.className ?? "").not.toContain(
      "first-letter:float-left",
    );
  });

  it("counts comments from the list that can be opened", async () => {
    renderPost(POST);
    await heading();
    expect(screen.getAllByRole("link", { name: "Komentar 9" }).length).toBeGreaterThan(0);
  });

  it("appreciates once and remembers it", async () => {
    renderPost(POST);
    await heading();
    fireEvent.click(screen.getAllByRole("button", { name: "Apresiasi 86" })[0]);
    await screen.findAllByRole("button", { name: "Apresiasi 87" });
    expect((await holder.store.listMarks())[`ap:${POST}`]).toBe(true);
  });

  it("publishes a comment at the top and stores it", async () => {
    renderPost(POST);
    await heading();
    const send = screen.getByRole("button", { name: "Kirim" });
    expect((send as HTMLButtonElement).disabled).toBe(true);
    fireEvent.change(screen.getByLabelText("Tulis komentar"), {
      target: { value: "Terima kasih sudah menulis ini." },
    });
    fireEvent.click(send);
    await screen.findByText("Terima kasih sudah menulis ini.");
    expect(await holder.store.listComments()).toHaveLength(1);
  });

  it("opens an inline reply composer without auto-inserting @username when replying to a reply", async () => {
    renderPost(POST);
    await heading();
    // Second "Balas" belongs to the first indented reply (c-hujan-1a by Rinjani Putri).
    fireEvent.click(screen.getAllByRole("button", { name: "Balas" })[1]);
    const input = screen.getByLabelText("Balas Rinjani Putri") as HTMLInputElement;
    expect(input.value).toBe("");

    const replyForm = input.closest("form")!;
    expect(within(replyForm).getByRole("button", { name: "Batal" })).toBeTruthy();
    fireEvent.click(within(replyForm).getByRole("button", { name: "Batal" }));
    expect(screen.queryByLabelText("Balas Rinjani Putri")).toBeNull();

    fireEvent.click(screen.getAllByRole("button", { name: "Balas" })[1]);
    const reopened = screen.getByLabelText("Balas Rinjani Putri") as HTMLInputElement;
    expect(reopened.value).toBe("");
    fireEvent.change(reopened, { target: { value: "Setuju sekali." } });
    fireEvent.click(within(reopened.closest("form")!).getByRole("button", { name: "Kirim" }));

    await screen.findByText("Setuju sekali.");
    const saved = await holder.store.listComments();
    expect(saved).toHaveLength(1);
    expect(saved[0].parentId).toBe("c-hujan-1");
    expect(saved[0].text).toBe("Setuju sekali.");
    expect(saved[0].mention).toBeUndefined();
  });

  it("lets the author hide a comment and shows a quiet row in its place", async () => {
    renderPost(POST);
    await heading();
    fireEvent.click(
      screen.getAllByRole("button", { name: /Lainnya untuk komentar Aina Sofea/ })[0],
    );
    fireEvent.click(
      menuOf("Aina Sofea").getByRole("menuitem", { name: "Sembunyikan komentar", hidden: true }),
    );
    await screen.findByText(/Kamu menyembunyikan satu komentar/);
    expect(screen.queryByText(/Nenek saya pun begitu/)).toBeNull();
  });

  it("asks for confirmation before deleting a comment, and says it cannot be undone", async () => {
    renderPost(POST);
    await heading();
    fireEvent.click(
      screen.getAllByRole("button", { name: /Lainnya untuk komentar Aina Sofea/ })[0],
    );
    fireEvent.click(
      menuOf("Aina Sofea").getByRole("menuitem", { name: "Hapus komentar", hidden: true }),
    );
    const dialog = await screen.findByRole("dialog", { name: "Hapus komentar ini?" });
    expect(within(dialog).getByText(/tidak bisa dikembalikan/)).toBeTruthy();
    fireEvent.click(within(dialog).getByRole("button", { name: "Hapus komentar" }));
    await waitFor(() => expect(screen.queryByText(/Nenek saya pun begitu/)).toBeNull());
  });

  it("shows the withdrawn page for an unknown post", async () => {
    renderPost("tidak-ada");
    await screen.findByText("Tulisan ini tidak tersedia.");
  });
});

describe("PostView as a signed-out reader", () => {
  beforeEach(() => sessionStorage.setItem("rm-viewer", "tamu"));

  it("reads everything but replaces the comment field with a sign-in block", async () => {
    renderPost(POST);
    await heading();
    expect(screen.getByText("Masuk untuk ikut membalas.")).toBeTruthy();
    expect(screen.queryByLabelText("Tulis komentar")).toBeNull();
    expect(screen.getByText(/Nenek saya pun begitu/)).toBeTruthy();
  });

  it("asks to sign in instead of appreciating, and stores nothing", async () => {
    renderPost(POST);
    await heading();
    fireEvent.click(screen.getAllByRole("button", { name: "Apresiasi 86" })[0]);
    await screen.findByRole("dialog", { name: "Masuk untuk memberi Apresiasi" });
    expect((await holder.store.listMarks())[`ap:${POST}`]).toBeUndefined();
  });

  it("cannot open a group post", async () => {
    renderPost("garam-dan-pelabuhan");
    await screen.findByText("Tulisan ini tidak tersedia.");
    expect(screen.queryByRole("heading", { name: /Garam dan Pelabuhan/i })).toBeNull();
  });
});
