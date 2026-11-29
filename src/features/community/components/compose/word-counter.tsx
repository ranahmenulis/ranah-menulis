"use client";

import { WarningCircle } from "@phosphor-icons/react/dist/ssr";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { useFormat } from "@/lib/i18n/use-format";
import { format, useT } from "@/lib/i18n/provider";
import { MAX_POST_WORDS } from "../../post-model";

/**
 * The 500-word ring: it closes as the text grows and turns red past the limit. `pathLength` 1 lets
 * the dash offset be the share of the limit (the same trick as the Streak ring). The number in the
 * middle is the count itself, so the ring is only the picture of it.
 */
function CounterRing({
  words,
  over,
  size,
  children,
}: {
  words: number;
  over: boolean;
  size: number;
  children?: ReactNode;
}) {
  const progress = Math.min(1, words / MAX_POST_WORDS);
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg viewBox="0 0 64 64" aria-hidden className="size-full -rotate-90">
        <circle cx={32} cy={32} r={26} fill="none" stroke="var(--line)" strokeWidth={6} />
        <circle
          cx={32}
          cy={32}
          r={26}
          fill="none"
          stroke={over ? "var(--danger)" : "var(--accent)"}
          strokeWidth={6}
          strokeLinecap="round"
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={words === 0 ? 1 : 1 - progress}
          className="rm-ring"
        />
      </svg>
      {children && <div className="absolute inset-0 grid place-items-center">{children}</div>}
    </div>
  );
}

/**
 * Words of the public text against the 500 limit (COM-01). Past the limit only the ring, the number
 * and the message turn red; the text is never cut and a draft can still be saved (DESIGN.md 7.1).
 */
export function WordCounter({
  words,
  compact = false,
  className,
}: {
  words: number;
  /** Phone footer: a small ring, the number, and "lebih N" instead of the full message. */
  compact?: boolean;
  className?: string;
}) {
  const t = useT().compose.counter;
  const { number } = useFormat();
  const over = words > MAX_POST_WORDS;
  const by = words - MAX_POST_WORDS;
  const max = String(MAX_POST_WORDS);

  if (compact) {
    return (
      <div
        role="status"
        className={cn("flex items-center gap-2 text-sm text-ink-muted", className)}
      >
        <CounterRing words={words} over={over} size={28} />
        <b className={cn("font-semibold tabular-nums", over ? "text-danger" : "text-ink")}>
          {number(words)}
        </b>
        <span>{format(t.unit, { max })}</span>
        {over && <span className="text-danger">{format(t.overShort, { by: String(by) })}</span>}
      </div>
    );
  }

  return (
    <div role="status" className={cn("grid gap-3", className)}>
      <div className="flex items-center gap-4">
        <CounterRing words={words} over={over} size={72}>
          <b
            className={cn(
              "text-lg leading-none font-semibold tabular-nums",
              over ? "text-danger" : "text-ink",
            )}
          >
            {number(words)}
          </b>
        </CounterRing>
        <p className="grid gap-0.5 text-sm text-ink-muted">
          <span>{format(t.unit, { max })}</span>
          {!over && <span>{format(t.remaining, { left: number(MAX_POST_WORDS - words) })}</span>}
        </p>
      </div>
      {over && (
        <p className="flex items-start gap-1.5 text-sm text-danger">
          <WarningCircle size={20} aria-hidden className="shrink-0" />
          <span>{format(t.overFull, { by: String(by), max })}</span>
        </p>
      )}
    </div>
  );
}
