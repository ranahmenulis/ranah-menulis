"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { TextLink } from "@/components/ui/text-link";
import { COMMUNITY_GUIDELINES_HREF } from "@/features/legal/routes";
import { cn } from "@/lib/cn";
import { format, useT } from "@/lib/i18n/provider";
import { TOUR_ICONS } from "../tour-icons";
import type { TourId, TourStatus } from "../tour-state";
import { TOUR_TARGETS } from "../tour-targets";
import { TourOverlay } from "./tour-overlay";

type Props = {
  id: TourId;
  /** Finishing on the last step reports "completed"; Skip and Escape report "skipped". */
  onDone: (status: TourStatus) => void;
};

/**
 * One step-by-step tour: the part of the page a step is about is lit up and the card beside it
 * carries the icon, title, short text, progress (1/4), and Back, Skip, Continue. A step whose part
 * of the page is not there is shown in the middle (see `TourOverlay`). Escape counts as Skip;
 * a click on the dimmed page does not, because on a phone it is the tap that misses the card.
 */
export function TourDialog({ id, onDone }: Props) {
  const t = useT().tour;
  const item = t.items[id];
  const icons = TOUR_ICONS[id];
  const total = item.steps.length;
  const [step, setStep] = useState(0);
  const last = step === total - 1;
  const current = item.steps[step];
  const Icon = icons[step];
  const next = useRef<HTMLButtonElement>(null);
  const uid = useId();

  // The overlay opens first (it is the child), then the primary button takes focus; it keeps the
  // same place for every step, so a keyboard reader presses Enter again to go on.
  useEffect(() => next.current?.focus(), [step]);

  return (
    <TourOverlay
      target={TOUR_TARGETS[id][step] ?? null}
      titleId={`${uid}-title`}
      descId={`${uid}-desc`}
      onEscape={() => onDone("skipped")}
    >
      <div className="grid gap-4 p-5 max-md:px-4 max-md:pt-4 max-md:pb-4">
        <div aria-hidden className="flex gap-1">
          {item.steps.map((_, i) => (
            <i
              key={i}
              className={cn(
                "h-1 flex-1 rounded-full transition-colors duration-200 motion-reduce:transition-none",
                i === step ? "bg-accent" : i < step ? "bg-accent/45" : "bg-ink-faint/35",
              )}
            />
          ))}
        </div>

        <div className="flex items-start gap-3">
          <span
            aria-hidden
            className="grid size-10 shrink-0 place-items-center rounded-full bg-accent-subtle text-accent-ink"
          >
            <Icon size={22} weight="duotone" />
          </span>
          <h2 id={`${uid}-title`} className="min-w-0 flex-1 pt-1.5 heading-md">
            {current.title}
          </h2>
          <span aria-hidden className="shrink-0 pt-2.5 text-xs text-ink-muted tabular-nums">
            {format(t.controls.progress, { current: String(step + 1), total: String(total) })}
          </span>
        </div>

        <p
          id={`${uid}-desc`}
          className="max-h-[34dvh] overflow-y-auto text-sm leading-[22px] text-ink-muted md:max-h-none"
        >
          {current.body}
        </p>
        {id === "ecosystem" && (
          <div>
            <TextLink
              href={COMMUNITY_GUIDELINES_HREF}
              target="_blank"
              rel="noopener noreferrer"
              prose
              className="text-sm font-medium text-accent-ink"
            >
              {t.controls.readGuidelines}
            </TextLink>
          </div>
        )}
        <span className="sr-only" aria-live="polite">
          {format(t.controls.announce, {
            current: String(step + 1),
            total: String(total),
            title: current.title,
          })}
        </span>

        <div className="flex items-center gap-2">
          <Button variant="text" className="mr-auto" onClick={() => onDone("skipped")}>
            {t.controls.skip}
          </Button>
          {total > 1 && (
            <Button variant="secondary" disabled={step === 0} onClick={() => setStep(step - 1)}>
              {t.controls.back}
            </Button>
          )}
          <Button ref={next} onClick={() => (last ? onDone("completed") : setStep(step + 1))}>
            {last ? t.controls.finish : t.controls.next}
          </Button>
        </div>
      </div>
    </TourOverlay>
  );
}
