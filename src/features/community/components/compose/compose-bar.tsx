"use client";

import { X } from "@phosphor-icons/react/dist/ssr";
import { Button } from "@/components/ui/button";
import { iconButtonClass } from "@/components/ui/icon-button";
import { cn } from "@/lib/cn";
import { useT } from "@/lib/i18n/provider";

type Props = {
  name: string;
  isDraft: boolean;
  isEdit?: boolean;
  /** False on the success screen: nothing is left to do but leave. */
  actions: boolean;
  draftDisabled: boolean;
  publishDisabled: boolean;
  publishing: boolean;
  onClose: () => void;
  onDraft: () => void;
  onPublish: () => void;
};

/**
 * Bar of the compose screen: close, what this is, and the two actions. "Terbitkan" is the only
 * ink button; it stays disabled until the post is complete (BR-COM-01). On phones the draft button
 * moves to the footer.
 */
export function ComposeBar(p: Props) {
  const t = useT().compose.bar;
  // Once the post is out there is nothing left that "without publishing" could refer to.
  const closeLabel = p.actions ? t.closeNoPublish : t.close;
  return (
    <header className="z-40 flex h-[calc(3.25rem+var(--safe-top))] shrink-0 items-center gap-2 border-b border-line bg-surface pt-(--safe-top) pr-3 pl-2 md:sticky md:top-0 md:h-[calc(3.5rem+var(--safe-top))] md:gap-3 md:px-4">
      {/* From md the icon carries the word "Tutup", so the way out never depends on guessing an X. */}
      <button
        type="button"
        aria-label={closeLabel}
        title={closeLabel}
        onClick={p.onClose}
        className={cn(
          iconButtonClass,
          "md:inline-flex! md:h-9! md:w-auto! md:items-center md:rounded-full md:border md:border-line-strong md:px-4 md:text-sm md:font-medium",
        )}
      >
        <X size={20} aria-hidden className="md:hidden" />
        <span className="max-md:hidden">{p.actions ? t.cancel : t.close}</span>
      </button>
      {/* Not drawn: like Substack and Threads, the bar carries actions only. Kept for screen readers. */}
      <span className="sr-only">{p.name}</span>
      {(p.isDraft || p.isEdit) && (
        <span className="shrink-0 rounded-full bg-accent-subtle px-2.5 py-0.5 text-xs font-medium text-accent-ink">
          {p.isEdit ? t.editBadge : t.draftBadge}
        </span>
      )}
      <span className="flex-1" />
      {p.actions && (
        <>
          {!p.isEdit && (
            <Button
              variant="secondary"
              size="sm"
              disabled={p.draftDisabled}
              onClick={p.onDraft}
              aria-label={t.saveDraft}
              className="max-md:hidden"
            >
              {t.draftShort}
            </Button>
          )}
          <Button
            size="sm"
            disabled={p.publishDisabled}
            loading={p.publishing}
            onClick={p.onPublish}
          >
            {p.isEdit ? t.saveEdit : t.publish}
          </Button>
        </>
      )}
    </header>
  );
}
