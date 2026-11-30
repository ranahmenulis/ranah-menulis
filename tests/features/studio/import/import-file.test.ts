import { describe, expect, it } from "vitest";
import { buildDocx } from "@/features/studio/export/export-docx";
import {
  MAX_IMPORT_FILE_BYTES,
  importDocumentFile,
  titleFromFileName,
} from "@/features/studio/import/import-file";

describe("titleFromFileName", () => {
  it("strips supported extensions and normalizes underscores", () => {
    expect(titleFromFileName("Bab_1_Pulang.docx")).toBe("Bab 1 Pulang");
    expect(titleFromFileName("Catatan Google Docs.html")).toBe("Catatan Google Docs");
    expect(titleFromFileName("draf.txt")).toBe("draf");
  });
});

describe("importDocumentFile", () => {
  it("imports a .docx file round-tripped from buildDocx", async () => {
    const blob = await buildDocx(
      "Naskah Uji",
      {
        type: "doc",
        content: [
          {
            type: "paragraph",
            content: [
              { type: "text", text: "Halo " },
              { type: "text", text: "dunia", marks: [{ type: "bold" }] },
            ],
          },
        ],
      },
      { titlePage: false, pageNumbers: false },
    );
    const bytes = new Uint8Array(
      typeof blob.arrayBuffer === "function"
        ? await blob.arrayBuffer()
        : await new Response(blob).arrayBuffer(),
    );
    const file = new File([bytes], "Naskah_Uji.docx", {
      type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    });

    const result = await importDocumentFile(file);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.title).toBe("Naskah Uji");
      expect(result.words).toBeGreaterThanOrEqual(2);
      expect(result.paragraphs).toBeGreaterThanOrEqual(1);
    }
  });

  it("imports a Google Docs .html export and a .txt file", async () => {
    const htmlFile = new File(["<p>Kalimat dari <em>Google Docs</em>.</p>"], "Esai.html", {
      type: "text/html",
    });
    const htmlRes = await importDocumentFile(htmlFile);
    expect(htmlRes.ok).toBe(true);
    if (htmlRes.ok) {
      expect(htmlRes.title).toBe("Esai");
      expect(htmlRes.words).toBe(4);
    }

    const txtFile = new File(["Paragraf pertama.\n\nParagraf kedua."], "Catatan.txt", {
      type: "text/plain",
    });
    const txtRes = await importDocumentFile(txtFile);
    expect(txtRes.ok).toBe(true);
    if (txtRes.ok) {
      expect(txtRes.title).toBe("Catatan");
      expect(txtRes.words).toBe(4);
      expect(txtRes.paragraphs).toBe(2);
    }
  });

  it("rejects unsupported extensions, empty files, corrupt docx, and oversized files", async () => {
    const pdf = new File(["%PDF"], "naskah.pdf", { type: "application/pdf" });
    expect(await importDocumentFile(pdf)).toEqual({ ok: false, code: "unsupported" });

    const empty = new File(["   \n\n  "], "kosong.txt", { type: "text/plain" });
    expect(await importDocumentFile(empty)).toEqual({ ok: false, code: "empty" });

    const corrupt = new File(["not a zip"], "rusak.docx");
    expect(await importDocumentFile(corrupt)).toEqual({ ok: false, code: "corrupt" });

    const huge = new File(["x"], "besar.txt", { type: "text/plain" });
    Object.defineProperty(huge, "size", { value: MAX_IMPORT_FILE_BYTES + 1 });
    expect(await importDocumentFile(huge)).toEqual({ ok: false, code: "tooLarge" });
  });
});
