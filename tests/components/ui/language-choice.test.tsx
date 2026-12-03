import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { installDialogShim } from "@/test/dialog-shim";

const setLocale = vi.fn<(code: string) => Promise<void>>(async () => {});
vi.mock("@/lib/i18n/actions", () => ({ setLocale: (code: string) => setLocale(code) }));

import { LanguageChoice } from "@/components/ui/language-choice";

installDialogShim();
afterEach(() => {
  cleanup();
  setLocale.mockClear();
});

describe("LanguageChoice", () => {
  it("offers both languages, each in its own words", () => {
    render(<LanguageChoice suggested="id" />);
    expect(screen.getByRole("dialog", { name: /Pilih bahasa/ })).toBeTruthy();
    expect(screen.getByRole("button", { name: /Bahasa Indonesia/ })).toBeTruthy();
    expect(screen.getByRole("button", { name: /English/ })).toBeTruthy();
    expect(screen.getByText("Lanjutkan dalam Bahasa Indonesia")).toBeTruthy();
    expect(screen.getByText("Continue in English")).toBeTruthy();
  });

  it("marks the language of each button for screen readers", () => {
    render(<LanguageChoice suggested="id" />);
    expect(screen.getByRole("button", { name: /Bahasa Indonesia/ }).getAttribute("lang")).toBe(
      "id",
    );
    expect(screen.getByRole("button", { name: /English/ }).getAttribute("lang")).toBe("en");
  });

  it("stores the language that was picked", async () => {
    render(<LanguageChoice suggested="id" />);
    fireEvent.click(screen.getByRole("button", { name: /English/ }));
    await waitFor(() => expect(setLocale).toHaveBeenCalledWith("en"));
    fireEvent.click(screen.getByRole("button", { name: /Bahasa Indonesia/ }));
    await waitFor(() => expect(setLocale).toHaveBeenCalledWith("id"));
  });

  it("cannot be dismissed with Escape", () => {
    render(<LanguageChoice suggested="en" />);
    const dialog = screen.getByRole("dialog");
    const cancel = new Event("cancel", { cancelable: true });
    fireEvent(dialog, cancel);
    expect(cancel.defaultPrevented).toBe(true);
    expect(dialog.hasAttribute("open")).toBe(true);
  });

  it("opens again when the browser closes it without a choice (a first Escape in Chrome)", () => {
    render(<LanguageChoice suggested="en" />);
    const dialog = screen.getByRole("dialog") as HTMLDialogElement;
    dialog.close();
    expect(dialog.hasAttribute("open")).toBe(true);
  });
});
