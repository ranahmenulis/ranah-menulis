"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type RefObject,
} from "react";
import { cn } from "@/lib/cn";
import { useNarrowScreen } from "@/lib/use-narrow-screen";
import {
  placeCard,
  scrollDelta,
  spotlightBox,
  spotlightRadius,
  type Arrow,
  type Box,
  type Size,
  type Viewport,
} from "../tour-geometry";
import { isPinned, readSafeInsets, useTourTarget } from "../use-tour-target";

/** Used until the card has been measured (and in tests, which have no layout). */
const FALLBACK: Size = { width: 380, height: 260 };
/** Height of the sticky top bar the highlighted element must not scroll under, without the notch. */
const BAR = { narrow: 52, wide: 56 };

function measureViewport(): Viewport {
  return {
    width: window.innerWidth,
    height: window.innerHeight,
    ...readSafeInsets(),
  };
}

function useViewport(): Viewport {
  const [vp, setVp] = useState(measureViewport);
  useEffect(() => {
    const update = () => {
      const next = measureViewport();
      setVp((prev) =>
        prev.width === next.width &&
        prev.height === next.height &&
        prev.safeTop === next.safeTop &&
        prev.safeBottom === next.safeBottom
          ? prev
          : next,
      );
    };
    // Some browsers change the visible height (the address bar sliding away) or settle on the real
    // size late without a resize event, so the size is also checked now and then.
    const poll = setInterval(() => {
      setVp((prev) =>
        prev.width === window.innerWidth && prev.height === window.innerHeight
          ? prev
          : { ...prev, width: window.innerWidth, height: window.innerHeight },
      );
    }, 300);
    update();
    window.addEventListener("resize", update);
    window.visualViewport?.addEventListener("resize", update);
    return () => {
      clearInterval(poll);
      window.removeEventListener("resize", update);
      window.visualViewport?.removeEventListener("resize", update);
    };
  }, []);
  return vp;
}

const ARROW_BORDER: Record<Arrow["side"], string> = {
  top: "border-t border-l",
  bottom: "border-b border-r",
  left: "border-b border-l",
  right: "border-t border-r",
};

function arrowStyle({ side, offset }: Arrow): CSSProperties {
  const along = offset - 6;
  if (side === "top") return { top: -6, left: along };
  if (side === "bottom") return { bottom: -6, left: along };
  if (side === "left") return { left: -6, top: along };
  return { right: -6, top: along };
}

/**
 * Opens the dialog as a modal for as long as the component lives, holds the page still, and gives
 * focus back to where it was. Scrolling is held because the highlight follows the target, so a
 * scroll would only lose it; the card itself may still scroll.
 */
function useModal(
  dialog: RefObject<HTMLDialogElement | null>,
  card: RefObject<HTMLDivElement | null>,
) {
  useEffect(() => {
    const node = dialog.current;
    if (!node) return;
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    if (!node.open) node.showModal();
    const hold = (event: Event) => {
      if (!card.current?.contains(event.target as Node)) event.preventDefault();
    };
    node.addEventListener("wheel", hold, { passive: false });
    node.addEventListener("touchmove", hold, { passive: false });
    return () => {
      node.removeEventListener("wheel", hold);
      node.removeEventListener("touchmove", hold);
      if (node.open) node.close();
      if (opener?.isConnected) opener.focus();
    };
  }, [dialog, card]);
}

