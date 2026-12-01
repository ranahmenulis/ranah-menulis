"use client";

import Placeholder from "@tiptap/extension-placeholder";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { useMemo } from "react";
import { useT } from "@/lib/i18n/provider";
import "@/features/studio/components/editor.css";
import { blocksFromDocument, blocksToDocument } from "../../doc-blocks";
import type { PostBlock } from "../../types";

// Module-level so a parent re-render (typing in the title) does not hand the editor new options:
// that would reset its attributes and drop the writing-surface class.
const BASE_EXTENSIONS = [
  StarterKit.configure({
    heading: false,
    bold: false,
    italic: false,
    bulletList: false,
    orderedList: false,
    listItem: false,
    listKeymap: false,
    code: false,
    codeBlock: false,
    strike: false,
    horizontalRule: false,
    link: false,
    underline: false,
  }),
];

type Props = {
  initialBlocks: PostBlock[];
  onBlocksChange: (blocks: PostBlock[]) => void;
};

/**
 * "Tulis langsung": plain body without a required title (client Wafiy, 1 Dec 2026 / FB-0112-02).
 * Only paragraphs and quotes exist (a line starting with ">" becomes a quote, Shift+Enter breaks
 * a line inside a poem); bold, lists, and links do not, because the public text is just text.
 */
export function DirectEditor({ initialBlocks, onBlocksChange }: Props) {
  const t = useT().compose.direct;
  const extensions = useMemo(
    () => [...BASE_EXTENSIONS, Placeholder.configure({ placeholder: t.placeholder })],
    [t.placeholder],
  );
  const editorProps = useMemo(
    () => ({ attributes: { class: "studio-prose", "aria-label": t.bodyLabel } }),
    [t.bodyLabel],
  );

  const editor = useEditor({
    immediatelyRender: false,
    content: blocksToDocument(initialBlocks),
    extensions,
    editorProps,
    onUpdate: ({ editor: e }) => onBlocksChange(blocksFromDocument(e.getJSON())),
  });

  return (
    <div className="flex flex-1 flex-col">
      <EditorContent editor={editor} className="min-h-36 grow" />
    </div>
  );
}
