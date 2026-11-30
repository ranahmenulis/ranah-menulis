import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CommunityFrame } from "@/features/community/components/community-frame";

const pathname = vi.hoisted(() => ({ value: "/jelajahi" }));
vi.mock("next/navigation", () => ({
  usePathname: () => pathname.value,
  useRouter: () => ({ push: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));

beforeEach(() => {
  pathname.value = "/jelajahi";
  sessionStorage.clear();
});
afterEach(cleanup);

const renderFrame = () =>
  render(
    <CommunityFrame>
      <p>isi</p>
    </CommunityFrame>,
  );

describe("CommunityFrame write button", () => {
  it("is a link to the compose page named in full, with the short word beside the icon", () => {
    renderFrame();
    const link = screen.getByRole("link", { name: "Tulis postingan" });
    expect(link.getAttribute("href")).toBe("/tulis");
    expect(link.textContent).toBe("Tulis");
  });

  it("starts open and is round, so the label is not hidden at the top of the page", () => {
    renderFrame();
    const link = screen.getByRole("link", { name: "Tulis postingan" });
    expect(link.getAttribute("data-collapsed")).toBe("false");
    expect(link.className).toContain("rounded-full");
  });

  it("is not offered to a signed-out reader", () => {
    sessionStorage.setItem("rm-viewer", "tamu");
    renderFrame();
    expect(screen.queryByRole("link", { name: "Tulis postingan" })).toBeNull();
  });

  it("shows only on Ruang Kata and hides on Lingkar Menulis and Event", () => {
    pathname.value = "/grup";
    renderFrame();
    expect(screen.queryByRole("link", { name: "Tulis postingan" })).toBeNull();
    cleanup();

    pathname.value = "/event";
    renderFrame();
    expect(screen.queryByRole("link", { name: "Tulis postingan" })).toBeNull();
  });
});
