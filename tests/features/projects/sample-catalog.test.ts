import { cleanup, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { enableSampleContent } from "@/features/community/sample-content";
import { projectFixtures } from "@/features/projects/fixtures/all-projects";
import { mergeCatalog, useCatalog } from "@/features/projects/use-catalog";

afterEach(() => {
  cleanup();
  enableSampleContent();
});

describe("Projects catalog without sample projects (FB-0212-05)", () => {
  it("returns an empty catalog when test samples are off and no real projects exist", () => {
    enableSampleContent(false);
    expect(mergeCatalog([])).toEqual([]);
    const { result } = renderHook(() => useCatalog());
    expect(result.current).toEqual([]);
  });

  it("still returns Organizer-created projects when test samples are off", () => {
    enableSampleContent(false);
    const custom = { ...projectFixtures[0], slug: "proyek-asli-rm", title: "Proyek Asli RM" };
    expect(mergeCatalog([custom])).toEqual([custom]);
  });

  it("still includes sample projects while tests turn them on", () => {
    const { result } = renderHook(() => useCatalog());
    expect(result.current.length).toBeGreaterThan(0);
  });
});
