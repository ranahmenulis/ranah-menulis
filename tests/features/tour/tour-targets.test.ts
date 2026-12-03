import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { dictionaries } from "@/lib/i18n/dictionaries";
import { TOUR_TARGETS } from "@/features/tour/tour-targets";
import { TOUR_IDS } from "@/features/tour/tour-state";

/** Every `.tsx` file under `dir`, so a renamed element cannot silently stop being highlighted. */
function sources(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? sources(path) : path.endsWith(".tsx") ? [path] : [];
  });
}

const code = sources(join(process.cwd(), "src")).map((file) => readFileSync(file, "utf8"));

/** `data-tour="x"` on an element, or the `tour="x"` prop of Tabs, Section and StickyChipBar. */
function declared(name: string): boolean {
  const attribute = new RegExp(`\\b(?:data-)?tour="${name}"`);
  return code.some((text) => attribute.test(text));
}

describe("tour targets", () => {
  it("has one entry per step of every tour, in both languages", () => {
    for (const id of TOUR_IDS) {
      expect(TOUR_TARGETS[id].length, id).toBe(dictionaries.id.tour.items[id].steps.length);
      expect(TOUR_TARGETS[id].length, id).toBe(dictionaries.en.tour.items[id].steps.length);
    }
  });

  it("only names elements that exist in the source", () => {
    const names = new Set(Object.values(TOUR_TARGETS).flatMap((steps) => steps.filter(Boolean)));
    const missing = [...names].filter((name) => !declared(name as string));
    expect(missing).toEqual([]);
  });

  it("points at something on most steps, so the spotlight is the rule and the middle the exception", () => {
    const all = Object.values(TOUR_TARGETS).flat();
    const pointed = all.filter(Boolean).length;
    expect(pointed / all.length).toBeGreaterThan(0.8);
  });
});
