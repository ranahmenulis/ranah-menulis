"use client";

import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { useAccount } from "@/features/account/account-store";
import { useSession } from "@/lib/auth/session-context";
import { TourRegisterContext, TourStartContext } from "../tour-context";
import { recordTour } from "../record-tour";
import { dueTour, tourHref, tourOfPage, type TourId } from "../tour-state";
import { TourDialog } from "./tour-dialog";

/** Wait a moment after arriving so the page settles first, then look again while another dialog is open. */
const DELAY_MS = 700;
const MAX_TRIES = 12;

/**
 * Opens a product tour by itself the first time a signed-in writer reaches its page (FB-0312-04).
 * One host around the app frame, driven by the path: Next keeps earlier pages mounted but
 * hidden, so a per-page trigger could open a tour on a page nobody is looking at. Guests get none.
 */
export function TourProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const session = useSession();
  // Someone who has not finished `/mulai` is being sent there; no tour over that.
  const signedIn = session?.status === "user" && session.onboarded !== false;
  const tours = useAccount().prefs.tours;
  const [requested, setRequested] = useState<ReadonlySet<TourId>>(new Set());
  const [handled, setHandled] = useState<ReadonlySet<TourId>>(new Set());
  const [manual, setManual] = useState<TourId | null>(null);
  const [open, setOpen] = useState<TourId | null>(null);

  const register = useCallback((id: TourId) => {
    setRequested((prev) => new Set(prev).add(id));
    return () =>
      setRequested((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
  }, []);

  const startTour = useCallback(
    (id: TourId) => {
      if (tourOfPage(pathname) === id) {
        setManual(null);
        setOpen(id);
        return;
      }
      setOpen(null);
      setManual(id);
      router.push(tourHref(id));
    },
    [pathname, router],
  );

  const arrivedManual =
    manual !== null && (tourOfPage(pathname) === manual || pathname === tourHref(manual))
      ? manual
      : null;

  const due =
    arrivedManual ??
    (signedIn && !open && !manual ? dueTour(pathname, tours, requested, handled) : null);

  useEffect(() => {
    if (!due) return;
    let tries = 0;
    const timer = setInterval(() => {
      tries += 1;
      const busy = document.querySelector("dialog[open]") !== null;
      if (busy && tries < MAX_TRIES) return;
      clearInterval(timer);
      if (!busy) {
        setOpen(due);
        if (due === arrivedManual) setManual(null);
      }
    }, DELAY_MS);
    return () => clearInterval(timer);
  }, [due, arrivedManual]);

  return (
    <TourStartContext.Provider value={startTour}>
      <TourRegisterContext.Provider value={register}>
        {children}
        {open && (
          <TourDialog
            id={open}
            onDone={(status) => {
              recordTour(open, status);
              // Even if the write was refused (full storage), do not open it again this visit.
              setHandled((prev) => new Set(prev).add(open));
              setOpen(null);
            }}
          />
        )}
      </TourRegisterContext.Provider>
    </TourStartContext.Provider>
  );
}
