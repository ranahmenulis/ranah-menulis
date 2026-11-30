"use client";

import { FileText, UploadSimple } from "@phosphor-icons/react/dist/ssr";
import { useRef, useState, type DragEvent } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field, Input } from "@/components/ui/field";
import { ErrorBanner } from "@/components/ui/states";
import { useOptionalToast } from "@/components/ui/toast";
import { cn } from "@/lib/cn";
import { format, useT } from "@/lib/i18n/provider";
import {
  IMPORT_ACCEPT,
  MAX_IMPORT_TITLE_LENGTH,
  importDocumentFile,
  type ImportFileResult,
} from "../../import/import-file";

type ParsedImport = Extract<ImportFileResult, { ok: true }> & { fileName: string };

const FORM_ID = "import-document-form";

/**
 * Uploads a Word (`.docx`) or Google Docs export (`.docx`, `.html`, `.txt`), parses it in the
 * browser, lets the writer review or edit the title, and creates a new Studio document.
 */
export function ImportDocumentDialog({
  onBack,
  onClose,
  onSubmit,
}: {
  onBack: () => void;
  onClose: () => void;
  onSubmit: (data: {
    title: string;
    content: ParsedImport["content"];
    words: number;
  }) => Promise<void>;
}) {
  const t = useT().studioDocuments.dialogs;
  const copy = t.importDocument;
  const toast = useOptionalToast();
  const inputRef = useRef<HTMLInputElement>(null);
  const [parsed, setParsed] = useState<ParsedImport | null>(null);
  const [title, setTitle] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [reading, setReading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [dragging, setDragging] = useState(false);

  const busy = reading || saving;

  async function handleFile(file: File | undefined) {
    if (!file || busy) return;
    setReading(true);
    setError(null);
    const result = await importDocumentFile(file);
    setReading(false);
    if (!result.ok) {
      setParsed(null);
      setError(copy.errors[result.code]);
      return;
    }
    setParsed({ ...result, fileName: file.name });
    setTitle(result.title);
  }

  function handleDrop(e: DragEvent<HTMLButtonElement>) {
    e.preventDefault();
    setDragging(false);
    void handleFile(e.dataTransfer.files?.[0]);
  }

  async function submit() {
    if (!parsed || busy) return;
    setSaving(true);
    setError(null);
    try {
      const cleanTitle = title.trim().slice(0, MAX_IMPORT_TITLE_LENGTH);
      await onSubmit({ title: cleanTitle, content: parsed.content, words: parsed.words });
      toast?.({ message: copy.done });
    } catch {
      setSaving(false);
      setError(copy.saveFailed);
    }
  }

  return (
    <Dialog
      open
      onClose={busy ? () => {} : onClose}
      dismissible={!busy}
      title={copy.title}
      description={copy.description}
      actions={
        <>
          <Button variant="text" onClick={onBack} disabled={busy}>
            {copy.back}
          </Button>
          <Button variant="secondary" onClick={onClose} disabled={busy}>
            {t.cancel}
          </Button>
          <Button type="submit" form={FORM_ID} disabled={!parsed || reading} loading={saving}>
            {saving ? copy.importing : copy.submit}
          </Button>
        </>
      }
    >
      <form
        id={FORM_ID}
        className="grid gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          void submit();
        }}
      >
        {error && <ErrorBanner>{error}</ErrorBanner>}

        <input
          ref={inputRef}
          type="file"
          accept={IMPORT_ACCEPT}
          aria-label={copy.fileLabel}
          className="sr-only"
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            void handleFile(file);
          }}
        />

        {!parsed ? (
          <button
            type="button"
            disabled={busy}
            onClick={() => inputRef.current?.click()}
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            className={cn(
              "grid cursor-pointer justify-items-center gap-2 rounded-2xl border border-dashed border-line bg-subtle/50 px-5 py-7 text-center transition-colors duration-150 hover:bg-subtle focus-visible:bg-subtle disabled:cursor-wait disabled:opacity-60",
              dragging && "border-accent bg-accent-subtle/40",
            )}
          >
            <span className="grid size-11 place-items-center rounded-xl bg-accent-subtle text-accent-ink">
              <UploadSimple size={22} aria-hidden />
            </span>
            <span className="heading-sm text-ink">{reading ? copy.reading : copy.dropHint}</span>
            <span className="text-xs text-ink-muted">{copy.formatsHint}</span>
          </button>
        ) : (
          <div className="grid gap-4">
            <div className="flex items-start justify-between gap-3 rounded-2xl border border-line bg-subtle/50 p-3.5">
              <div className="flex min-w-0 items-start gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent-subtle text-accent-ink">
                  <FileText size={20} aria-hidden />
                </span>
                <div className="grid min-w-0 gap-0.5">
                  <span className="truncate text-sm font-medium text-ink">{parsed.fileName}</span>
                  <span className="text-xs text-ink-muted">
                    {format(copy.summary, {
                      words: String(parsed.words),
                      paragraphs: String(parsed.paragraphs),
                    })}
                  </span>
                </div>
              </div>
              <Button
                type="button"
                variant="text"
                size="sm"
                disabled={busy}
                onClick={() => inputRef.current?.click()}
              >
                {copy.changeFile}
              </Button>
            </div>

            <Field id="import-title" label={copy.titleLabel}>
              <Input
                id="import-title"
                value={title}
                maxLength={MAX_IMPORT_TITLE_LENGTH}
                placeholder={copy.titlePlaceholder}
                disabled={busy}
                onChange={(e) => setTitle(e.target.value)}
              />
            </Field>

            <p className="text-xs text-ink-muted">{copy.formatNote}</p>
          </div>
        )}
      </form>
    </Dialog>
  );
}
