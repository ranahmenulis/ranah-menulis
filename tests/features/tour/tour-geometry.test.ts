import { describe, expect, it } from "vitest";
import {
  placeCard,
  scrollDelta,
  spotlightBox,
  spotlightRadius,
  type Viewport,
} from "@/features/tour/tour-geometry";

const wide: Viewport = { width: 1280, height: 800, safeTop: 0, safeBottom: 0 };
const phone: Viewport = { width: 390, height: 844, safeTop: 47, safeBottom: 34 };
const card = { width: 380, height: 260 };

describe("spotlightBox", () => {
  it("pads the element on every side", () => {
    expect(spotlightBox({ top: 100, left: 100, width: 200, height: 40 }, wide)).toEqual({
      left: 92,
      top: 92,
      width: 216,
      height: 56,
    });
  });

  it("never touches the very edge of the screen", () => {
    expect(spotlightBox({ top: 0, left: 0, width: 100, height: 40 }, wide)).toEqual({
      left: 4,
      top: 4,
      width: 104,
      height: 44,
    });
  });

  it("cuts an element taller than the screen to what can be seen", () => {
    const box = spotlightBox({ top: 100, left: 100, width: 200, height: 2000 }, wide)!;
    expect(box.top + box.height).toBe(796);
  });

  it("gives null for an element that is entirely off screen", () => {
    expect(spotlightBox({ top: 100, left: 2000, width: 200, height: 40 }, wide)).toBeNull();
    expect(spotlightBox({ top: -500, left: 100, width: 200, height: 40 }, wide)).toBeNull();
  });
});

describe("spotlightRadius", () => {
  it("adds the padding to the element's radius and never exceeds half the box", () => {
    const box = { top: 0, left: 0, width: 200, height: 40 };
    expect(spotlightRadius(8, box)).toBe(16);
    expect(spotlightRadius(9999, box)).toBe(20);
    expect(spotlightRadius(-3, box)).toBe(8);
  });
});

describe("placeCard on a wide screen", () => {
  it("centers the card when there is no target", () => {
    const p = placeCard(null, card, wide, false);
    expect(p).toMatchObject({ x: 450, y: 270, dock: "center", arrow: null, lit: null });
  });

  it("puts the card below the target with an arrow pointing up at it", () => {
    const spot = { left: 100, top: 100, width: 200, height: 40 };
    const p = placeCard(spot, card, wide, false);
    expect(p).toMatchObject({ x: 16, y: 154, dock: "float", lit: spot });
    expect(p.arrow).toEqual({ side: "top", offset: 184 });
  });

  it("goes above when there is no room below", () => {
    const spot = { left: 600, top: 600, width: 200, height: 40 };
    const p = placeCard(spot, card, wide, false);
    expect(p.y).toBe(326);
    expect(p.arrow?.side).toBe("bottom");
  });

  it("goes beside a target that is as tall as the screen", () => {
    const spot = { left: 20, top: 20, width: 200, height: 760 };
    const p = placeCard(spot, card, wide, false);
    expect(p).toMatchObject({ x: 234, y: 270 });
    expect(p.arrow).toEqual({ side: "left", offset: 130 });
  });

  it("keeps the card inside the screen next to a target at the right edge", () => {
    const spot = { left: 1100, top: 100, width: 160, height: 40 };
    const p = placeCard(spot, card, wide, false);
    expect(p.x + card.width).toBeLessThanOrEqual(wide.width - 16);
    expect(p.arrow!.offset).toBeGreaterThan(card.width / 2);
  });

  it("lights only the part above the card when the target leaves no room for it", () => {
    const spot = { left: 20, top: 20, width: 1240, height: 760 };
    const p = placeCard(spot, card, wide, false);
    expect(p.arrow).toBeNull();
    expect(p.y).toBe(524);
    expect(p.lit).toEqual({ ...spot, height: 490 });
  });

  it("keeps the whole target lit when the part left over would be a sliver", () => {
    const spot = { left: 20, top: 500, width: 1240, height: 290 };
    expect(placeCard(spot, card, wide, false).lit).toEqual(spot);
  });
});

describe("placeCard on a phone", () => {
  const sheet = { width: 390, height: 200 };

  it("is a bottom sheet without a target", () => {
    expect(placeCard(null, sheet, phone, true)).toMatchObject({ x: 0, y: 609, dock: "bottom" });
  });

  it("stays at the bottom while the target is above it", () => {
    const spot = { left: 8, top: 100, width: 200, height: 40 };
    const p = placeCard(spot, sheet, phone, true);
    expect(p).toMatchObject({ dock: "bottom", y: 609, lit: spot, arrow: null });
  });

  it("moves to the top when the target sits where the bottom sheet would be", () => {
    const spot = { left: 310, top: 700, width: 72, height: 72 };
    const p = placeCard(spot, sheet, phone, true);
    expect(p).toMatchObject({ dock: "top", y: 0, sheetHeight: 248, lit: spot });
  });

  it("lights only what the bottom sheet leaves visible of a tall target", () => {
    const spot = { left: 8, top: 100, width: 374, height: 600 };
    const p = placeCard(spot, sheet, phone, true);
    expect(p.dock).toBe("bottom");
    expect(p.lit).toEqual({ ...spot, height: 495 });
  });
});

describe("scrollDelta", () => {
  const onPhone = { narrow: true, cardWidth: 390, cardHeight: 200, guard: 80 };
  const onWide = { narrow: false, cardWidth: 380, cardHeight: 262, guard: 68 };

  it("does nothing for a target already in the free zone above the sheet", () => {
    expect(scrollDelta({ top: 100, left: 0, width: 300, height: 40 }, phone, onPhone)).toBe(0);
  });

  it("centers a phone target that is below or above the free zone", () => {
    expect(scrollDelta({ top: 700, left: 0, width: 300, height: 40 }, phone, onPhone)).toBe(382);
    expect(scrollDelta({ top: 20, left: 0, width: 300, height: 40 }, phone, onPhone)).toBe(-298);
  });

  it("aligns the top of a phone target taller than the free zone", () => {
    expect(scrollDelta({ top: 300, left: 0, width: 300, height: 600 }, phone, onPhone)).toBe(220);
  });

  it("leaves a wide-screen target alone when the card has room", () => {
    expect(scrollDelta({ top: 100, left: 288, width: 200, height: 40 }, wide, onWide)).toBe(0);
  });

  it("brings a crowding target to the top so the card lands below it", () => {
    const rect = { top: 262, left: 288, width: 926, height: 271 };
    expect(scrollDelta(rect, wide, onWide)).toBe(194);
  });

  it("leaves a visible target that is too big for the card alone (the lit part is cut instead)", () => {
    expect(scrollDelta({ top: 100, left: 288, width: 926, height: 650 }, wide, onWide)).toBe(0);
  });

  it("scrolls a wide-screen target that is out of view to just under the sticky bar", () => {
    expect(scrollDelta({ top: 900, left: 288, width: 200, height: 40 }, wide, onWide)).toBe(832);
  });
});
