import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useScrollCollapse } from "@/features/community/hooks/use-scroll-collapse";

function scrollTo(y: number) {
  Object.defineProperty(window, "scrollY", { configurable: true, value: y });
  act(() => {
    window.dispatchEvent(new Event("scroll"));
  });
}

beforeEach(() => {
  Object.defineProperty(window, "scrollY", { configurable: true, value: 0 });
  // Runs the frame at once. It returns 0 because the callback has already finished by then; a
  // real frame is asynchronous, so the hook's "frame pending" flag is set before it runs.
  vi.stubGlobal("requestAnimationFrame", (cb: FrameRequestCallback) => {
    cb(0);
    return 0;
  });
  vi.stubGlobal("cancelAnimationFrame", () => {});
});
afterEach(() => vi.unstubAllGlobals());

describe("useScrollCollapse", () => {
  it("stays open near the top, however the page moves", () => {
    const { result } = renderHook(() => useScrollCollapse(160));
    scrollTo(100);
    expect(result.current).toBe(false);
  });

  it("collapses when the page is read downward past the threshold", () => {
    const { result } = renderHook(() => useScrollCollapse(160));
    scrollTo(300);
    expect(result.current).toBe(true);
    scrollTo(500);
    expect(result.current).toBe(true);
  });

  it("opens again as soon as the reader scrolls up, and at the top", () => {
    const { result } = renderHook(() => useScrollCollapse(160));
    scrollTo(600);
    expect(result.current).toBe(true);
    scrollTo(560);
    expect(result.current).toBe(false);
    scrollTo(900);
    expect(result.current).toBe(true);
    scrollTo(0);
    expect(result.current).toBe(false);
  });

  it("ignores jitters smaller than a few pixels", () => {
    const { result } = renderHook(() => useScrollCollapse(160));
    scrollTo(400);
    expect(result.current).toBe(true);
    scrollTo(397);
    expect(result.current).toBe(true);
  });

  it("tracks inner [data-app-scroll] container scrolling on mobile layout", () => {
    const scroller = document.createElement("div");
    scroller.setAttribute("data-app-scroll", "");
    document.body.appendChild(scroller);
    try {
      const { result } = renderHook(() => useScrollCollapse(160));
      const scrollContainer = (y: number) => {
        Object.defineProperty(scroller, "scrollTop", { configurable: true, value: y });
        act(() => {
          scroller.dispatchEvent(new Event("scroll"));
        });
      };
      scrollContainer(280);
      expect(result.current).toBe(true);
      scrollContainer(220);
      expect(result.current).toBe(false);
      scrollContainer(400);
      expect(result.current).toBe(true);
      scrollContainer(0);
      expect(result.current).toBe(false);
    } finally {
      scroller.remove();
    }
  });
});
