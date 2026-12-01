import type { JSONContent } from "@tiptap/react";
import {
  AlignmentType,
  BorderStyle,
  Document,
  Footer,
  HeadingLevel,
  LevelFormat,
  LineRuleType,
  Packer,
  PageBreak,
  PageNumber,
  Paragraph,
  TextRun,
  convertMillimetersToTwip,
  type INumberingOptions,
} from "docx";
import {
  DEFAULT_LAYOUT,
  PAGE_MM,
  TITLE_PT,
  type DocumentLayout,
  type LayoutFont,
} from "../document-layout";
import {
  exportRichBlocks,
  type InlineRun,
  type RichExportBlock,
  type TextAlignment,
} from "./export-blocks";
import type { PdfOptions } from "./export-pdf";

export type DocxOptions = PdfOptions;

export const DOCX_FONT_FOR: Record<LayoutFont, string> = {
  times: "Times New Roman",
  sans: "Inter",
  serif: "Merriweather",
};

const BULLET_REF = "studio-bullets";
const numberRef = (listId: number) => `studio-numbers-${listId}`;

function alignmentOf(align: TextAlignment) {
  switch (align) {
    case "center":
      return AlignmentType.CENTER;
    case "right":
      return AlignmentType.RIGHT;
    case "justify":
      return AlignmentType.JUSTIFIED;
    default:
      return AlignmentType.LEFT;
  }
}

function toTextRuns(
  runs: InlineRun[],
  font: string,
  sizeHalfPt: number,
  defaults?: { bold?: boolean; italics?: boolean },
): TextRun[] {
  return runs.map((run) =>
    run.break
      ? new TextRun({ break: 1 })
      : new TextRun({
          text: run.text,
          font,
          size: sizeHalfPt,
          bold: run.bold || defaults?.bold || undefined,
          italics: run.italic || defaults?.italics || undefined,
        }),
  );
}

function numberingConfig(blocks: RichExportBlock[], font: string): INumberingOptions["config"] {
  const configs: Array<INumberingOptions["config"][number]> = [
    {
      reference: BULLET_REF,
      levels: [
        {
          level: 0,
          format: LevelFormat.BULLET,
          text: "•",
          alignment: AlignmentType.LEFT,
          style: {
            paragraph: {
              indent: {
                left: convertMillimetersToTwip(9),
                hanging: convertMillimetersToTwip(4.5),
              },
            },
            run: { font },
          },
        },
      ],
    },
  ];

  const seenLists = new Set<number>();
  for (const block of blocks) {
    if (block.kind !== "number" || seenLists.has(block.listId)) continue;
    seenLists.add(block.listId);
    configs.push({
      reference: numberRef(block.listId),
      levels: [
        {
          level: 0,
          format: LevelFormat.DECIMAL,
          text: "%1.",
          start: block.start,
          alignment: AlignmentType.LEFT,
          style: {
            paragraph: {
              indent: {
                left: convertMillimetersToTwip(9),
                hanging: convertMillimetersToTwip(4.5),
              },
            },
            run: { font },
          },
        },
      ],
    });
  }

  return configs;
}

