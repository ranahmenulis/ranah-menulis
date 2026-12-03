"use client";

import { createContext, useContext, useEffect } from "react";
import type { TourId } from "./tour-state";

/** Lets a block that is not always on the page ask for its tour; set by `TourProvider`. */
export const TourRegisterContext = createContext<((id: TourId) => () => void) | null>(null);

/**
 * Call from a block that is only there sometimes (the leaderboard: members only). The tour opens
 * by itself only while the block is mounted and visible: a page Next keeps hidden has its effects
 * cleaned up, so it stops asking. Does nothing outside the app frame (tests, guests).
 */
export function useTourTrigger(id: TourId): void {
  const register = useContext(TourRegisterContext);
  useEffect(() => register?.(id), [register, id]);
}
