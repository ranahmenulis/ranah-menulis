"use client";

import { useMemo } from "react";
import { showsSampleContent } from "@/features/community/sample-content";
import { projectFixtures } from "./fixtures/all-projects";
import { storedProjects } from "./stored-projects";
import type { ProjectFixture } from "./types";

/**
 * The sample projects followed by those Organizers wrote (the one join point).
 * In the app itself, sample projects are off (FB-0212-05) so Projects starts empty until
 * Organizers/Admins publish real projects; tests turn samples on via `showsSampleContent()`.
 */
export function mergeCatalog(
  stored: readonly ProjectFixture[],
  samples: ProjectFixture[] = showsSampleContent() ? projectFixtures : [],
): ProjectFixture[] {
  const fresh = stored.filter((s) => !samples.some((p) => p.slug === s.slug));
  return fresh.length === 0 ? samples : [...samples, ...fresh];
}

/** Same array between renders until something is stored, so memo dependencies stay stable. */
export function useCatalog(): ProjectFixture[] {
  const stored = storedProjects.use();
  return useMemo(() => mergeCatalog(stored), [stored]);
}
