import type { TargetChange } from "./streak";

const KEY = "ranah.dailyTarget";

/** [konfirmasi] STK-01: shown until the writer picks their own. */
export const DEFAULT_TARGET = 500;
export const TARGET_PRESETS = [250, 500, 1000, 2000, 5000];

type Storage = Pick<globalThis.Storage, "getItem" | "setItem">;

export function parseTargetChanges(raw: unknown): TargetChange[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter(
    (c): c is TargetChange =>
      typeof c === "object" &&
      c !== null &&
      typeof (c as TargetChange).from === "string" &&
      Number.isInteger((c as TargetChange).value) &&
      (c as TargetChange).value > 0,
  );
}

export function readTargets(storage: Storage | null): TargetChange[] {
  try {
    const raw = storage?.getItem(KEY);
    return parseTargetChanges(raw ? JSON.parse(raw) : []);
  } catch {
    return [];
  }
}

/**
 * Record a new target. It applies straight away from today (FB-3011-10), replacing any change
 * already recorded for today while keeping earlier days intact.
 */
export function withTarget(changes: TargetChange[], value: number, today: string): TargetChange[] {
  return [...changes.filter((c) => c.from < today), { from: today, value }];
}

export function saveTargets(storage: Storage | null, changes: TargetChange[]) {
  try {
    storage?.setItem(KEY, JSON.stringify(changes));
  } catch {
    // Private mode or storage full: the target simply is not remembered.
  }
}

/** A target is a whole number of words, 1 to 100,000. [konfirmasi] upper bound. */
export function parseTarget(input: string): number | null {
  const n = Number(input.replace(/[.\s]/g, ""));
  return Number.isInteger(n) && n >= 1 && n <= 100_000 ? n : null;
}
