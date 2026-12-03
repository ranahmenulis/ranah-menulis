import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { HomeUserSearch } from "@/features/app-shell/home-user-search";
import { installDialogShim } from "@/test/dialog-shim";

const mocks = vi.hoisted(() => ({
  searchAuthors: vi.fn(),
}));

vi.mock("@/features/community/storage/remote/author-lookup", () => ({
  searchAuthors: mocks.searchAuthors,
}));

installDialogShim();

beforeEach(() => {
  vi.clearAllMocks();
  sessionStorage.clear();
});
afterEach(cleanup);

describe("HomeUserSearch", () => {
  it("opens from the Beranda button and searches public and private writers", async () => {
    mocks.searchAuthors.mockResolvedValue([
      { id: "u1", name: "Larasati", handle: "larasati_", country: "ID" },
      { id: "u2", name: "Secret Name", handle: "sekarayu", country: "ID", private: true },
    ]);

    render(<HomeUserSearch />);
    fireEvent.click(screen.getByRole("button", { name: "Cari penulis" }));
    const input = await screen.findByRole("searchbox", { name: "Cari penulis" });
    fireEvent.change(input, { target: { value: "a" } });

    expect(await screen.findByText("Larasati")).toBeTruthy();
    expect(screen.getByText("@larasati_").closest("a")?.getAttribute("href")).toBe(
      "/penulis/larasati_",
    );
    expect(screen.queryByText("Secret Name")).toBeNull();
    expect(screen.getAllByText("@sekarayu").length).toBeGreaterThan(0);
  });
});
