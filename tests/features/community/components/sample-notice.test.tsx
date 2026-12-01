import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { recentLabel, SampleNotice } from "@/features/community/components/sample-notice";
import { isSamplePost } from "@/features/community/post-model";

afterEach(cleanup);

const SAMPLE_ID = "toples-kerupuk";
const REAL_ID = "5d83e0f7-5c93-4964-a84b-34ad51866ae6";
const labels = { recent: "new in 7 days", recentSample: "in 7 days, some are examples" };

describe("isSamplePost", () => {
  it("tells built-in example writing from real posts", () => {
    expect(isSamplePost(SAMPLE_ID)).toBe(true);
    expect(isSamplePost(REAL_ID)).toBe(false);
  });
});

describe("SampleNotice", () => {
  it("shows when the list holds example writing", () => {
    render(<SampleNotice posts={[{ id: REAL_ID }, { id: SAMPLE_ID }]}>Contoh</SampleNotice>);
    expect(screen.getByText("Contoh")).toBeTruthy();
  });

  it("draws nothing for real posts only, an empty list, or when hidden", () => {
    const { rerender, container } = render(
      <SampleNotice posts={[{ id: REAL_ID }]}>Contoh</SampleNotice>,
    );
    expect(container.textContent).toBe("");
    rerender(<SampleNotice posts={[]}>Contoh</SampleNotice>);
    expect(container.textContent).toBe("");
    rerender(
      <SampleNotice posts={[{ id: SAMPLE_ID }]} hidden>
        Contoh
      </SampleNotice>,
    );
    expect(container.textContent).toBe("");
  });
});

describe("recentLabel", () => {
  it("admits examples in the hero count only while some are listed", () => {
    expect(recentLabel([{ id: SAMPLE_ID }], labels)).toBe(labels.recentSample);
    expect(recentLabel([{ id: REAL_ID }], labels)).toBe(labels.recent);
  });
});
