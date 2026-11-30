"use client";

import type { JSONContent } from "@tiptap/react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { CheckChoice, RadioChoice } from "@/components/ui/choice";
import { Dialog } from "@/components/ui/dialog";
import { ErrorBanner } from "@/components/ui/states";
import { useToast } from "@/components/ui/toast";
import { format as formatText, useT } from "@/lib/i18n/provider";
import { DEFAULT_LAYOUT, type DocumentLayout } from "../document-layout";
import { downloadBlob, exportFileName } from "../export/download";
import { DEFAULT_PDF_OPTIONS, type PdfOptions } from "../export/export-pdf";

type Format = "pdf" | "docx";

type ExportDialogProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  /** Optional document name for the downloaded file; defaults to `title`. */
  fileName?: string;
  /** Page layout of the document; both PDF and DOCX follow it. */
  layout?: DocumentLayout;
  /** The text as it is in the editor now, or null when the editor is not open. */
  getContent: () => JSONContent | null;
};

/**
 * "Ekspor" from the editor (STD-07, N3, FB-3011-13): PDF or DOCX, made on this device and
 * downloaded. Both formats can put the title on its own first page and number the pages. Margin,
 * font and line spacing come from the layout of the document.
 */
export function ExportDialog({
  open,
  onClose,
  title,
  fileName,
  layout = DEFAULT_LAYOUT,
  getContent,
}: ExportDialogProps) {
  const all = useT();
  const note = all.studioLayout.export;
  const t = all.studioEditor.export;
  const toast = useToast();
  const [format, setFormat] = useState<Format>("pdf");
  const [options, setOptions] = useState<PdfOptions>(DEFAULT_PDF_OPTIONS);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  function close() {
    if (busy) return;
    setFailed(false);
    onClose();
  }

  async function run() {
    const content = getContent();
    if (!content) return setFailed(true);
    setBusy(true);
    setFailed(false);
    try {
      const downloadName = fileName?.trim() || title;
      if (format === "docx") {
        // docx is loaded only now, so the editor does not carry it.
        const { buildDocx } = await import("../export/export-docx");
        downloadBlob(
          await buildDocx(title, content, options, layout),
          exportFileName(downloadName, "docx"),
        );
      } else {
        // jsPDF is loaded only now, so the editor does not carry it.
        const { buildPdf } = await import("../export/export-pdf");
        downloadBlob(
          await buildPdf(title, content, options, layout),
          exportFileName(downloadName, "pdf"),
        );
      }
      setBusy(false);
      onClose();
      toast({ message: formatText(t.done, { format: format.toUpperCase() }) });
    } catch {
      setBusy(false);
      setFailed(true);
    }
  }

  return (
    <Dialog
      open={open}
      onClose={close}
      dismissible={!busy}
      swipeToDismiss
      title={t.title}
      description={t.description}
      actions={
        <>
          <Button variant="text" onClick={close} disabled={busy}>
            {t.cancel}
          </Button>
          <Button onClick={() => void run()} loading={busy}>
            {formatText(t.download, { format: format.toUpperCase() })}
          </Button>
        </>
      }
    >
      <div className="grid gap-4">
        {failed && <ErrorBanner>{t.failed}</ErrorBanner>}
        <div role="radiogroup" aria-label={t.format} className="grid gap-3">
          <RadioChoice
            name="export-format"
            label="PDF"
            hint={t.pdfHint}
            checked={format === "pdf"}
            onChange={() => setFormat("pdf")}
          />
          <RadioChoice
            name="export-format"
            label="DOCX"
            hint={t.docxHint}
            checked={format === "docx"}
            onChange={() => setFormat("docx")}
          />
        </div>
        <div className="grid gap-4 border-t border-line pt-4">
          <CheckChoice
            label={t.titlePage}
            hint={t.titlePageHint}
            checked={options.titlePage}
            onChange={(e) => setOptions({ ...options, titlePage: e.target.checked })}
          />
          <CheckChoice
            label={t.pageNumbers}
            checked={options.pageNumbers}
            onChange={(e) => setOptions({ ...options, pageNumbers: e.target.checked })}
          />
          {format === "pdf" && layout.font !== "times" && (
            <p className="text-xs text-ink-muted">{note.fontNote[layout.font]}</p>
          )}
        </div>
      </div>
    </Dialog>
  );
}
