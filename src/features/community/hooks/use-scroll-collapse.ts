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
    let last = window.scrollY;
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      const dy = y - last;
      if (y < after) setCollapsed(false);
      else if (dy > 6) setCollapsed(true);
      else if (dy < -6) setCollapsed(false);
      if (Math.abs(dy) > 6 || y < after) last = y;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [after]);
  return collapsed;
}
