// Pure placement rules of the spotlight tour: where the highlight sits and where the step card
// goes. No DOM and no clock, so every rule is tested without a layout engine.

export type Box = { top: number; left: number; width: number; height: number };
export type Size = { width: number; height: number };
export type Viewport = {
  width: number;
  height: number;
  /** Notch and bottom bar insets (px), read once from the CSS `env()` values. */
  safeTop: number;
  safeBottom: number;
};

/** Breathing room around the highlighted element. */
export const SPOT_PAD = 8;
/** The highlight never touches the very edge of the screen. */
const EDGE = 4;
/** The floating card keeps this far from the screen edges. */
const MARGIN = 16;
/** Space between the highlight and the floating card (the arrow lives here). */
const GAP = 14;
/** The sheet's one hairline edge (the border toward the page). */
const SHEET_BORDER = 1;
/** The arrow stays this far from the card's corners. */
const ARROW_INSET = 22;

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), Math.max(min, max));

/**
 * The padded, screen-clipped box to light up. An element taller than the screen is cut to what can
 * be seen; one that is entirely off screen (a chip scrolled out of its row) gives null, and the
 * step is shown in the middle like one without a target.
 */
export function spotlightBox(rect: Box, vp: Viewport, pad = SPOT_PAD): Box | null {
  const left = Math.max(EDGE, rect.left - pad);
  const top = Math.max(EDGE, rect.top - pad);
  const right = Math.min(vp.width - EDGE, rect.left + rect.width + pad);
  const bottom = Math.min(vp.height - EDGE, rect.top + rect.height + pad);
  if (right <= left || bottom <= top) return null;
  return { left, top, width: right - left, height: bottom - top };
}

/** Corner radius for the highlight: the element's own radius plus the padding, never a pill wider than the box. */
export function spotlightRadius(radius: number, box: Box, pad = SPOT_PAD): number {
  return Math.min(Math.max(radius, 0) + pad, Math.min(box.width, box.height) / 2);
}

export type Arrow = {
  /** The card edge the arrow sits on. */
  side: "top" | "bottom" | "left" | "right";
  /** Distance along that edge from the card's start (left or top). */
  offset: number;
};

export type Placement = {
  /** Top-left corner of the card (a sheet spans the full width, so x is 0). */
  x: number;
  y: number;
  /** "float" is a card beside the target; "bottom" and "top" are phone sheets; "center" has no target. */
  dock: "float" | "bottom" | "top" | "center";
  arrow: Arrow | null;
  /**
   * The box to light up. The target's own box, except when the card has to sit over a target too
   * big to leave room: then only the part above the card is lit, so the card never hides what
   * the step is about.
   */
  lit: Box | null;
  /** Height the sheet takes including the safe-area padding (phones only). */
  sheetHeight: number;
};

/** Smallest lit box worth showing after the card took its share. */
const MIN_LIT = 48;

/** The part of `spot` above `limit`, or all of it when that part would be a sliver. */
function litAbove(spot: Box, limit: number): Box {
  if (spot.top + spot.height <= limit) return spot;
  const height = limit - spot.top;
  return height >= MIN_LIT ? { ...spot, height } : spot;
}

/**
 * Where the step card goes. `card` is the content size, without safe-area padding.
 * Wide screens: a card below the target, else above, else beside it, else pinned to the bottom edge
 * (over the target, for one too tall to leave room). Phones: always a full-width sheet, at the
 * bottom unless the target sits there, then at the top.
 */
