import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * The strip under the editor bar that holds the format toolbar and the view mode switch. From md
 * up it has no edge of its own: the toolbar floats as a pill over the desk, above the sheet. On a
 * phone the writing area is the surface, so the strip is too, with a hairline under it.
 */
export function ToolRow({
  children,
  focus = false,
  even = false,
}: {
  children: ReactNode;
  focus?: boolean;
  /** Equal space above and below from md up (the preview, where nothing sits tight under the row). */
  even?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex flex-none items-center justify-center gap-2 bg-surface px-3",
        focus
          ? "pt-[calc(3.25rem+var(--safe-top))] pb-1 md:px-4 md:pt-[calc(1.25rem+var(--safe-top))]"
          : "border-b border-line py-1.5 md:border-b-0 md:px-4",
        !focus && (even ? "md:py-3" : "md:pt-3 md:pb-0"),
      )}
    >
      {children}
    </div>
  );
}
