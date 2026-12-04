"use client";

import { usePathname } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { useAccount } from "@/features/account/account-store";
import { format, useT } from "@/lib/i18n/provider";
import { recordTour } from "../record-tour";
import { useStartTour } from "../tour-context";
import { TOUR_IDS, tourOfPage, type TourId } from "../tour-state";
import { TourDialog } from "./tour-dialog";

/**
 * The Panduan menu: every tour with whether it was finished, and a button to run it again. The
 * tour of the page the reader is on comes first. Running one from here never undoes a "done".
 */
export function TourPickerDialog({ onClose }: { onClose: () => void }) {
  const t = useT().tour;
  const pathname = usePathname();
  const tours = useAccount().prefs.tours;
  const startTour = useStartTour();
  const [running, setRunning] = useState<TourId | null>(null);

  if (running) {
    return (
      <TourDialog
        id={running}
        onDone={(status) => {
          recordTour(running, status);
          onClose();
        }}
      />
    );
  }

  const here = tourOfPage(pathname);
  const ids = here ? [here, ...TOUR_IDS.filter((id) => id !== here)] : [...TOUR_IDS];

  return (
    <Dialog
      open
      onClose={onClose}
      title={t.picker.title}
      description={t.picker.description}
      actions={
        <Button variant="secondary" onClick={onClose}>
          {t.picker.close}
        </Button>
      }
    >
      <ul aria-label={t.picker.list} className="grid gap-2">
        {ids.map((id) => {
          const item = t.items[id];
          const status = tours[id] ?? "new";
          return (
            <li
              key={id}
              className="flex items-center gap-3 rounded-xl border border-line bg-surface px-3 py-2.5"
            >
              <span className="grid min-w-0 flex-1 gap-0.5">
                <span className="text-sm font-medium wrap-anywhere">{item.name}</span>
                <span className="text-xs text-ink-muted">
                  {id === here && `${t.picker.here} · `}
                  {t.picker.status[status]} ·{" "}
                  {format(t.picker.stepCount, { count: String(item.steps.length) })}
                </span>
              </span>
              <Button
                size="sm"
                variant={status === "new" ? "primary" : "secondary"}
                aria-label={`${status === "new" ? t.picker.start : t.picker.again}: ${item.name}`}
                onClick={() => {
                  if (id === here || !startTour) {
                    setRunning(id);
                  } else {
                    onClose();
                    startTour(id);
                  }
                }}
              >
                {status === "new" ? t.picker.start : t.picker.again}
              </Button>
            </li>
          );
        })}
      </ul>
    </Dialog>
  );
}
