import type { JSONContent } from "@tiptap/react";
import type { TextAlignment } from "../export/export-blocks";

type InlineMark = { bold?: boolean; italic?: boolean };

const IGNORED_TAGS = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "TEMPLATE", "META", "LINK", "TITLE"]);
const ALIGN_VALUES = new Set<TextAlignment>(["left", "center", "right", "justify"]);

function readAlignment(el: Element): TextAlignment | undefined {
  const style = el.getAttribute("style") ?? "";
  const match = /text-align\s*:\s*(left|center|right|justify)/i.exec(style);
  const raw = (match?.[1] ?? el.getAttribute("align") ?? "").toLowerCase() as TextAlignment;
  return ALIGN_VALUES.has(raw) ? raw : undefined;
}

function marksFromElement(el: Element, inherited: InlineMark): InlineMark {
  const tag = el.tagName;
  const style = el.getAttribute("style") ?? "";
  const isBold =
    inherited.bold ||
    tag === "STRONG" ||
    tag === "B" ||
    /font-weight\s*:\s*(bold|[6-9]00)/i.test(style);
  const isItalic =
    inherited.italic || tag === "EM" || tag === "I" || /font-style\s*:\s*italic/i.test(style);
  return {
    ...(isBold ? { bold: true } : {}),
    ...(isItalic ? { italic: true } : {}),
  };
}

function makeTextNode(text: string, mark: InlineMark): JSONContent {
  const marks: { type: string }[] = [];
  if (mark.bold) marks.push({ type: "bold" });
  if (mark.italic) marks.push({ type: "italic" });
  return marks.length > 0 ? { type: "text", text, marks } : { type: "text", text };
}

function collectInline(node: Node, mark: InlineMark, out: JSONContent[]): void {
  if (node.nodeType === 3) {
    const raw = (node.textContent ?? "").replace(/\r?\n/g, " ");
    if (raw) out.push(makeTextNode(raw, mark));
    return;
  }
  if (node.nodeType !== 1) return;
  const el = node as Element;
  if (IGNORED_TAGS.has(el.tagName)) return;
  if (el.tagName === "BR") {
    out.push({ type: "hardBreak" });
    return;
  }
  const nextMark = marksFromElement(el, mark);
  for (const child of Array.from(el.childNodes)) {
    collectInline(child, nextMark, out);
  }
}

function trimInline(nodes: JSONContent[]): JSONContent[] {
  const cleaned = nodes.filter((n) => n.type !== "text" || Boolean(n.text));
  while (cleaned.length > 0 && cleaned[0].type === "hardBreak") cleaned.shift();
  while (cleaned.length > 0 && cleaned[cleaned.length - 1].type === "hardBreak") cleaned.pop();
  return cleaned;
}

function paragraphNode(content: JSONContent[], align?: TextAlignment): JSONContent | null {
  const trimmed = trimInline(content);
  const hasText = trimmed.some((n) => n.type === "text" && (n.text ?? "").trim() !== "");
  if (!hasText) return null;
  return {
    type: "paragraph",
    ...(align && align !== "left" ? { attrs: { textAlign: align } } : {}),
    content: trimmed,
  };
}

function headingLevelOf(tag: string): 2 | 3 {
  return tag === "H1" || tag === "H2" ? 2 : 3;
}

function extractList(el: Element, ordered: boolean): JSONContent | null {
  const items: JSONContent[] = [];
  for (const child of Array.from(el.children)) {
    if (child.tagName !== "LI") continue;
    const inline: JSONContent[] = [];
    collectInline(child, {}, inline);
    const para = paragraphNode(inline);
    if (para) items.push({ type: "listItem", content: [para] });
  }
  if (items.length === 0) return null;
  if (ordered) {
    const start = Number.parseInt(el.getAttribute("start") ?? "1", 10);
    return {
      type: "orderedList",
      ...(Number.isFinite(start) && start > 1 ? { attrs: { start } } : {}),
      content: items,
    };
  }
  return { type: "bulletList", content: items };
}

function extractTable(el: Element): JSONContent[] {
  const rows: JSONContent[] = [];
  for (const tr of Array.from(el.querySelectorAll("tr"))) {
    const cells = Array.from(tr.children)
      .filter((c) => c.tagName === "TD" || c.tagName === "TH")
      .map((c) => (c.textContent ?? "").replace(/\s+/g, " ").trim())
      .filter(Boolean);
    if (cells.length > 0) {
      rows.push({ type: "paragraph", content: [{ type: "text", text: cells.join(" — ") }] });
    }
  }
  return rows;
}

function extractBlockquote(el: Element): JSONContent | null {
  const inner: JSONContent[] = [];
  walkBlocks(el, inner);
  const paragraphs = inner.filter((n) => n.type === "paragraph");
  if (paragraphs.length === 0) {
    const inline: JSONContent[] = [];
    collectInline(el, {}, inline);
    const p = paragraphNode(inline);
    return p ? { type: "blockquote", content: [p] } : null;
  }
  return { type: "blockquote", content: paragraphs };
}

