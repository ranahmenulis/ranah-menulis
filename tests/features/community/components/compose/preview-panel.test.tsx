import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { PreviewPanel } from "@/features/community/components/compose/preview-panel";

afterEach(cleanup);

describe("PreviewPanel", () => {
  it("waits with the board and one sentence while nothing is written", () => {
    const { container } = render(<PreviewPanel title="" blocks={[]} image={null} />);
    expect(screen.getByText("Teks yang kamu pilih atau tulis tampil di sini.")).toBeTruthy();
    expect(container.querySelector("svg")).not.toBeNull();
    expect(screen.queryByText("Tanpa judul")).toBeNull();
  });

  it("shows the post as a reader sees it once there is a title or text", () => {
    const { container } = render(
      <PreviewPanel
        title="Jam lima pagi"
        blocks={[{ type: "paragraph", text: "Pagi itu aku menulis." }]}
        image={null}
      />,
    );
    expect(screen.getByText("Jam lima pagi")).toBeTruthy();
    expect(screen.getByText(/menulis\./)).toBeTruthy();
    expect(container.querySelector("svg")).toBeNull();
  });

  it("names an untitled post instead of showing the board again", () => {
    render(
      <PreviewPanel title="  " blocks={[{ type: "paragraph", text: "Hanya isi." }]} image={null} />,
    );
    expect(screen.getByText("Tanpa judul")).toBeTruthy();
  });
});