export function placeCard(spot: Box | null, card: Size, vp: Viewport, narrow: boolean): Placement {
  if (narrow) return placeSheet(spot, card, vp);
  const W = card.width;
  const H = card.height;
  if (!spot) {
    return {
      x: (vp.width - W) / 2,
      y: (vp.height - H) / 2,
      dock: "center",
      arrow: null,
      lit: null,
      sheetHeight: H,
    };
  }
  const cx = spot.left + spot.width / 2;
  const cy = spot.top + spot.height / 2;
  const right = spot.left + spot.width;
  const bottom = spot.top + spot.height;
  const x = clamp(cx - W / 2, MARGIN, vp.width - MARGIN - W);
  const y = clamp(cy - H / 2, MARGIN, vp.height - MARGIN - H);
  const place = (px: number, py: number, arrow: Arrow | null): Placement => ({
    x: px,
    y: py,
    dock: "float",
    arrow,
    lit: arrow ? spot : litAbove(spot, py - GAP),
    sheetHeight: H,
  });

  if (vp.height - MARGIN - (bottom + GAP) >= H) {
    return place(x, bottom + GAP, {
      side: "top",
      offset: clamp(cx - x, ARROW_INSET, W - ARROW_INSET),
    });
  }
  if (spot.top - GAP - MARGIN >= H) {
    return place(x, spot.top - GAP - H, {
      side: "bottom",
      offset: clamp(cx - x, ARROW_INSET, W - ARROW_INSET),
    });
  }
  if (vp.width - MARGIN - (right + GAP) >= W) {
    return place(right + GAP, y, {
      side: "left",
      offset: clamp(cy - y, ARROW_INSET, H - ARROW_INSET),
    });
  }
  if (spot.left - GAP - MARGIN >= W) {
    return place(spot.left - GAP - W, y, {
      side: "right",
      offset: clamp(cy - y, ARROW_INSET, H - ARROW_INSET),
    });
  }
  return place(x, vp.height - MARGIN - H, null);
}

function placeSheet(spot: Box | null, card: Size, vp: Viewport): Placement {
  const bottomH = card.height + vp.safeBottom + SHEET_BORDER;
  const topH = card.height + vp.safeTop + SHEET_BORDER;
  const y = vp.height - bottomH;
  const atBottom: Placement = {
    x: 0,
    y,
    dock: "bottom",
    arrow: null,
    lit: spot && litAbove(spot, y - GAP),
    sheetHeight: bottomH,
  };
  if (!spot) return atBottom;
  if (spot.top + spot.height + GAP <= y) return atBottom;
  if (spot.top - GAP >= topH) {
    return { x: 0, y: 0, dock: "top", arrow: null, lit: spot, sheetHeight: topH };
  }
  return atBottom;
}

/**
 * How far the page must scroll (positive = down) so the target can be seen with its step card.
 * 0 when it is already well placed, so nothing moves needlessly. `guard` is the height of the
 * sticky bar the target must not hide under.
 *
 * Phones: the target goes in the free zone above the bottom sheet. Wide screens: the target must
 * leave room for the card below, above, or beside it; when it is fully visible but crowds the card
 * out, and target plus card would fit the screen, its top goes to the top of the screen so the
 * card lands below it. A target too big for that is left to the lit-part-above-the-card rule.
 */
export function scrollDelta(
  rect: Box,
  vp: Viewport,
  o: { narrow: boolean; cardWidth: number; cardHeight: number; guard: number },
): number {
  const top = o.guard;
  const rectBottom = rect.top + rect.height;
  if (o.narrow) {
    const bottom = vp.height - (o.cardHeight + vp.safeBottom + GAP);
    const zone = bottom - top;
    if (rect.top >= top && rectBottom <= bottom) return 0;
    if (rect.height > zone) return rect.top - top;
    return rect.top + rect.height / 2 - (top + zone / 2);
  }
  const bottom = vp.height - MARGIN;
  const inView = rect.top >= top && rectBottom <= bottom;
  const right = rect.left + rect.width;
  const roomBelow = bottom - (rectBottom + SPOT_PAD + GAP) >= o.cardHeight;
  const roomAbove = rect.top - SPOT_PAD - GAP - o.cardHeight >= top;
  const roomBeside =
    vp.width - MARGIN - (right + SPOT_PAD + GAP) >= o.cardWidth ||
    rect.left - SPOT_PAD - GAP - MARGIN >= o.cardWidth;
  const fits = rect.height + SPOT_PAD + GAP + o.cardHeight <= bottom - top;
  if (inView && (roomBelow || roomAbove || roomBeside || !fits)) return 0;
  return rect.top - top;
}
