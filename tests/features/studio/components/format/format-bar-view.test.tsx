import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import {
  FormatBarView,
  type FormatState,
} from "@/features/studio/components/format/format-bar-view";

afterEach(cleanup);

const active: FormatState = {
  style: "p",
  align: "left",
  bold: false,
  italic: false,
  quote: false,
  bullets: false,
  numbers: false,
};

describe("FormatBarView", () => {
  it("shows only font, size, bold, and italic in compact focus mode", () => {
    render(<FormatBarView active={active} compact onCommand={() => {}} />);

    expect(screen.getByLabelText("Font")).toBeTruthy();
    expect(screen.getByLabelText(/Ukuran huruf/)).toBeTruthy();
    expect(screen.getByRole("button", { name: /Tebal/ })).toBeTruthy();
    expect(screen.getByRole("button", { name: /Miring/ })).toBeTruthy();

    expect(screen.queryByLabelText(/Gaya paragraf/)).toBeNull();
    expect(screen.queryByRole("button", { name: /Rata kiri/ })).toBeNull();
    expect(screen.queryByRole("button", { name: /Kutipan/ })).toBeNull();
    expect(screen.queryByRole("button", { name: /Daftar butir/ })).toBeNull();
    expect(screen.queryByRole("button", { name: /Daftar bernomor/ })).toBeNull();
  });
});
