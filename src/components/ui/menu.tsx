"use client";

import { DotsThree } from "@phosphor-icons/react/dist/ssr";
import Link from "next/link";
import {
  useCallback,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { useHydrated } from "@/features/account/hooks/use-hydrated";
import { cn } from "@/lib/cn";
import { useDismiss } from "@/lib/use-dismiss";
import { useNarrowScreen } from "@/lib/use-narrow-screen";
import { useT } from "@/lib/i18n/provider";
import { Button } from "./button";
import { IconButton } from "./icon-button";

export type MenuEntry =
  | {
      type?: "item";
      id: string;
      label: string;
      icon?: ReactNode;
      /** Small muted text on the right, e.g. "Bisa dipulihkan". */
      hint?: string;
      /** Optional link destination; renders as a Next.js Link when enabled. */
      href?: string;
      onSelect?: () => void;
      /** Not available yet; stays visible so the menu keeps its final shape. */
      disabled?: boolean;
      /** Only for actions that cannot be undone. Everything else stays ink (DESIGN.md 4.1). */
      danger?: boolean;
      /** Shown only in the small-screen sheet (e.g. controls that do not fit the narrow bar). */
      mobileOnly?: boolean;
    }
  | { type: "separator"; id: string; mobileOnly?: boolean };

type MenuProps = {
  items: MenuEntry[];
  /** Accessible name of the trigger and of the menu. */
  label: string;
  icon?: ReactNode;
  className?: string;
};

/**
 * "⋯" menu. md and up: a popover under the trigger, scaling from the trigger corner. Below md: a
 * bottom sheet over a scrim, with 48px rows. Arrow keys move, Home/End jump, Escape closes.
 */
export function Menu({ items, label, icon, className }: MenuProps) {
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState<{ top: number; right: number; upward: boolean } | null>(
    null,
  );
  const wrapRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const id = useId();
  const sheetRef = useRef<HTMLDivElement>(null);
  const { close: closeLabel } = useT().common;
  const hydrated = useHydrated();
  // On a phone the scrim and sheet live in <body>; on desktop the popover also portals to <body>
  // with fixed coordinates so ancestor `overflow-hidden` cards (e.g. FeedItem) never clip it.
  const narrow = useNarrowScreen();

  const close = useCallback((returnFocus: boolean) => {
    setOpen(false);
    if (returnFocus) triggerRef.current?.focus();
  }, []);

  useDismiss(open, (reason) => close(reason === "escape"), [wrapRef, sheetRef]);

  useLayoutEffect(() => {
    if (!open || narrow || !hydrated) return;
    function updatePosition() {
      const trigger = triggerRef.current;
      const panel = panelRef.current;
      if (!trigger) return;
      const rect = trigger.getBoundingClientRect();
      const panelHeight = panel?.offsetHeight ?? 0;
      const spaceBelow = window.innerHeight - rect.bottom - 12;
      const spaceAbove = rect.top - 12;
      const upward = panelHeight > 0 && spaceBelow < panelHeight && spaceAbove > spaceBelow;
      const top = upward ? Math.max(8, rect.top - panelHeight - 4) : rect.bottom + 4;
      const right = Math.max(8, window.innerWidth - rect.right);
      setCoords({ top, right, upward });
    }
    updatePosition();
    window.addEventListener("scroll", updatePosition, { capture: true, passive: true });
    window.addEventListener("resize", updatePosition, { passive: true });
    return () => {
      window.removeEventListener("scroll", updatePosition, true);
      window.removeEventListener("resize", updatePosition);
    };
  }, [open, narrow, hydrated]);

  function visibleItems() {
    const nodes = panelRef.current?.querySelectorAll<HTMLElement>(
      '[role="menuitem"]:not([disabled]):not([aria-disabled="true"])',
    );
    return Array.from(nodes ?? []).filter((n) => n.offsetParent !== null);
  }

  function toggle() {
    if (open) return close(false);
    setOpen(true);
    // The panel fades in with a `visibility` transition, and at its very first frame it is still
    // hidden, where focus() does nothing. Wait one more frame so keyboard users land on the first item.
    requestAnimationFrame(() => requestAnimationFrame(() => visibleItems()[0]?.focus()));
  }

  function onKeyDown(e: React.KeyboardEvent) {
    const list = visibleItems();
    const index = list.indexOf(document.activeElement as HTMLElement);
    const target =
      e.key === "ArrowDown"
        ? list[(index + 1) % list.length]
        : e.key === "ArrowUp"
          ? list[(index - 1 + list.length) % list.length]
          : e.key === "Home"
            ? list[0]
            : e.key === "End"
              ? list[list.length - 1]
              : null;
    if (e.key === "Tab") return close(false);
    if (!target) return;
    e.preventDefault();
    target.focus();
  }

  const desktopStyle: CSSProperties | undefined =
    !narrow && hydrated && coords ? { top: coords.top, right: coords.right } : undefined;

  const layer = (
    <>
      <div
        aria-hidden={!open}
        onClick={() => close(false)}
        className={cn(
          "fixed inset-0 z-40 bg-black/40 transition-opacity duration-150 md:hidden",
          open ? "opacity-100 duration-200" : "pointer-events-none invisible opacity-0",
        )}
      />

      <div
        ref={panelRef}
        id={id}
        role="menu"
        aria-label={label}
        onKeyDown={onKeyDown}
        style={desktopStyle}
        className={cn(
          "z-50 rounded-t-2xl border border-line bg-surface py-1.5 shadow-float md:rounded-xl",
          "transition-[opacity,translate,scale,visibility] duration-100 ease-out",
          // Small screens: bottom sheet.
          "fixed inset-x-0 bottom-0 border-x-0 border-b-0 px-4 pt-3 pb-[calc(1rem+env(safe-area-inset-bottom))]",
          // md+: fixed popover portaled to <body>, aligned to the trigger's right edge.
          hydrated
            ? "md:fixed md:inset-x-auto md:bottom-auto md:w-max md:max-w-80 md:min-w-60"
            : "md:absolute md:inset-x-auto md:top-[calc(100%+4px)] md:right-0 md:bottom-auto md:w-max md:max-w-80 md:min-w-60",
          coords?.upward ? "md:origin-bottom-right" : "md:origin-top-right",
          "md:border md:p-0 md:py-1.5",
          open
            ? "visible translate-y-0 opacity-100 duration-200 md:scale-100"
            : "invisible translate-y-full opacity-0 max-md:pointer-events-none md:pointer-events-none md:translate-y-0 md:scale-[0.97]",
        )}
      >
        {items.map((entry) => {
          if (entry.type === "separator") {
            return (
              <div
                key={entry.id}
                role="separator"
                className={cn("my-1.5 h-px bg-line", entry.mobileOnly && "md:hidden")}
              />
            );
          }
          const itemClass = cn(
            "flex min-h-12 w-full cursor-pointer items-center gap-2.5 px-1 py-2 text-left text-[15px]",
            "hover:bg-subtle focus-visible:bg-subtle md:h-9 md:min-h-0 md:px-3.5 md:py-0 md:text-sm",
            "disabled:cursor-default disabled:opacity-(--opacity-disabled) disabled:hover:bg-transparent",
            entry.danger ? "text-danger" : "text-ink",
            entry.mobileOnly && "md:hidden",
          );
          const content = (
            <>
              {entry.icon && <span className="shrink-0 [&>svg]:size-5">{entry.icon}</span>}
              <span className="min-w-0 flex-1 max-md:leading-snug max-md:whitespace-normal md:truncate">
                {entry.label}
              </span>
              {entry.hint && <span className="shrink-0 text-xs text-ink-muted">{entry.hint}</span>}
            </>
          );
          if (entry.href && !entry.disabled) {
            return (
              <Link
                key={entry.id}
                href={entry.href}
                role="menuitem"
                tabIndex={-1}
                onClick={() => {
                  close(false);
                  entry.onSelect?.();
                }}
                className={cn(itemClass, "no-underline")}
              >
                {content}
              </Link>
            );
          }
          return (
            <button
              key={entry.id}
              type="button"
              role="menuitem"
              tabIndex={-1}
              disabled={entry.disabled}
              onClick={() => {
                close(true);
                entry.onSelect?.();
              }}
              className={itemClass}
            >
              {content}
            </button>
          );
        })}
        <Button variant="secondary" className="mt-3 w-full md:hidden" onClick={() => close(true)}>
          {closeLabel}
        </Button>
      </div>
    </>
  );

  return (
    <div ref={wrapRef} className={cn("relative", className)}>
      <IconButton
        ref={triggerRef}
        label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        onClick={toggle}
      >
        {icon ?? <DotsThree size={20} weight="bold" aria-hidden />}
      </IconButton>
      {hydrated ? createPortal(<div ref={sheetRef}>{layer}</div>, document.body) : layer}
    </div>
  );
}
