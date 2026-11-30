import { describe, expect, it } from "vitest";
import { htmlToTiptap, plainTextToTiptap } from "@/features/studio/import/html-to-tiptap";

describe("htmlToTiptap", () => {
  it("maps headings, paragraphs, marks, alignment, blockquotes, and lists to STD-01 JSON", () => {
    const html = `
      <script>alert(1)</script>
      <style>body { color: red; }</style>
      <h1 style="text-align: center">Judul Utama</h1>
      <h4 align="right">Subbagian</h4>
      <p style="text-align: justify">Halo <strong>tebal</strong> dan <em>miring</em><br>baris dua.</p>
      <blockquote><p>Kutipan lama</p></blockquote>
      <ul><li>Apel</li><li>Jeruk</li></ul>
      <ol start="2"><li>Kedua</li></ol>
      <table><tr><td>Kolom A</td><td>Kolom B</td></tr></table>
    `;

    const doc = htmlToTiptap(html);
    expect(doc.type).toBe("doc");
    expect(doc.content).toEqual([
      {
        type: "heading",
        attrs: { level: 2, textAlign: "center" },
        content: [{ type: "text", text: "Judul Utama" }],
      },
      {
        type: "heading",
        attrs: { level: 3, textAlign: "right" },
        content: [{ type: "text", text: "Subbagian" }],
      },
      {
        type: "paragraph",
        attrs: { textAlign: "justify" },
        content: [
          { type: "text", text: "Halo " },
          { type: "text", text: "tebal", marks: [{ type: "bold" }] },
          { type: "text", text: " dan " },
          { type: "text", text: "miring", marks: [{ type: "italic" }] },
          { type: "hardBreak" },
          { type: "text", text: "baris dua." },
        ],
      },
      {
        type: "blockquote",
        content: [{ type: "paragraph", content: [{ type: "text", text: "Kutipan lama" }] }],
      },
      {
        type: "bulletList",
        content: [
          {
            type: "listItem",
            content: [{ type: "paragraph", content: [{ type: "text", text: "Apel" }] }],
          },
          {
            type: "listItem",
            content: [{ type: "paragraph", content: [{ type: "text", text: "Jeruk" }] }],
          },
        ],
      },
      {
        type: "orderedList",
        attrs: { start: 2 },
        content: [
          {
            type: "listItem",
            content: [{ type: "paragraph", content: [{ type: "text", text: "Kedua" }] }],
          },
        ],
      },
      {
        type: "paragraph",
        content: [{ type: "text", text: "Kolom A — Kolom B" }],
      },
    ]);
  });

  it("returns an empty paragraph fallback when HTML has no text", () => {
    expect(htmlToTiptap("<div>   </div>")).toEqual({
      type: "doc",
      content: [{ type: "paragraph" }],
    });
  });
});

describe("plainTextToTiptap", () => {
  it("splits blank lines into paragraphs and keeps single line breaks as hardBreak", () => {
    const doc = plainTextToTiptap("Baris satu\nBaris dua\r\n\r\nParagraf kedua");
    expect(doc).toEqual({
      type: "doc",
      content: [
        {
          type: "paragraph",
          content: [
            { type: "text", text: "Baris satu" },
            { type: "hardBreak" },
            { type: "text", text: "Baris dua" },
          ],
        },
        {
          type: "paragraph",
          content: [{ type: "text", text: "Paragraf kedua" }],
        },
      ],
    });
  });
});