function paragraphFor(
  block: RichExportBlock,
  font: string,
  layout: DocumentLayout,
  lineTwips: number,
  pageBreakBefore: boolean,
): Paragraph {
  const bodyHalfPt = layout.sizePt * 2;
  const afterParagraph = Math.round(layout.sizePt * 12);

  switch (block.kind) {
    case "heading": {
      const sizePt = Math.round(layout.sizePt * (block.level === 2 ? 1.35 : 1.15) * 10) / 10;
      return new Paragraph({
        heading: block.level === 2 ? HeadingLevel.HEADING_2 : HeadingLevel.HEADING_3,
        alignment: alignmentOf(block.align),
        pageBreakBefore,
        spacing: {
          before: Math.round(sizePt * 14),
          after: Math.round(sizePt * 8),
          line: lineTwips,
          lineRule: LineRuleType.AUTO,
        },
        children: toTextRuns(block.runs, font, Math.round(sizePt * 2), { bold: true }),
      });
    }
    case "quote":
      return new Paragraph({
        pageBreakBefore,
        indent: { left: convertMillimetersToTwip(10) },
        border: {
          left: { style: BorderStyle.SINGLE, size: 12, space: 8, color: "999999" },
        },
        spacing: { after: afterParagraph, line: lineTwips, lineRule: LineRuleType.AUTO },
        children: toTextRuns(block.runs, font, bodyHalfPt, { italics: true }),
      });
    case "bullet":
      return new Paragraph({
        pageBreakBefore,
        numbering: { reference: BULLET_REF, level: 0 },
        spacing: {
          after: Math.round(layout.sizePt * 6),
          line: lineTwips,
          lineRule: LineRuleType.AUTO,
        },
        children: toTextRuns(block.runs, font, bodyHalfPt),
      });
    case "number":
      return new Paragraph({
        pageBreakBefore,
        numbering: { reference: numberRef(block.listId), level: 0 },
        spacing: {
          after: Math.round(layout.sizePt * 6),
          line: lineTwips,
          lineRule: LineRuleType.AUTO,
        },
        children: toTextRuns(block.runs, font, bodyHalfPt),
      });
    default:
      return new Paragraph({
        alignment: alignmentOf(block.align),
        pageBreakBefore,
        spacing: { after: afterParagraph, line: lineTwips, lineRule: LineRuleType.AUTO },
        children: toTextRuns(block.runs, font, bodyHalfPt),
      });
  }
}

/**
 * Builds a Word (.docx) document in the browser, on A5 paper with the document's margin, font,
 * size, line spacing, and rich inline formatting (bold, italic, headings, quotes, lists, alignment).
 */
export async function buildDocx(
  title: string,
  content: JSONContent,
  options: DocxOptions,
  layout: DocumentLayout = DEFAULT_LAYOUT,
): Promise<Blob> {
  const font = DOCX_FONT_FOR[layout.font];
  const margin = convertMillimetersToTwip(layout.marginMm);
  const lineTwips = Math.round(layout.lineSpacing * 240);
  const blocks = exportRichBlocks(content);
  const heading = title.trim();
  const children: Paragraph[] = [];

  if (options.titlePage && heading) {
    children.push(
      new Paragraph({
        alignment: alignmentOf(layout.titleAlign),
        spacing: { before: convertMillimetersToTwip(60), after: convertMillimetersToTwip(12) },
        children: [new TextRun({ text: heading, font, size: 56, bold: true })],
      }),
    );
    if (blocks.length === 0) {
      children.push(new Paragraph({ children: [new PageBreak()] }));
    }
  } else if (heading) {
    children.push(
      new Paragraph({
        heading: HeadingLevel.TITLE,
        alignment: alignmentOf(layout.titleAlign),
        spacing: { after: Math.round(TITLE_PT * 18), line: Math.round(1.3 * 240) },
        children: [new TextRun({ text: heading, font, size: TITLE_PT * 2, bold: true })],
      }),
    );
  }

  blocks.forEach((block, index) => {
    const startNewPage = Boolean(options.titlePage && heading && index === 0);
    children.push(paragraphFor(block, font, layout, lineTwips, startNewPage));
  });

  if (children.length === 0) {
    children.push(new Paragraph({}));
  }

  const doc = new Document({
    numbering: { config: numberingConfig(blocks, font) },
    sections: [
      {
        properties: {
          page: {
            size: {
              width: convertMillimetersToTwip(PAGE_MM.width),
              height: convertMillimetersToTwip(PAGE_MM.height),
            },
            margin: { top: margin, right: margin, bottom: margin, left: margin },
          },
        },
        ...(options.pageNumbers
          ? {
              footers: {
                default: new Footer({
                  children: [
                    new Paragraph({
                      alignment: AlignmentType.CENTER,
                      children: [new TextRun({ children: [PageNumber.CURRENT], font, size: 20 })],
                    }),
                  ],
                }),
              },
            }
          : {}),
        children,
      },
    ],
  });

  return Packer.toBlob(doc);
}
