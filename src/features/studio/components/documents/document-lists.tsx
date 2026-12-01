"use client";

import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/states";
import { format, useLocale, useT } from "@/lib/i18n/provider";
import { trashed } from "../../documents";
import { formatChanged } from "../../relative-time";
import { chaptersTrashedWith } from "../../storage/folder-trash";
import { FolderCover } from "../book/folder-cover";
import type { DocumentList } from "../../hooks/use-document-list";
import { Row } from "./document-row";
import { documentMeta } from "./document-text";
import type { Pending } from "./pending";

/**
 * Sampah: restore with one tap; permanent delete always asks first. A book in Sampah is one row;
 * the chapters that went with it are not listed on their own (FB-0112-08).
 */
export function TrashList({
  list,
  onPending,
}: {
  list: DocumentList;
  onPending: (pending: Pending) => void;
}) {
  const t = useT().studioDocuments;
  const locale = useLocale();
  const books = list.trashedBooks;
  const withBooks = new Set(
    books.flatMap((b) => chaptersTrashedWith(b, list.docs)).map((d) => d.id),
  );
  const trash = trashed(list.docs).filter((doc) => !withBooks.has(doc.id));
  if (trash.length === 0 && books.length === 0) {
    return <EmptyState className="pt-14">{t.trash.empty}</EmptyState>;
  }
  const nameOf = (title: string) => title || t.untitled;
  return (
    <>
      <ul>
        {books.map((folder, index) => {
          const chapters = chaptersTrashedWith(folder, list.docs).length;
          return (
            <Row
              key={`book:${folder.id}`}
              index={index}
              kind="folder"
              mark={<FolderCover folder={folder} width={32} />}
              faded
              title={folder.name}
              meta={format(chapters === 1 ? t.trash.bookMetaOne : t.trash.bookMeta, {
                count: String(chapters),
                time: formatChanged(folder.deletedAt ?? 0, list.loadedAt, locale),
              })}
              menuLabel={format(t.trash.bookMenuLabel, { name: folder.name })}
              extra={
                <Button
                  variant="text"
                  size="sm"
                  className="text-ink"
                  onClick={() => list.restoreBook(folder.id)}
                >
                  {t.trash.restore}
                </Button>
              }
              items={[
                {
                  id: "delete",
                  label: t.trash.deleteForever,
                  danger: true,
                  onSelect: () => onPending({ kind: "deleteBook", folder, chapters }),
                },
              ]}
            />
          );
        })}
        {trash.map((doc, index) => (
          <Row
            key={doc.id}
            index={books.length + index}
            kind="document"
            page={doc}
            faded
            title={nameOf(doc.title)}
            meta={documentMeta(
              t,
              locale,
              "trashed",
              doc.wordCount,
              doc.deletedAt ?? doc.updatedAt,
              list.loadedAt,
            )}
            menuLabel={format(t.menu.documentLabel, { name: nameOf(doc.title) })}
            extra={
              <Button
                variant="text"
                size="sm"
                className="text-ink"
                onClick={() => list.restore(doc.id)}
              >
                {t.trash.restore}
              </Button>
            }
            items={[
              {
                id: "delete",
                label: t.trash.deleteForever,
                danger: true,
                onSelect: () => onPending({ kind: "delete", doc }),
              },
            ]}
          />
        ))}
      </ul>
      <p className="mt-4 text-xs text-ink-muted">{t.trash.note}</p>
    </>
  );
}
