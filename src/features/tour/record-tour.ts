import { readAccount, saveAccount } from "@/features/account/account-store";
import { settleTour, type TourId, type TourStatus } from "./tour-state";

/**
 * Remembers that a tour was finished or skipped, on the account (`prefs.tours`; a signed-in
 * account is written to the profile, otherwise to this device). Reads the account again at the
 * moment of the click, so a tour completed in another tab is never turned into "skipped".
 */
export function recordTour(id: TourId, status: TourStatus): void {
  const current = readAccount().prefs.tours[id];
  const next = settleTour(current, status);
  if (next === current) return;
  saveAccount({ prefs: { tours: { [id]: next } } });
}
