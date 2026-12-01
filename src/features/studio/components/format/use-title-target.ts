"use client";

import { useSyncExternalStore } from "react";

/**
 * Whether the writer last worked in the document title rather than the body (FB-0112-18), so the
 * alignment buttons can align the title. Only the title field and the editor body change the
 * answer: the toolbar keeps focus where it was (mouse) or takes it briefly (keyboard), and either
 * way the buttons should still act on the place the writer came from.
 */
let inTitle = false;

const TITLE = "[data-studio-title]";
const BODY = ".ProseMirror";

function targetOf(el: Element | null): boolean | null {
  if (!el?.closest) return null;
  if (el.closest(TITLE)) return true;
  if (el.closest(BODY)) return false;
  return null;
}

function subscribe(listener: () => void) {
  inTitle = targetOf(document.activeElement) ?? false;
  const onFocus = (event: FocusEvent) => {
    const next = targetOf(event.target as Element | null);
    if (next === null || next === inTitle) return;
    inTitle = next;
    listener();
  };
  document.addEventListener("focusin", onFocus);
  return () => document.removeEventListener("focusin", onFocus);
}

export function useTitleTarget(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => inTitle,
    () => false,
  );
}
