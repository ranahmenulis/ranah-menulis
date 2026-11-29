"use client";

import { useEffect } from "react";

/** Never lose a pause: write out pending changes when leaving the tab or the editor. */
export function useFlushOnLeave(flush: () => Promise<void>) {
  useEffect(() => {
    const onHide = () => {
      if (document.visibilityState === "hidden") void flush();
    };
    document.addEventListener("visibilitychange", onHide);
    window.addEventListener("pagehide", flush);
    return () => {
      document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("pagehide", flush);
      void flush();
    };
  }, [flush]);
}
