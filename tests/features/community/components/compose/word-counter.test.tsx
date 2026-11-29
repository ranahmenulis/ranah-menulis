import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { WordCounter } from "@/features/community/components/compose/word-counter";

afterEach(cleanup);

describe("WordCounter ring", () => {
  it("shows the count, the limit and how many words are left", () => {
    render(<WordCounter words={19} />);
    const status = screen.getByRole("status");
    expect(status.textContent).toContain("19");
    expect(status.textContent).toContain("/ 500 kata");
    expect(status.textContent).toContain("481 kata lagi");
  });

  it("draws the ring as the share of the limit and starts empty at zero words", () => {
    const { container, rerender } = render(<WordCounter words={0} />);
    const arc = () => container.querySelectorAll("circle")[1];
    expect(arc().getAttribute("stroke-dashoffset")).toBe("1");
    rerender(<WordCounter words={250} />);
    expect(arc().getAttribute("stroke-dashoffset")).toBe("0.5");
    expect(arc().getAttribute("stroke")).toBe("var(--accent)");
  });

  it("turns red past the limit, closes the ring and explains, without cutting text", () => {
    const { container } = render(<WordCounter words={539} />);
    const arc = container.querySelectorAll("circle")[1];
    expect(arc.getAttribute("stroke")).toBe("var(--danger)");
    expect(arc.getAttribute("stroke-dashoffset")).toBe("0");
    const status = screen.getByRole("status");
    expect(status.textContent).toContain("Lebih 39 kata dari batas 500");
    expect(status.textContent).not.toContain("kata lagi");
  });

  it("keeps the phone footer short: a small ring, the number and 'lebih N'", () => {
    render(<WordCounter words={510} compact />);
    const status = screen.getByRole("status");
    expect(status.textContent).toContain("510");
    expect(status.textContent).toContain("lebih 10");
    expect(status.textContent).not.toContain("Kurangi");
  });
});
