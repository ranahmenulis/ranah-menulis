import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ToastProvider } from "@/components/ui/toast";
import type { Post } from "@/features/community/types";
import { FeedItem } from "@/features/home/feed-item";

const SAMPLE_POST: Post = {
  id: "post-1",
  authorId: "hafiz-rahman",
  title: "Catatan Pagi",
  kind: "prolog",
  genre: null,
  sourceTitle: null,
  blocks: [{ type: "paragraph", text: "Isi tulisan contoh yang cukup jelas untuk diuji." }],
  visibility: "publik",
  publishedAt: 1_000_000,
  appreciations: 3,
  saves: 0,
};

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("FeedItem actions", () => {
  it("copies the post link when Share is clicked", async () => {
    const writeText = vi.fn(async () => {});
    Object.assign(navigator, { clipboard: { writeText }, share: undefined });

    render(
      <ToastProvider>
        <FeedItem
          post={SAMPLE_POST}
          now={1_100_000}
          comments={2}
          appreciated={false}
          saved={false}
          onAppreciate={vi.fn()}
          onSave={vi.fn()}
        />
      </ToastProvider>,
    );

    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Bagikan" }));
    });

    expect(writeText).toHaveBeenCalledWith(`${window.location.origin}/postingan/post-1`);
    expect(screen.getByText("Tautan disalin.")).toBeTruthy();
  });

  it("opens the more menu and toggles save from its menu item", () => {
    const onSave = vi.fn();
    render(
      <ToastProvider>
        <FeedItem
          post={SAMPLE_POST}
          now={1_100_000}
          comments={2}
          appreciated={false}
          saved={false}
          onAppreciate={vi.fn()}
          onSave={onSave}
        />
      </ToastProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Menu lainnya" }));
    expect(screen.getByRole("menuitem", { name: "Buka postingan" })).toBeTruthy();
    expect(screen.getByRole("menuitem", { name: "Salin tautan" })).toBeTruthy();

    fireEvent.click(screen.getByRole("menuitem", { name: "Simpan" }));
    expect(onSave).toHaveBeenCalledTimes(1);
  });
});