function hasBlockChild(el: Element): boolean {
  const blocks = new Set([
    "P",
    "DIV",
    "SECTION",
    "ARTICLE",
    "MAIN",
    "HEADER",
    "H1",
    "H2",
    "H3",
    "H4",
    "H5",
    "H6",
    "UL",
    "OL",
    "BLOCKQUOTE",
    "TABLE",
  ]);
  return Array.from(el.children).some((c) => blocks.has(c.tagName));
}

const CONTAINER_TAGS = new Set(["DIV", "SECTION", "ARTICLE", "MAIN", "HEADER"]);

function extractHeading(el: Element): JSONContent | null {
  const inline: JSONContent[] = [];
  collectInline(el, {}, inline);
  const trimmed = trimInline(inline);
  if (!trimmed.some((n) => n.type === "text" && (n.text ?? "").trim() !== "")) return null;
  const align = readAlignment(el);
  return {
    type: "heading",
    attrs: {
      level: headingLevelOf(el.tagName),
      ...(align && align !== "left" ? { textAlign: align } : {}),
    },
    content: trimmed,
  };
}

function extractParagraph(el: Element): JSONContent | null {
  const inline: JSONContent[] = [];
  collectInline(el, {}, inline);
  return paragraphNode(inline, readAlignment(el));
}

/** Converts a block-level element into Studio nodes, or returns `null` if it is inline. */
function convertBlockElement(el: Element, out: JSONContent[]): boolean {
  const tag = el.tagName;
  if (/^H[1-6]$/.test(tag)) {
    const heading = extractHeading(el);
    if (heading) out.push(heading);
    return true;
  }
  if (tag === "P") {
    const p = extractParagraph(el);
    if (p) out.push(p);
    return true;
  }
  if (tag === "BLOCKQUOTE") {
    const q = extractBlockquote(el);
    if (q) out.push(q);
    return true;
  }
  if (tag === "UL" || tag === "OL") {
    const list = extractList(el, tag === "OL");
    if (list) out.push(list);
    return true;
  }
  if (tag === "TABLE") {
    out.push(...extractTable(el));
    return true;
  }
  if (CONTAINER_TAGS.has(tag)) {
    if (hasBlockChild(el)) walkBlocks(el, out);
    else {
      const p = extractParagraph(el);
      if (p) out.push(p);
    }
    return true;
  }
  return false;
}

const BLOCK_TAGS = new Set(["P", "BLOCKQUOTE", "UL", "OL", "TABLE", ...CONTAINER_TAGS]);
const isBlockTag = (tag: string) => BLOCK_TAGS.has(tag) || /^H[1-6]$/.test(tag);

function walkBlocks(container: Node, out: JSONContent[]): void {
  let looseInline: JSONContent[] = [];
  const flushLoose = () => {
    const p = paragraphNode(looseInline);
    if (p) out.push(p);
    looseInline = [];
  };

  for (const child of Array.from(container.childNodes)) {
    if (child.nodeType === 3) {
      const text = (child.textContent ?? "").replace(/\r?\n/g, " ");
      if (text.trim()) looseInline.push({ type: "text", text });
      continue;
    }
    if (child.nodeType !== 1) continue;
    const el = child as Element;
    if (IGNORED_TAGS.has(el.tagName)) continue;

    if (isBlockTag(el.tagName)) {
      flushLoose();
      convertBlockElement(el, out);
      continue;
    }
    collectInline(el, {}, looseInline);
  }
  flushLoose();
}

/**
 * Converts HTML (from Mammoth `.docx` or Google Docs `.html` export) into strictly STD-01
 * compliant Studio Tiptap JSON: paragraphs, headings (H2/H3), bold, italic, blockquotes, lists,
 * hard breaks, and text alignment. Scripts, styles, and empty text nodes are stripped.
 */
export function htmlToTiptap(html: string): JSONContent {
  const doc = new DOMParser().parseFromString(html, "text/html");
  const blocks: JSONContent[] = [];
  walkBlocks(doc.body, blocks);
  return {
    type: "doc",
    content: blocks.length > 0 ? blocks : [{ type: "paragraph" }],
  };
}

/** Converts plain text (`.txt`) into Studio Tiptap JSON paragraphs, keeping single line breaks. */
export function plainTextToTiptap(text: string): JSONContent {
  const normalized = text.replace(/\r\n?/g, "\n").trim();
  if (!normalized) return { type: "doc", content: [{ type: "paragraph" }] };

  const chunks = normalized.split(/\n\s*\n/);
  const blocks: JSONContent[] = [];

  for (const chunk of chunks) {
    const lines = chunk
      .split("\n")
      .map((line) => line.trimEnd())
      .filter((line) => line.trim() !== "");
    if (lines.length === 0) continue;
    const content: JSONContent[] = [];
    lines.forEach((line, index) => {
      if (index > 0) content.push({ type: "hardBreak" });
      content.push({ type: "text", text: line });
    });
    blocks.push({ type: "paragraph", content });
  }

  return {
    type: "doc",
    content: blocks.length > 0 ? blocks : [{ type: "paragraph" }],
  };
}
