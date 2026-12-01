"use client";

import { FolderOpen } from "@phosphor-icons/react/dist/ssr";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n/provider";

/**
 * An open folder with nothing in it (FB-0112-10): centred, one sentence, a short hint and one
 * button that writes straight into this folder, on every screen width.
 */
export function FolderEmpty({ onNewWork }: { onNewWork: () => void }) {
  const t = useT().studioDocuments.empty;
  return (
    <div className="grid justify-items-center gap-3 px-6 py-12 text-center md:py-16">
      <span
        aria-hidden
        className="mb-1 grid size-16 place-items-center rounded-full bg-accent-subtle text-accent-ink"
      >
        <FolderOpen size={30} />
      </span>
      <p className="font-serif text-xl leading-7 font-semibold text-ink">{t.folderEmpty}</p>
      <p className="max-w-sm text-sm text-ink-muted">{t.folderEmptyHint}</p>
      <Button className="mt-2" onClick={onNewWork}>
        {t.folderStart}
      </Button>
    </div>
  );
}
