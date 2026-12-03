import { describe, expect, it } from "vitest";
import { eventOf } from "@/features/notifications/notification-category";
import { streakNotifications } from "@/features/notifications/streak-notifications";
import { allowsInApp, DEFAULT_NOTIFICATION_PREFS } from "@/features/notifications/preferences";

describe("streakNotifications (FB-0312-21)", () => {
  const base = {
    status: "ready" as const,
    today: "2026-12-03",
    nowMs: 1_700_000_000_000,
    target: 500,
    todayWords: 120,
    summary: { current: 0, longest: null, last: null },
    lastDocument: null,
  };

  it("returns empty when loading or no target is set", () => {
    expect(streakNotifications({ ...base, status: "loading" })).toEqual([]);
    expect(streakNotifications({ ...base, target: null })).toEqual([]);
  });

  it("emits dailyTargetReminder when todayWords < target and streak is 0", () => {
    const items = streakNotifications(base);
    expect(items).toHaveLength(1);
    expect(items[0].id).toBe("daily-target:2026-12-03");
    expect(items[0].href).toBe("/studio/baru");
    expect(items[0].message).toEqual({
      key: "dailyTargetReminder",
      params: { remaining: "380", target: "500" },
    });
    expect(eventOf(items[0])).toBe("dailyTarget");
  });

  it("emits dailyTargetStreakReminder with lastDocument link when streak > 0", () => {
    const items = streakNotifications({
      ...base,
      summary: { current: 4, longest: null, last: null },
      lastDocument: {
        id: "doc-42",
        title: "Bab 1",
        folderId: null,
        archivedAt: null,
        updatedAt: 1,
        wordCount: 120,
        version: 1,
        tags: [],
      },
    });
    expect(items).toHaveLength(1);
    expect(items[0].href).toBe("/studio/doc-42");
    expect(items[0].message).toEqual({
      key: "dailyTargetStreakReminder",
      params: { remaining: "380", target: "500", days: "4" },
    });
    expect(eventOf(items[0])).toBe("dailyTarget");
  });

  it("emits dailyTargetMet when target is reached and respects streak preference", () => {
    const items = streakNotifications({
      ...base,
      todayWords: 520,
      summary: { current: 5, longest: null, last: null },
    });
    expect(items).toHaveLength(1);
    expect(items[0].id).toBe("streak:met:2026-12-03");
    expect(items[0].href).toBe("/studio/streak");
    expect(items[0].message).toEqual({
      key: "dailyTargetMet",
      params: { target: "500", days: "5" },
    });
    expect(eventOf(items[0])).toBe("streak");
    expect(
      allowsInApp(
        { ...DEFAULT_NOTIFICATION_PREFS, streak: { app: false, email: false } },
        eventOf(items[0]),
      ),
    ).toBe(false);
  });
});
