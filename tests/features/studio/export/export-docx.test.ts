import type { JSONContent } from "@tiptap/react";
import JSZip from "jszip";
import mammoth from "mammoth";
import { describe, expect, it } from "vitest";
import { DEFAULT_LAYOUT } from "@/features/studio/document-layout";
import { buildDocx } from "@/features/studio/export/export-docx";

const sampleDoc: JSONContent = {
  type: "doc",
  content: [
    {
      type: "heading",
      attrs: { level: 2, textAlign: "center" },
      content: [{ type: "text", text: "Bab Pertama" }],
    },
    {
      type: "paragraph",
      attrs: { textAlign: "justify" },
      content: [
        { type: "text", text: "Paragraf dengan " },
        { type: "text", text: "huruf tebal", marks: [{ type: "bold" }] },
        { type: "text", text: " dan " },
        { type: "text", text: "huruf miring", marks: [{ type: "italic" }] },
        { type: "text", text: "." },
      ],
    },
    {
      type: "blockquote",
      content: [{ type: "paragraph", content: [{ type: "text", text: "Kutipan penting." }] }],
    },
    {
      type: "bulletList",
      content: [
        {
          type: "listItem",
          content: [{ type: "paragraph", content: [{ type: "text", text: "Poin satu" }] }],
        },
        {
          type: "listItem",
          content: [{ type: "paragraph", content: [{ type: "text", text: "Poin dua" }] }],
        },
      ],
    },
    {
      type: "orderedList",
      content: [
        {
          type: "listItem",
          content: [{ type: "paragraph", content: [{ type: "text", text: "Langkah satu" }] }],
        },
      ],
    },
  ],
};

async function toArrayBuffer(blob: Blob): Promise<ArrayBuffer> {
  if (typeof blob.arrayBuffer === "function") return blob.arrayBuffer();
  return new Response(blob).arrayBuffer();
}

describe("buildDocx", () => {
  it("produces a valid DOCX archive that preserves title, headings, bold, italic, quotes, and lists", async () => {
    const blob = await buildDocx(
      "Senja di Pesisir",
      sampleDoc,
      { titlePage: false, pageNumbers: true },
      { ...DEFAULT_LAYOUT, font: "serif", sizePt: 13, marginMm: 25 },
    );

    expect(blob.size).toBeGreaterThan(0);
    const buf = await toArrayBuffer(blob);
    const header = new Uint8Array(buf.slice(0, 2));
    // DOCX is a ZIP container starting with "PK"
    expect(header[0]).toBe(0x50);
    expect(header[1]).toBe(0x4b);

    const { value: html } = await mammoth.convertToHtml({ buffer: Buffer.from(buf) });
    expect(html).toContain("Senja di Pesisir");
    expect(html).toContain("Bab Pertama");
    expect(html).toContain("<strong>huruf tebal</strong>");
    expect(html).toContain("<em>huruf miring</em>");
    expect(html).toContain("Kutipan penting.");
    expect(html).toContain("Poin satu");
    expect(html).toContain("Langkah satu");
  });

  it("supports titlePage option without errors", async () => {
    const blob = await buildDocx(
      "Halaman Depan",
      sampleDoc,
      { titlePage: true, pageNumbers: false },
      DEFAULT_LAYOUT,
    );
    const buf = await toArrayBuffer(blob);
    const { value: html } = await mammoth.convertToHtml({ buffer: Buffer.from(buf) });
    expect(html).toContain("Halaman Depan");
    expect(html).toContain("Bab Pertama");
  });

  it("aligns the title as the document layout says", async () => {
    for (const titlePage of [false, true]) {
      const blob = await buildDocx(
        "Rata Tengah",
        sampleDoc,
        { titlePage, pageNumbers: false },
        { ...DEFAULT_LAYOUT, titleAlign: "right" },
      );
      const zip = await JSZip.loadAsync(await toArrayBuffer(blob));
      const xml = await zip.file("word/document.xml")!.async("string");
      const title = xml.slice(0, xml.indexOf("Rata Tengah"));
      const paragraph = title.slice(
        title.lastIndexOf("<w:p>") >= 0 ? title.lastIndexOf("<w:p>") : title.lastIndexOf("<w:p "),
      );
      expect(paragraph).toContain('<w:jc w:val="right"/>');
    }
  });
});
