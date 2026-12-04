"use client";

import { useEffect, useState } from "react";

/**
 * True while the page is scrolled past `after` pixels and the last real movement was downward, so a
 * floating control can shrink out of the way while someone reads and come back as soon as they
 * scroll up or return to the top. Small jitters (under 6px) change nothing.
 */
export function useScrollCollapse(after = 160): boolean {
  const [collapsed, setCollapsed] = useState(false);
  useEffect(() => {
    const container = document.querySelector<HTMLElement>("[data-app-scroll]");
    const readY = (target?: EventTarget | null) => {
      if (target === container && container) return container.scrollTop;
      if (target === window) return window.scrollY;
      return container && container.scrollTop > 0 ? container.scrollTop : window.scrollY;
    };
    let last = readY();
    let activeTarget: EventTarget | null = null;
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = readY(activeTarget);
      const dy = y - last;
      if (y < after) setCollapsed(false);
      else if (dy > 6) setCollapsed(true);
      else if (dy < -6) setCollapsed(false);
      if (Math.abs(dy) > 6 || y < after) last = y;
    };
    const onScroll = (event: Event) => {
      activeTarget = event.currentTarget;
      if (!frame) frame = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    container?.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      container?.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [after]);
  return collapsed;
}
