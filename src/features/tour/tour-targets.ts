import type { TourId } from "./tour-state";

/**
 * The part of the page each step lights up, named by the `data-tour` attribute on the real
 * element, in the order of the steps in the dictionary (a test keeps the counts equal and checks
 * that every name exists in the source). `null` = nothing on the page to point at: the step is shown
 * in the middle. A name that is on the page but not visible (another layout, data not loaded yet)
 * also falls back to the middle, so no step can get stuck.
 */
export const TOUR_TARGETS: Record<TourId, readonly (string | null)[]> = {
  ecosystem: [null],
  notes: ["studio-tabs", "write", null, "works-list", "studio-search"],
  streak: ["streak-hero", "streak-target", "streak-progress", "streak-calendar"],
  statistics: ["stats-total", "stats-chart", "stats-period"],
  post: ["community-tabs", "post-write", "post-actions", "post-actions"],
  circle: ["community-tabs", "circle-create", "circle-join", null],
  leaderboard: ["circle-board", "circle-link", "circle-link", "circle-board"],
  projects: ["projects-hero", "projects-categories", "projects-filters", "project-tile"],
};
