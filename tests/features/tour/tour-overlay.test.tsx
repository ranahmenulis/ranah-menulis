import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TourDialog } from "@/features/tour/components/tour-dialog";
import { TOUR_TARGETS } from "@/features/tour/tour-targets";
import { installDialogShim } from "@/test/dialog-shim";

installDialogShim();

type Rect = { top: number; left: number; width: number; height: number };

/** jsdom has no layout, so a target gets the box the test says it has. */
function addTarget(name: string, rect: Rect): HTMLElement {
  const el = document.createElement("div");
  el.dataset.tour = name;
  el.getBoundingClientRect = () =>
    ({
      x: rect.left,
      y: rect.top,
      left: rect.left,
      top: rect.top,
      width: rect.width,
      height: rect.height,
      right: rect.left + rect.width,
      bottom: rect.top + rect.height,
      toJSON: () => ({}),
    }) as DOMRect;
  document.body.append(el);
  return el;
}

afterEach(() => {
  cleanup();
  document.body.querySelectorAll("[data-tour]").forEach((el) => el.remove());
});

/** The cut-out is the dialog's first child; the card is the second. */
const hole = () => screen.getByRole("dialog").children[0] as HTMLElement;

describe("TourOverlay through TourDialog", () => {
  const [first, second] = TOUR_TARGETS.streak;

  it("lights up the element the step points at, with padding", async () => {
    addTarget(first!, { top: 100, left: 100, width: 300, height: 80 });
    render(<TourDialog id="streak" onDone={vi.fn()} />);
    await waitFor(() => expect(hole().style.width).toBe("316px"));
    expect(hole().style.top).toBe("92px");
    expect(hole().style.left).toBe("92px");
    expect(hole().style.height).toBe("96px");
  });

  it("follows the next step to its element", async () => {
    addTarget(first!, { top: 100, left: 100, width: 300, height: 80 });
    addTarget(second!, { top: 400, left: 50, width: 200, height: 40 });
    render(<TourDialog id="streak" onDone={vi.fn()} />);
    await waitFor(() => expect(hole().style.top).toBe("92px"));
    fireEvent.click(screen.getByRole("button", { name: "Lanjut" }));
    await waitFor(() => expect(hole().style.top).toBe("392px"));
    expect(hole().style.width).toBe("216px");
  });

  it("shows the step in the middle when its element is not on the page", async () => {
    render(<TourDialog id="streak" onDone={vi.fn()} />);
    await new Promise((resolve) => setTimeout(resolve, 80));
    expect(hole().style.width).toBe("0px");
    expect(hole().style.height).toBe("0px");
    expect(screen.getByRole("dialog", { name: /Streak/ })).toBeTruthy();
  });

  it("ignores an element that is not visible and picks the next one with the same name", async () => {
    addTarget(first!, { top: 0, left: 0, width: 0, height: 0 });
    addTarget(first!, { top: 200, left: 300, width: 100, height: 50 });
    render(<TourDialog id="streak" onDone={vi.fn()} />);
    await waitFor(() => expect(hole().style.width).toBe("116px"));
    expect(hole().style.top).toBe("192px");
  });

  it("drops the highlight when the element goes away", async () => {
    const el = addTarget(first!, { top: 100, left: 100, width: 300, height: 80 });
    render(<TourDialog id="streak" onDone={vi.fn()} />);
    await waitFor(() => expect(hole().style.width).toBe("316px"));
    el.remove();
    await waitFor(() => expect(hole().style.width).toBe("0px"));
  });

  it("does not skip the tour on a click on the dimmed page, only Skip and Escape do", () => {
    const onDone = vi.fn();
    render(<TourDialog id="streak" onDone={onDone} />);
    fireEvent.click(screen.getByRole("dialog"));
    expect(onDone).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Lewati" }));
    expect(onDone).toHaveBeenCalledWith("skipped");
  });

  it("names the dialog by the step title and describes it by the step text", () => {
    render(<TourDialog id="streak" onDone={vi.fn()} />);
    const dialog = screen.getByRole("dialog");
    const title = document.getElementById(dialog.getAttribute("aria-labelledby")!);
    const text = document.getElementById(dialog.getAttribute("aria-describedby")!);
    expect(title?.tagName).toBe("H2");
    expect(text?.textContent?.length).toBeGreaterThan(20);
  });
});
