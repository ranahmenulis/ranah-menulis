"use client";

import { ArrowLeft } from "@phosphor-icons/react/dist/ssr";
import type { RefObject } from "react";
import { Menu } from "@/components/ui/menu";
import { format, useT } from "@/lib/i18n/provider";
import type { StudioFolder } from "../../storage/document-store";
import { folderMenu } from "./folder-menu";
import type { Pending } from "./pending";

/**
 * The head of an open folder (FB-0112-10): the way back to all works above, then the folder's name
 * as a heading (focus lands here) with its ⋯ menu, so a folder is renamed or deleted from inside.
 */
export function FolderHead({
  folder,
  headingRef,
  onBack,
  onPending,
}: {
  folder: StudioFolder;
  headingRef: RefObject<HTMLHeadingElement | null>;
  onBack: () => void;
  onPending: (pending: Pending) => void;
}) {
  const t = useT().studioDocuments;
  const book = useT().studioBook;
  // An open folder is never a book (a book opens on its own page), so there is nothing to trash.
  const menu = folderMenu({ folder, t, book, words: 0, onPending, onTrashBook: () => {} });
  return (
    <div className="mt-5 grid gap-1">
      <button
        type="button"
        className="inline-flex w-fit cursor-pointer items-center gap-1.5 text-sm text-ink-muted hover:text-ink"
        onClick={onBack}
      >
        <ArrowLeft size={14} aria-hidden />
        {t.list.allDocuments}
      </button>
      <div className="flex min-w-0 items-center gap-2">
        <h2
          ref={headingRef}
          tabIndex={-1}
          className="min-w-0 heading-md [overflow-wrap:anywhere] outline-none"
        >
          {folder.name}
        </h2>
        <Menu label={format(t.menu.folderLabel, { name: folder.name })} items={menu} />
      </div>
    </div>
  );
}
