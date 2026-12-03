import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TourDialog } from "@/features/tour/components/tour-dialog";
import { dictionaries } from "@/lib/i18n/dictionaries";
import { installDialogShim } from "@/test/dialog-shim";

installDialogShim();
afterEach(cleanup);

const steps = dictionaries.id.tour.items.streak.steps;

describe("TourDialog", () => {
  it("starts on the first step with progress and no way back", () => {
    render(<TourDialog id="streak" onDone={vi.fn()} />);
    expect(screen.getByRole("dialog", { name: steps[0].title })).toBeTruthy();
    expect(screen.getByText(`1/${steps.length}`)).toBeTruthy();
    expect((screen.getByRole("button", { name: "Kembali" }) as HTMLButtonElement).disabled).toBe(
      true,
    );
    expect(screen.getByRole("button", { name: "Lanjut" })).toBeTruthy();
  });

  it("moves forward and back, and the last step finishes the tour", () => {
    const onDone = vi.fn();
    render(<TourDialog id="streak" onDone={onDone} />);
    fireEvent.click(screen.getByRole("button", { name: "Lanjut" }));
    expect(screen.getByRole("dialog", { name: steps[1].title })).toBeTruthy();
    expect(screen.getByText(`2/${steps.length}`)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Kembali" }));
    expect(screen.getByRole("dialog", { name: steps[0].title })).toBeTruthy();

    for (let i = 0; i < steps.length - 1; i++) {
      fireEvent.click(screen.getByRole("button", { name: "Lanjut" }));
    }
    expect(screen.queryByRole("button", { name: "Lanjut" })).toBeNull();
    expect(onDone).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Selesai" }));
    expect(onDone).toHaveBeenCalledWith("completed");
  });

  it("counts Skip and Escape as skipped", () => {
    const onDone = vi.fn();
    const { unmount } = render(<TourDialog id="streak" onDone={onDone} />);
    fireEvent.click(screen.getByRole("button", { name: "Lewati" }));
    expect(onDone).toHaveBeenLastCalledWith("skipped");
    unmount();

    render(<TourDialog id="streak" onDone={onDone} />);
    fireEvent(screen.getByRole("dialog"), new Event("cancel", { cancelable: true }));
    expect(onDone).toHaveBeenLastCalledWith("skipped");
    expect(onDone).toHaveBeenCalledTimes(2);
  });

  it("keeps focus on the primary button across steps", () => {
    render(<TourDialog id="streak" onDone={vi.fn()} />);
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Lanjut" }));
    fireEvent.click(screen.getByRole("button", { name: "Lanjut" }));
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Lanjut" }));
  });

  it("announces each step to screen readers", () => {
    render(<TourDialog id="streak" onDone={vi.fn()} />);
    const live = document.querySelector("[aria-live=polite]");
    expect(live?.textContent).toBe(`Langkah 1 dari ${steps.length}: ${steps[0].title}`);
  });
});
