import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { CommunityEmpty } from "@/features/community/components/community-empty";

afterEach(cleanup);

describe("CommunityEmpty", () => {
  it("is one sentence and one way out, with no picture repeating the hero above it", () => {
    const { container } = render(
      <CommunityEmpty action={<a href="/beranda">Kembali ke Beranda</a>}>
        Belum ada event.
      </CommunityEmpty>,
    );
    expect(screen.getByText("Belum ada event.")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Kembali ke Beranda" })).toBeTruthy();
    expect(container.querySelector("svg, img")).toBeNull();
  });

  it("draws its own card only when asked", () => {
    const { container, rerender } = render(<CommunityEmpty>Kosong.</CommunityEmpty>);
    expect((container.firstElementChild as HTMLElement).className).not.toContain("border");
    rerender(<CommunityEmpty card>Kosong.</CommunityEmpty>);
    expect((container.firstElementChild as HTMLElement).className).toContain("border-line");
  });
});
