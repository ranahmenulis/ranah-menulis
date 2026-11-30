import type { JSONContent } from "@tiptap/react";
import { docStats } from "../editor-stats";
import { htmlToTiptap, plainTextToTiptap } from "./html-to-tiptap";

/** Raw file size cap before parsing so large uploads do not freeze the browser. */
export const MAX_IMPORT_FILE_BYTES = 10 * 1024 * 1024;
/** Serialized Tiptap JSON cap, matching `studio_documents.content` (2 MB) in Supabase. */
export const MAX_IMPORT_JSON_BYTES = 2 * 1024 * 1024;
/** Maximum title length, matching `studio_documents.title` (500 chars) in Supabase. */
export const MAX_IMPORT_TITLE_LENGTH = 500;

export const IMPORT_ACCEPT =
  ".docx,.html,.htm,.txt,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/html,text/plain";

export type ImportErrorCode = "unsupported" | "tooLarge" | "empty" | "corrupt";

export type ImportFileResult =
  | {
      ok: true;
      title: string;
      content: JSONContent;
      words: number;
      paragraphs: number;
    }
  | {
      ok: false;
      code: ImportErrorCode;
    };

type SupportedExtension = "docx" | "html" | "txt";

function extensionOf(fileName: string): SupportedExtension | null {
  const lower = fileName.trim().toLowerCase();
  if (lower.endsWith(".docx")) return "docx";
  if (lower.endsWith(".html") || lower.endsWith(".htm")) return "html";
  if (lower.endsWith(".txt")) return "txt";
  return null;
}

/** Derives a clean initial document title from an uploaded file name. */
export function titleFromFileName(fileName: string): string {
  return fileName
    .trim()
    .replace(/\.(docx|html|htm|txt)$/i, "")
    .replace(/[_]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, MAX_IMPORT_TITLE_LENGTH);
}

async function readArrayBuffer(file: File): Promise<ArrayBuffer> {
  if (typeof file.arrayBuffer === "function") return file.arrayBuffer();
  return new Response(file).arrayBuffer();
}

async function readText(file: File): Promise<string> {
  if (typeof file.text === "function") return file.text();
  return new Response(file).text();
}

/**
 * Parses a Word (`.docx`) or Google Docs export (`.docx`, `.html`, `.txt`) in the browser into
 * validated Studio Tiptap JSON ready to be stored as a new document.
 */
export async function importDocumentFile(file: File): Promise<ImportFileResult> {
  const ext = extensionOf(file.name);
  if (!ext) return { ok: false, code: "unsupported" };
  if (file.size > MAX_IMPORT_FILE_BYTES) return { ok: false, code: "tooLarge" };

  let content: JSONContent;
  try {
    if (ext === "docx") {
      const arrayBuffer = await readArrayBuffer(file);
      const mod = await import("mammoth");
      const mammoth = "convertToHtml" in mod ? mod : (mod as { default: typeof mod }).default;
      const input =
        typeof Buffer !== "undefined"
          ? { arrayBuffer, buffer: Buffer.from(arrayBuffer) }
          : { arrayBuffer };
      const result = await mammoth.convertToHtml(input);
      content = htmlToTiptap(result.value);
    } else if (ext === "html") {
      content = htmlToTiptap(await readText(file));
    } else {
      content = plainTextToTiptap(await readText(file));
    }
  } catch {
    return { ok: false, code: "corrupt" };
  }

  const stats = docStats(content);
  if (stats.words === 0) return { ok: false, code: "empty" };

  const jsonBytes = new TextEncoder().encode(JSON.stringify(content)).byteLength;
  if (jsonBytes > MAX_IMPORT_JSON_BYTES) return { ok: false, code: "tooLarge" };

  return {
    ok: true,
    title: titleFromFileName(file.name),
    content,
    words: stats.words,
    paragraphs: stats.paragraphs,
  };
}