/** The card's content size, null until it has been measured (and always null without layout). */
function useContentSize(content: RefObject<HTMLDivElement | null>): Size | null {
  const [size, setSize] = useState<Size | null>(null);
  useEffect(() => {
    const node = content.current;
    if (!node || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => {
      const next = { width: node.offsetWidth, height: node.offsetHeight };
      setSize((prev) =>
        prev && prev.width === next.width && prev.height === next.height ? prev : next,
      );
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [content]);
  return size;
}

const DOCK_CLASS: Record<"float" | "center" | "bottom" | "top", string> = {
  float: "w-[min(23.75rem,calc(100vw-2rem))] rounded-2xl",
  center: "w-[min(23.75rem,calc(100vw-2rem))] rounded-2xl",
  bottom: "w-full rounded-t-2xl rounded-b-none border-x-0 border-b-0",
  top: "w-full rounded-t-none rounded-b-2xl border-x-0 border-t-0",
};

/** The cut-out: around the target, or a point in the middle (the whole screen dimmed) without one. */
function holeStyle(spot: Box | null, lit: Box | null, radius: number, vp: Viewport): CSSProperties {
  if (!lit) {
    return { top: vp.height / 2, left: vp.width / 2, width: 0, height: 0, borderRadius: 0 };
  }
  const r = spotlightRadius(radius, lit);
  // A target cut off above the card goes on beneath it: square bottom corners say so.
  const clipped = spot !== null && lit.height < spot.height;
  return {
    top: lit.top,
    left: lit.left,
    width: lit.width,
    height: lit.height,
    borderRadius: clipped ? `${r}px ${r}px 0 0` : r,
  };
}

type Props = {
  /** `data-tour` name of the element to light up, or null for a step shown in the middle. */
  target: string | null;
  titleId: string;
  descId: string;
  /** Escape: the caller decides what leaving means. */
  onEscape: () => void;
  children: ReactNode;
};

/**
 * The stage of a spotlight tour: a full-screen native modal that dims the page except a cut-out
 * around the target, with the step card beside it (wide screens) or as a sheet (phones). The
 * dimming is the cut-out's own giant shadow, so the hole can glide from one target to the next.
 * Focus is trapped and the page behind is inert because it is a real `<dialog>`; scrolling is held
 * still, and the target is read-only while the tour runs. A step whose target is missing or hidden
 * is simply shown in the middle.
 */
export function TourOverlay({ target, titleId, descId, onEscape, children }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const narrow = useNarrowScreen();
  const vp = useViewport();
  const { el, box, radius } = useTourTarget(target);
  const [armed, setArmed] = useState(false);

  useModal(dialog, cardRef);
  const size = useContentSize(content);

  // The card slides between steps, but it must not slide in from the corner the first time.
  const ready = size !== null;
  useEffect(() => {
    if (!ready) return;
    const frame = requestAnimationFrame(() => setArmed(true));
    return () => cancelAnimationFrame(frame);
  }, [ready]);

  // Bring a target that is off screen (or under the sticky bar, or behind the sheet) into view.
  const cardHeight = size?.height ?? 0;
  const cardWidth = size?.width ?? FALLBACK.width;
  const guard = (narrow ? BAR.narrow : BAR.wide) + vp.safeTop + 12;
  useEffect(() => {
    if (!el || !cardHeight || isPinned(el)) return;
    const dy = scrollDelta(el.getBoundingClientRect(), vp, {
      narrow,
      cardWidth,
      cardHeight,
      guard,
    });
    if (Math.abs(dy) > 1) window.scrollBy({ top: dy, behavior: "instant" });
  }, [el, cardWidth, cardHeight, narrow, vp, guard]);

  const spot = box ? spotlightBox(box, vp) : null;
  const place = placeCard(spot, size ?? FALLBACK, vp, narrow);

  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      aria-describedby={descId}
      onCancel={(event) => {
        event.preventDefault();
        onEscape();
      }}
      className={cn(
        "m-0 h-dvh max-h-none w-dvw max-w-none overflow-clip border-0 bg-transparent p-0 text-ink",
        "opacity-0 transition-[opacity,display,overlay] transition-discrete duration-200 ease-out",
        "backdrop:bg-transparent open:opacity-100 starting:open:opacity-0",
        "motion-reduce:transition-none",
      )}
    >
      <div
        aria-hidden
        className={cn(
          "pointer-events-none absolute shadow-[0_0_0_9999px_rgb(0_0_0/0.58)]",
          "transition-[top,left,width,height,border-radius] duration-300 ease-(--ease-out) motion-reduce:transition-none",
        )}
        style={holeStyle(spot, place.lit, radius, vp)}
      >
        <span
          className={cn(
            "absolute inset-0 rounded-[inherit] ring-2 ring-white/90 transition-opacity duration-200",
            place.lit ? "opacity-100" : "opacity-0",
          )}
        />
      </div>

      <div
        ref={cardRef}
        className={cn(
          "absolute top-0 left-0 border border-line bg-surface shadow-float",
          DOCK_CLASS[place.dock],
          ready ? "opacity-100" : "opacity-0",
          armed &&
            "transition-[translate,opacity] duration-300 ease-(--ease-out) motion-reduce:transition-none",
        )}
        style={{
          translate: `${Math.round(place.x)}px ${Math.round(place.y)}px`,
          paddingBottom: place.dock === "bottom" ? vp.safeBottom : undefined,
          paddingTop: place.dock === "top" ? vp.safeTop : undefined,
        }}
      >
        {place.arrow && (
          <span
            aria-hidden
            className={cn(
              "absolute size-3 rotate-45 border-line bg-surface",
              ARROW_BORDER[place.arrow.side],
            )}
            style={arrowStyle(place.arrow)}
          />
        )}
        <div ref={content}>{children}</div>
      </div>
    </dialog>
  );
}
