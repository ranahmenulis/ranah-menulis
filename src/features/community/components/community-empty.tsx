"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * An empty Community list (DESIGN.md 8): one sentence and one way out. No picture: the hero of the
 * same tab, right above, already carries the section's illustration, and repeating it small in the
 * empty card only showed the same tent, campfire or windows twice. Sits inside a card or stands as
 * one.
 */
export function CommunityEmpty({
  children,
  action,
  card = false,
}: {
  children: ReactNode;
  action?: ReactNode;
  /** Draw its own card (when it is not already inside one). */
  card?: boolean;
}) {
  return (
    <div
      className={cn(
        "grid justify-items-start gap-3",
        card ? "rounded-2xl border border-line bg-surface p-5 shadow-card md:p-6" : "py-2",
      )}
    >
      <p className="font-serif text-xl leading-7 font-semibold">{children}</p>
      {action}
    </div>
  );
}
