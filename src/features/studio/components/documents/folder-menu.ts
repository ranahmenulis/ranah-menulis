import type { MenuEntry } from "@/components/ui/menu";
import { showsLegacyProjects } from "@/features/projects/legacy-flag";
import type { studioBook } from "../../copy/book-id";
import { isBook } from "../../book";
import type { StudioFolder } from "../../storage/document-store";
import type { DocumentCopy } from "./document-text";
import type { Pending } from "./pending";

/**
 * The ⋯ menu of a folder row. A book (a work with chapters) can be renamed, set up again, sent to a
 * project and moved to Sampah with its chapters; a plain folder can be renamed, turned into a book
 * or deleted, which moves its contents to the top level (FB-0112-08, FB-0112-11).
 */
export function folderMenu({
  folder,
  t,
  book,
  words,
  onPending,
  onTrashBook,
}: {
  folder: StudioFolder;
  t: DocumentCopy;
  book: typeof studioBook;
  words: number;
  onPending: (pending: Pending) => void;
  onTrashBook: (folder: StudioFolder) => void;
}): MenuEntry[] {
  const asBook = isBook(folder);
  const remove: MenuEntry = asBook
    ? {
        id: "trash",
        label: t.menu.trash,
        hint: t.menu.trashHint,
        onSelect: () => onTrashBook(folder),
      }
    : {
        id: "delete",
        label: t.menu.deleteFolder,
        onSelect: () => onPending({ kind: "deleteFolder", folder }),
      };
  return [
    {
      id: "rename",
      label: t.menu.rename,
      onSelect: () => onPending({ kind: "renameFolder", id: folder.id, name: folder.name }),
    },
    {
      id: "book",
      label: asBook ? book.settings : book.makeBook,
      onSelect: () => onPending({ kind: "bookSettings", folder }),
    },
    ...(asBook
      ? [
          {
            id: "classification",
            label: t.menu.classification,
            onSelect: () => onPending({ kind: "classifyBook" as const, folder }),
          },
          ...(showsLegacyProjects()
            ? [
                {
                  id: "send",
                  label: book.send,
                  // Nothing to send until a chapter has text, like Kirim ke proyek on a document.
                  disabled: words === 0,
                  onSelect: () => onPending({ kind: "sendBook" as const, folder }),
                },
              ]
            : []),
        ]
      : []),
    { id: "sep", type: "separator" },
    remove,
  ];
}
