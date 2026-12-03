"use client";

import type { RefObject } from "react";
import { Chip } from "@/components/ui/chip";
import { Field, Input, Select, describedBy } from "@/components/ui/field";
import { format, useT } from "@/lib/i18n/provider";
import {
  CHALLENGE_DAY_PRESETS,
  CHALLENGE_DAYS,
  MAX_CHALLENGE_DAYS,
  MIN_CHALLENGE_DAYS,
  challengeEnd,
  circleKindLabel,
  isDay,
  validateChallengeDays,
} from "../board-model";
import type { GroupInput, WritingGroup } from "../group-model";

/** Type, duration, and start day of a circle: chosen by RM Admins when created, locked afterwards. */
export function KindFields({
  group,
  allowChallenge = false,
  input,
  onChange,
  ids,
  durationRef,
  startRef,
  durationError,
  error,
}: {
  group?: WritingGroup;
  allowChallenge?: boolean;
  input: GroupInput;
  onChange: (input: GroupInput) => void;
  ids: { kind: string; duration: string; start: string };
  durationRef: RefObject<HTMLInputElement | null>;
  startRef: RefObject<HTMLInputElement | null>;
  durationError?: string;
  error?: string;
}) {
  const dict = useT().groups;
  const t = dict.dialogs;
  const setInput = onChange;
  const kindId = ids.kind;
  const durationId = ids.duration;
  const startId = ids.start;
  const start = startRef;
  const startError = error;

  if (group) {
    return (
      <p className="text-sm text-ink-muted">
        {circleKindLabel(group, dict.hero.kinds)}. {t.kindLocked}
      </p>
    );
  }
  if (!allowChallenge) return null;

  const duration = input.durationDays ?? CHALLENGE_DAYS;
  const validDuration = validateChallengeDays(duration) === null;
  const endHint =
    input.startsOn && isDay(input.startsOn) && validDuration
      ? format(t.endsHint, { end: challengeEnd(input.startsOn, duration) })
      : undefined;

  return (
    <>
      <Field id={kindId} label={t.kindLabel}>
        <Select
          id={kindId}
          value={input.kind ?? "permanent"}
          onChange={(event) =>
            setInput({
              ...input,
              kind: event.target.value === "challenge" ? "challenge" : "permanent",
              durationDays: input.durationDays ?? CHALLENGE_DAYS,
            })
          }
        >
          <option value="permanent">{t.kindPermanent}</option>
          <option value="challenge">{t.kindChallenge}</option>
        </Select>
      </Field>
      {input.kind === "challenge" && (
        <>
          <Field
            id={durationId}
            label={t.durationLabel}
            hint={t.durationHint}
            error={durationError}
          >
            <div className="grid gap-2">
              <div className="flex flex-wrap gap-1.5" role="group" aria-label={t.durationHint}>
                {CHALLENGE_DAY_PRESETS.map((preset) => (
                  <Chip
                    key={preset}
                    pressed={duration === preset}
                    onClick={() => setInput({ ...input, durationDays: preset })}
                  >
                    {format(t.durationPreset, { days: String(preset) })}
                  </Chip>
                ))}
              </div>
              <Input
                id={durationId}
                ref={durationRef}
                type="number"
                inputMode="numeric"
                min={MIN_CHALLENGE_DAYS}
                max={MAX_CHALLENGE_DAYS}
                step={1}
                value={duration > 0 ? String(duration) : ""}
                onChange={(event) => {
                  const raw = event.target.value.trim();
                  setInput({ ...input, durationDays: raw === "" ? 0 : Number(raw) });
                }}
                aria-invalid={Boolean(durationError)}
                aria-describedby={describedBy(durationId, {
                  hint: true,
                  error: durationError,
                })}
              />
            </div>
          </Field>
          <Field id={startId} label={t.startLabel} hint={endHint} error={startError}>
            <Input
              id={startId}
              ref={start}
              type="date"
              value={input.startsOn ?? ""}
              onChange={(event) => setInput({ ...input, startsOn: event.target.value })}
              aria-invalid={Boolean(startError)}
              aria-describedby={describedBy(startId, {
                hint: Boolean(endHint),
                error: startError,
              })}
            />
          </Field>
        </>
      )}
    </>
  );
}
