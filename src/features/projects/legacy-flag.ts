import { readLegacyProjectsEnabled } from "@/lib/env";
import type { CategoryFilter, ProjectCategory } from "./types";

/**
 * Legacy project categories (Antologi, Solo, Lomba) are hidden by default per client decision
 * (FB-0412-03, 5 December 2026) so the underlying code and tables remain intact if needed again.
 *
 * Re-enable via `NEXT_PUBLIC_ENABLE_LEGACY_PROJECTS=true` in env, or in tests via
 * `enableLegacyProjects()` (turned on in `tests/setup.ts` so existing legacy tests stay active).
 */
export const LEGACY_CATEGORIES: readonly ProjectCategory[] = ["antologi", "solo", "lomba"];

let testOverride: boolean | null = null;

export function enableLegacyProjects(on: boolean | null = true): void {
  if (process.env.NODE_ENV === "test") testOverride = on;
}

export function showsLegacyProjects(): boolean {
  if (process.env.NODE_ENV === "test" && testOverride !== null) return testOverride;
  return readLegacyProjectsEnabled();
}

export function isLegacyCategory(category: CategoryFilter): boolean {
  return (LEGACY_CATEGORIES as readonly string[]).includes(category);
}

export function isVisibleProjectCategory(category: CategoryFilter): boolean {
  return showsLegacyProjects() || !isLegacyCategory(category);
}
