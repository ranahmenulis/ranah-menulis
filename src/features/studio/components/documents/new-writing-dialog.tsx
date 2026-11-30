"use client";

import { BookOpen, NotePencil, UploadSimple } from "@phosphor-icons/react/dist/ssr";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field, Input } from "@/components/ui/field";
import { useT } from "@/lib/i18n/provider";
import { EMPTY_DOC } from "../../hooks/document-state";
import { studioStore } from "../../storage/store";
import { workHref } from "../../works";
import { BookDialog } from "../book/book-dialog";
import { ImportDocumentDialog } from "./import-document-dialog";

const DOC_FORM_ID = "new-document-name-form";

function Choice({
  icon,
  label,
  hint,
  onSelect,
}: {
  icon: ReactNode;
  label: string;
  hint: string;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className="flex w-full cursor-pointer items-start gap-4 rounded-2xl border border-line bg-surface p-4 text-left transition-colors duration-150 hover:bg-subtle focus-visible:bg-subtle"
    >
      <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-accent-subtle text-accent-ink">
        {icon}
      </span>
      <span className="grid min-w-0 gap-1">
        <span className="heading-sm text-ink">{label}</span>
        <span className="text-sm text-ink-muted">{hint}</span>
      </span>
    </button>
  );
}

/**
 * "What do you want to write?": a document asks for its document name first (separate from the
 * writing title inside the editor canvas, FB-3011-24 & FB-3011-22); Import uploads a file; a book
 * asks for its title and cover first, then opens on its chapters.
 */
export function NewWritingDialog({
  collectionId = null,
  initialStep = "choose",
  onClose,
}: {
  /** The plain folder the new work is filed in, or null at the top level. */
  collectionId?: string | null;
  initialStep?: "choose" | "document" | "import" | "book";
  onClose: () => void;
}) {
  const t = useT().studioDocuments.dialogs;
  const router = useRouter();
  const [step, setStep] = useState<"choose" | "document" | "import" | "book">(initialStep);
  const [docName, setDocName] = useState("");
  const [docError, setDocError] = useState<string | null>(null);
  const [creatingDoc, setCreatingDoc] = useState(false);

  async function createDocument() {
    if (creatingDoc) return;
    const trimmed = docName.trim();
    if (!trimmed) {
      setDocError(t.newDocument.errors.nameRequired);
      return;
    }
    setCreatingDoc(true);
    setDocError(null);
    try {
      const id = crypto.randomUUID();
      const saved = await studioStore.save(
        {
          id,
          title: trimmed,
          heading: "",
          content: EMPTY_DOC,
          wordCount: 0,
          ...(collectionId ? { folderId: collectionId } : {}),
        },
        0,
      );
      if (!saved.ok) throw new Error("conflict");
      // Close first: a modal left open on the cached page would make the next page inert.
      onClose();
      router.push(`/studio/${saved.doc.id}`);
    } catch {
      setCreatingDoc(false);
      setDocError(t.newDocument.errors.saveFailed);
    }
  }

  if (step === "document") {
    return (
      <Dialog
        open
        onClose={creatingDoc ? () => {} : onClose}
        dismissible={!creatingDoc}
        title={t.newDocument.title}
        description={t.newDocument.description}
        actions={
          <>
            {initialStep === "choose" && (
              <Button
                variant="text"
                disabled={creatingDoc}
                onClick={() => {
                  setDocError(null);
                  setStep("choose");
                }}
              >
                {t.newDocument.back}
              </Button>
            )}
            <Button variant="secondary" disabled={creatingDoc} onClick={onClose}>
              {t.cancel}
            </Button>
            <Button type="submit" form={DOC_FORM_ID} loading={creatingDoc}>
              {creatingDoc ? t.newDocument.creating : t.newDocument.submit}
            </Button>
          </>
        }
      >
        <form
          id={DOC_FORM_ID}
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            void createDocument();
          }}
        >
          <Field id="new-document-name" label={t.newDocument.label} error={docError ?? undefined}>
            <Input
              id="new-document-name"
              value={docName}
              maxLength={500}
              placeholder={t.newDocument.placeholder}
              autoFocus
              disabled={creatingDoc}
              aria-invalid={Boolean(docError)}
              onChange={(e) => {
                setDocName(e.target.value);
                if (docError) setDocError(null);
              }}
            />
          </Field>
        </form>
      </Dialog>
    );
  }

  if (step === "import") {
    return (
      <ImportDocumentDialog
        onBack={() => setStep("choose")}
        onClose={onClose}
        onSubmit={async ({ title, content, words }) => {
          const now = Date.now();
          const created = await studioStore.duplicate(
            {
              id: "import-draft",
              title,
              heading: "",
              content,
              wordCount: words,
              version: 1,
              updatedAt: now,
              createdAt: now,
              ...(collectionId ? { folderId: collectionId } : {}),
            },
            title,
          );
          // Close first: a modal left open on the cached page would make the next page inert.
          onClose();
          router.push(`/studio/${created.id}`);
        }}
      />
    );
  }

  if (step === "book") {
    return (
      <BookDialog
        folder={null}
        onClose={onClose}
        onSubmit={async ({ name, cover, genre, synopsis }) => {
          const book = await studioStore.createFolder(name, {
            kind: "book",
            ...(genre ? { genre } : {}),
            ...(synopsis ? { synopsis } : {}),
            ...(cover ? { cover } : {}),
            ...(collectionId ? { collectionId } : {}),
          });
          // Close first: a modal left open on the cached page would make the next page inert.
          onClose();
          router.push(workHref(book, "isi"));
        }}
      />
    );
  }

  return (
    <Dialog
      open
      onClose={onClose}
      title={t.newWriting.title}
      actions={
        <Button variant="secondary" onClick={onClose}>
          {t.cancel}
        </Button>
      }
    >
      <div className="grid gap-3">
        <Choice
          icon={<NotePencil size={22} aria-hidden />}
          label={t.newWriting.note}
          hint={t.newWriting.noteHint}
          onSelect={() => setStep("document")}
        />
        <Choice
          icon={<UploadSimple size={22} aria-hidden />}
          label={t.newWriting.import}
          hint={t.newWriting.importHint}
          onSelect={() => setStep("import")}
        />
        <Choice
          icon={<BookOpen size={22} aria-hidden />}
          label={t.newWriting.book}
          hint={t.newWriting.bookHint}
          onSelect={() => setStep("book")}
        />
      </div>
    </Dialog>
  );
}
