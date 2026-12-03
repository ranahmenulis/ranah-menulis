import { describe, expect, it } from "vitest";
import { dictionaries } from "@/lib/i18n/dictionaries";
import { TOUR_ICONS } from "@/features/tour/tour-icons";
import { TOUR_IDS } from "@/features/tour/tour-state";

describe("tour copy", () => {
  it.each(["id", "en"] as const)("has the same number of steps and icons in %s", (locale) => {
    for (const id of TOUR_IDS) {
      const { steps } = dictionaries[locale].tour.items[id];
      expect(steps.length, id).toBeGreaterThanOrEqual(id === "ecosystem" ? 1 : 3);
      expect(steps.length, id).toBe(TOUR_ICONS[id].length);
      for (const step of steps) {
        expect(step.title.trim(), id).not.toBe("");
        expect(step.body.trim(), id).not.toBe("");
      }
    }
  });

  it("gives both languages the same steps per tour", () => {
    for (const id of TOUR_IDS) {
      expect(dictionaries.en.tour.items[id].steps.length).toBe(
        dictionaries.id.tour.items[id].steps.length,
      );
    }
  });

  it("does not promise a yearly statistics view that the app does not have", () => {
    const text = JSON.stringify(dictionaries.id.tour.items.statistics).toLowerCase();
    expect(text).not.toContain("tahunan");
  });
});
