"use client";

import type { ComponentProps, MouseEvent } from "react";
import { ButtonLink } from "@/components/ui/button";

/**
 * Scrolls smoothly (or instantly when reduced motion is preferred) to an in-page `#id` target.
 * Calling `scrollIntoView` explicitly ensures repeat clicks and iOS Safari always scroll even when
 * the URL hash is already set.
 */
export function scrollToHashTarget(href: string): boolean {
  if (!href.startsWith("#") || href.length <= 1) return false;
  const target = document.getElementById(href.slice(1));
  if (!target) return false;
  const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
  target.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  if (window.location.hash !== href) {
    window.history.pushState(null, "", href);
  }
  return true;
}

/** ButtonLink that scrolls reliably to same-page `#id` anchors on all devices. */
export function AnchorButtonLink({
  href,
  onClick,
  ...props
}: ComponentProps<typeof ButtonLink> & { href: string }) {
  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    onClick?.(event);
    if (event.defaultPrevented) return;
    if (scrollToHashTarget(href)) {
      event.preventDefault();
    }
  }

  return <ButtonLink href={href} onClick={handleClick} {...props} />;
}
