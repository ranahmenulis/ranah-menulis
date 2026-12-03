"use client";

import { useEffect, useState } from "react";
import type { Box, Viewport } from "./tour-geometry";

export type TourTarget = {
  el: HTMLElement | null;
  /** The element's box in viewport coordinates, as the browser reports it. */
  box: Box | null;
  /** The element's own corner radius in px. */
  radius: number;
};

const NONE: TourTarget = { el: null, box: null, radius: 0 };
const POLL_MS = 250;

/** Whether the element can be seen: not `display: none`, not hidden by a cached page, has a size. */
function isShown(el: HTMLElement): boolean {
  if (!el.isConnected) return false;
  if (
    typeof el.checkVisibility === "function" &&
    !el.checkVisibility({ visibilityProperty: true })
  ) {
    return false;
  }
  const r = el.getBoundingClientRect();
  return r.width > 0 && r.height > 0;
}

/**
 * The first visible element with this name. The same name may sit on several elements (the Tulis
 * button on a wide screen, the pencil on a phone; a tile in every row), and Next keeps earlier pages
 * mounted but hidden, so "visible" decides, in document order.
 */
export function findTarget(name: string): HTMLElement | null {
  const all = document.querySelectorAll<HTMLElement>(`[data-tour="${name}"]`);
  for (const el of all) if (isShown(el)) return el;
  return null;
}

/** Fixed or sticky elements stay where they are while the page scrolls, so scrolling cannot reveal them. */
export function isPinned(el: HTMLElement): boolean {
  for (
    let node: HTMLElement | null = el;
    node && node !== document.body;
    node = node.parentElement
  ) {
    const position = getComputedStyle(node).position;
    if (position === "fixed" || position === "sticky") return true;
  }
  return false;
}

function sameBox(a: Box | null, b: Box | null): boolean {
  if (a === b) return true;
  if (!a || !b) return false;
  return (
    Math.round(a.top) === Math.round(b.top) &&
    Math.round(a.left) === Math.round(b.left) &&
    Math.round(a.width) === Math.round(b.width) &&
    Math.round(a.height) === Math.round(b.height)
  );
}

/**
 * Finds the element a tour step points at and follows it: scrolling, resizing, layout changes, and
 * a target that appears late (data still loading) or goes away. Without a name, or when nothing
 * visible matches, `box` is null and the step is shown in the middle.
 */
export function useTourTarget(name: string | null): TourTarget {
  const [found, setFound] = useState<TourTarget>(NONE);

  useEffect(() => {
    if (!name) return;
    let current: HTMLElement | null = null;
    let frame = 0;

    const read = () => {
      frame = 0;
      if (!current || !isShown(current)) current = findTarget(name);
      const box = current ? toBox(current.getBoundingClientRect()) : null;
      const radius = current ? parseFloat(getComputedStyle(current).borderTopLeftRadius) || 0 : 0;
      setFound((prev) =>
        prev.el === current && prev.radius === radius && sameBox(prev.box, box)
          ? prev
          : { el: current, box, radius },
      );
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };

    schedule();
    const poll = setInterval(schedule, POLL_MS);
    window.addEventListener("scroll", schedule, { capture: true, passive: true });
    window.addEventListener("resize", schedule);
    window.visualViewport?.addEventListener("resize", schedule);
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(schedule);
    observer?.observe(document.documentElement);
    return () => {
      clearInterval(poll);
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule, { capture: true });
      window.removeEventListener("resize", schedule);
      window.visualViewport?.removeEventListener("resize", schedule);
      observer?.disconnect();
    };
  }, [name]);

  // A step without a target must drop the previous highlight at once, not on the next frame.
  return name ? found : NONE;
}

function toBox(r: DOMRect): Box {
  return { top: r.top, left: r.left, width: r.width, height: r.height };
}

/** Notch and bottom-bar insets, resolved by the browser from the CSS `env()` values. */
export function readSafeInsets(): Pick<Viewport, "safeTop" | "safeBottom"> {
  const probe = document.createElement("div");
  probe.setAttribute("aria-hidden", "true");
  probe.style.cssText =
    "position:fixed;visibility:hidden;pointer-events:none;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)";
  document.body.appendChild(probe);
  const style = getComputedStyle(probe);
  const safeTop = parseFloat(style.paddingTop) || 0;
  const safeBottom = parseFloat(style.paddingBottom) || 0;
  probe.remove();
  return { safeTop, safeBottom };
}
