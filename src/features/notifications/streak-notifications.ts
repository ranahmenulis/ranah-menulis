import type { StreakData } from "@/features/studio/hooks/use-streak-data";
import type { Notification } from "./types";

/**
 * Daily target reminder and streak achievement derived from the writer's Studio streak data
 * (FB-0312-21). Controlled by `dailyTarget` and `streak` in `NotificationPrefs`.
 */
export function streakNotifications(
  streak: Pick<
    StreakData,
    "status" | "today" | "nowMs" | "target" | "todayWords" | "summary" | "lastDocument"
  >,
): Notification[] {
  if (streak.status !== "ready" || streak.target === null || !streak.today) return [];

  const targetHref = streak.lastDocument ? `/studio/${streak.lastDocument.id}` : "/studio/baru";
  const remaining = streak.target - streak.todayWords;

  if (remaining > 0) {
    const currentStreak = streak.summary.current;
    return [
      {
        id: `daily-target:${streak.today}`,
        kind: "community",
        actorId: null,
        others: 0,
        message:
          currentStreak > 0
            ? {
                key: "dailyTargetStreakReminder",
                params: {
                  remaining: String(remaining),
                  target: String(streak.target),
                  days: String(currentStreak),
                },
              }
            : {
                key: "dailyTargetReminder",
                params: {
                  remaining: String(remaining),
                  target: String(streak.target),
                },
              },
        href: targetHref,
        agoMs: 0,
        at: streak.nowMs,
      },
    ];
  }

  return [
    {
      id: `streak:met:${streak.today}`,
      kind: "community",
      actorId: null,
      others: 0,
      message: {
        key: "dailyTargetMet",
        params: {
          target: String(streak.target),
          days: String(streak.summary.current),
        },
      },
      href: "/studio/streak",
      agoMs: 0,
      at: streak.nowMs,
    },
  ];
}
