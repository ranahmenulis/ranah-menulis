// Pure rules of the product tours (FB-0312-04). Deliberately NOT a client module and free of
// JSX: `account-model.ts` is read on the server, so it may only import plain code.

export const TOUR_IDS = [
  "ecosystem",
  "notes",
  "streak",
  "statistics",
  "post",
  "circle",
  "leaderboard",
  "projects",
] as const;

export type TourId = (typeof TOUR_IDS)[number];
export type TourStatus = "completed" | "skipped";
/** What the account remembers: a tour with no entry has never been finished or skipped. */
export type Tours = Partial<Record<TourId, TourStatus>>;

type TourRoute = {
  id: TourId;
  /** Whether the page the reader is on is the home of this tour. */
  matches: (pathname: string) => boolean;
  /**
   * "route": opens by itself on the page. "trigger": only when the page asks (a block that is not
   * always there, like the leaderboard that only members of a circle see).
   */
  start: "route" | "trigger";
};

const GROUP_DETAIL = /^\/grup\/[^/]+\/?$/;

/** In the order the Panduan menu lists them. */
export const TOUR_ROUTES: readonly TourRoute[] = [
  { id: "ecosystem", matches: (p) => p === "/beranda", start: "route" },
  { id: "notes", matches: (p) => p === "/studio", start: "route" },
  { id: "streak", matches: (p) => p === "/studio/streak", start: "route" },
  { id: "statistics", matches: (p) => p === "/studio/statistik", start: "route" },
  { id: "post", matches: (p) => p === "/jelajahi", start: "route" },
  { id: "circle", matches: (p) => p === "/grup", start: "route" },
  { id: "leaderboard", matches: (p) => GROUP_DETAIL.test(p), start: "trigger" },
  { id: "projects", matches: (p) => p === "/projects", start: "route" },
];

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** Reads stored tours field by field: anything unknown or broken is dropped, never throws. */
export function parseTours(value: unknown): Tours {
  if (!isRecord(value)) return {};
  const tours: Tours = {};
  for (const id of TOUR_IDS) {
    const status = value[id];
    if (status === "completed" || status === "skipped") tours[id] = status;
  }
  return tours;
}

/**
 * What a finished or skipped run leaves behind. A tour that was completed stays completed: running
 * it again from the menu and skipping must not take that back.
 */
export function settleTour(current: TourStatus | undefined, next: TourStatus): TourStatus {
  return current === "completed" ? "completed" : next;
}

/** Merges a patch into the stored tours, one id at a time. */
export function mergeTours(current: Tours, patch: Tours | undefined): Tours {
  if (!patch) return current;
  const merged: Tours = { ...current };
  for (const id of TOUR_IDS) {
    const status = patch[id];
    if (status) merged[id] = status;
  }
  return merged;
}

/**
 * The tour that should open by itself on this page, or null. `requested` holds the trigger-started
 * tours that a mounted block asked for; `handled` those already shown during this visit.
 */
export function dueTour(
  pathname: string,
  tours: Tours,
  requested: ReadonlySet<TourId>,
  handled: ReadonlySet<TourId>,
): TourId | null {
  for (const route of TOUR_ROUTES) {
    if (tours[route.id] || handled.has(route.id) || !route.matches(pathname)) continue;
    if (route.start === "trigger" && !requested.has(route.id)) continue;
    return route.id;
  }
  return null;
}

/** The tour that belongs to the page, for the menu to list it first. */
export function tourOfPage(pathname: string): TourId | null {
  return TOUR_ROUTES.find((route) => route.matches(pathname))?.id ?? null;
}
