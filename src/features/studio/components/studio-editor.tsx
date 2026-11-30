"use client";

import type { Editor } from "@tiptap/react";
import { useCallback, useEffect, useState } from "react";
import { STUDIO_HREF } from "@/features/app-shell/nav";
import { EventEditorPanel } from "@/features/community/events/components/event-editor-panel";
import { useEventSave } from "@/features/community/events/use-event-save";
import { cn } from "@/lib/cn";
import { useT } from "@/lib/i18n/provider";
import { sameStats, type EditorStats } from "../editor-stats";
import { useOnlineStatus } from "../hooks/use-online-status";
import { useSendFromEditor } from "../hooks/use-send-from-editor";
import { useDocumentTargets } from "../hooks/use-document-targets";
import { useRestoreVersion } from "../hooks/use-restore-version";
import { useSidePanel } from "../hooks/use-side-panel";
import { useSprint } from "../hooks/use-sprint";
import { useSprintPanel } from "../hooks/use-sprint-panel";
import { useStudioDocument, type LoadState } from "../hooks/use-studio-document";
import { studioStore as store } from "../storage/store";
import { useDailyTarget } from "../hooks/use-daily-target";
import { useEditorMenu } from "../hooks/use-editor-menu";
import { useLeaveEditor } from "../hooks/use-leave-editor";
import { useMoveToTrash } from "../hooks/use-move-to-trash";
import { useViewMode } from "../hooks/use-view-mode";
import { useEditorSearchShortcut } from "../hooks/use-studio-search-shortcut";
import { EditorConflictDialog } from "./conflict-dialog";
import { EditorBar } from "./editor-bar";
import { EditorCanvas } from "./editor-canvas";
import { DocumentTargetsDialog } from "./document-targets-dialog";
import { ExportDialog } from "./export-dialog";
import { EditorUnavailable } from "./editor-states";
import { FocusHud } from "./focus-hud";
import { FormatBar } from "./format-bar";
import { EditorTools } from "./format/editor-tools";
import { PageLayoutDialog } from "./page-layout-dialog";
import { EditorStage } from "./preview/editor-stage";
import { SendToProjectDialog } from "./send-to-project-dialog";
import { SprintAnnouncer } from "./sprint-control";
import { StudioSearchDialog } from "./studio-search-dialog";
import { ReportProblemHost } from "@/features/support/components/report-problem-dialog";
import { VersionHistoryDrawer } from "./version-history-drawer";

/**
 * The writing area makes room for an open side panel, and sits lower in focus mode. Text is
 * written straight on the plain surface, with no box around it; only the Page Preview needs the
 * desk around its A5 sheets.
 */
function canvasClass(panelOpen: boolean, focusMode: boolean, preview: boolean) {
  return cn(
    "min-h-0 flex-1 overflow-auto px-4 pt-8 pb-32 md:px-12 md:pt-10 md:pb-24",
    preview ? "bg-canvas" : "bg-surface",
    "transition-[padding] duration-200 ease-out",
    panelOpen && !focusMode && "md:pr-100",
    focusMode && "studio-focus pt-4 md:pt-12",
  );
}

/** The whole screen: plain surface for writing, the desk colour behind the Page Preview sheets. */
const screenClass = (preview: boolean) =>
  cn("flex h-dvh flex-col", preview ? "bg-canvas" : "bg-surface");

/** The name shown in the bar while the document is not open (nothing while it is loading). */
function fallbackTitle(load: LoadState, t: ReturnType<typeof useT>["studioEditor"]) {
  return load === "error" || load === "missing" || load === "archived"
    ? t.states.fallbackTitle[load]
    : "";
}

/** The back arrow's target: the page the writer came from, or the document list. */
const backTarget = (backHref?: string) => backHref ?? STUDIO_HREF;

/** A new document has no id until it is first stored. */
const storedId = (id: string) => (id === "baru" ? null : id);

/**
 * Studio editor screen. Documents live on this device or Supabase (depending on auth).
 * `doc.title` is the document name (top bar & Studio list) and `doc.heading` is the writing title
 * inside the canvas (FB-3011-22).
 */
export function StudioEditor({
  documentId,
  eventId,
  folderId,
  backHref,
}: {
  documentId: string;
  eventId?: string;
  /** For a new document: the folder it is filed in once stored. */
  folderId?: string;
  /** Where the back arrow leads; the document list when absent. */
  backHref?: string;
}) {
  const t = useT().studioEditor;
  const { onSaved, flush: saveEventProgress } = useEventSave(eventId);
  const doc = useStudioDocument(documentId, store, onSaved, folderId);
  const online = useOnlineStatus();
  const target = useDailyTarget();
  const side = useSidePanel();
  const [focusMode, setFocusMode] = useState(false);
  const sprint = useSprint(doc.words);
  const sprintPanel = useSprintPanel(sprint);
  const [dialog, setDialog] = useState<
    "send" | "export" | "targets" | "search" | "layout" | "report" | null
  >(null);
  const [stats, setStats] = useState<EditorStats | null>(null);
  const [selection, setSelection] = useState<EditorStats | null>(null);
  const [editor, setEditor] = useState<Editor | null>(null);
  const openSearch = useCallback(() => setDialog("search"), []);
  const search = useEditorSearchShortcut(dialog, Boolean(doc.conflict), openSearch);

  // Equal values keep the previous object, so a cursor move does not re-render the editor screen.
  const onStatsChange = useCallback(
    (next: EditorStats) => setStats((prev) => (sameStats(prev, next) ? prev : next)),
    [],
  );
  const onSelectionStatsChange = useCallback(
    (next: EditorStats | null) => setSelection((prev) => (sameStats(prev, next) ? prev : next)),
    [],
  );

  const closePanel = side.close;
  const enterFocus = useCallback(() => {
    closePanel();
    setFocusMode(true);
  }, [closePanel]);

  // Escape leaves focus mode. A keyboard exit is instant, with no animation.
  useEffect(() => {
    if (!focusMode) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !document.querySelector("dialog[open]")) setFocusMode(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [focusMode]);

  const isEmpty = doc.title.trim() === "" && doc.heading.trim() === "" && doc.words === 0;
  const ready = doc.load === "ready";
  const { saveNow, getId } = doc;
  /** Opened and not empty: something is stored that can be trashed or given targets. */
  const stored = ready && !isEmpty;

  const openSend = useCallback(() => setDialog("send"), []);
  const openExport = useCallback(() => setDialog("export"), []);
  const openTargets = useCallback(() => setDialog("targets"), []);
  const openPageLayout = useCallback(() => setDialog("layout"), []);
  const openReport = useCallback(() => setDialog("report"), []);
  const view = useViewMode(editor, focusMode);
  const docTargets = useDocumentTargets(doc.targets, doc.words);
  const getContent = useCallback(() => editor?.getJSON() ?? null, [editor]);

  const closeDialog = useCallback(() => setDialog(null), []);
  const restoreVersion = useRestoreVersion(doc.restoreVersion, closePanel);
  const sendTo = useSendFromEditor({ saveNow, getId, closeDialog });

  const { goBack, saveBeforeLeaving } = useLeaveEditor(saveNow, saveEventProgress);

  const moveToTrash = useMoveToTrash(saveNow, getId, store);

  const menuItems = useEditorMenu({
    canTrash: stored,
    canSend: doc.words > 0,
    canExport: doc.words > 0,
    canTarget: stored,
    canHistory: stored,
    onFocus: enterFocus,
    onSend: openSend,
    onExport: openExport,
    onTargets: openTargets,
    onPageLayout: openPageLayout,
    onHistory: side.openVersions,
    onSprint: sprintPanel.show,
    onReport: openReport,
    onTrash: () => void moveToTrash(),
  });

  const toolbar = editor ? (
    focusMode ? (
      !view.showPreview && (
        <FormatBar compact editor={editor} layout={doc.layout} onLayoutChange={doc.setLayout} />
      )
    ) : (
      <EditorTools
        editor={editor}
        mode={view.mode}
        onModeChange={view.change}
        layout={doc.layout}
        onLayoutChange={doc.setLayout}
      />
    )
  ) : null;

  const body = ready ? (
    <EditorCanvas
      key={doc.editorKey}
      initialTitle={doc.initial.heading}
      title={doc.heading}
      initialContent={doc.initial.content}
      onTitleChange={doc.setHeading}
      onContentChange={doc.onContentChange}
      onStatsChange={onStatsChange}
      onSelectionStatsChange={onSelectionStatsChange}
      onEditorChange={setEditor}
      layout={doc.layout}
      autoFocusTitle={documentId === "baru" || (doc.words === 0 && doc.heading.trim() === "")}
    />
  ) : (
    <EditorUnavailable load={doc.load} onRetry={doc.reload} backHref={backTarget(backHref)} />
  );

  return (
    <div className={screenClass(view.showPreview)}>
      {!focusMode && (
        <EditorBar
          title={doc.title}
          words={doc.words}
          stats={stats}
          selection={selection}
          status={doc.status}
          savedAt={doc.savedAt}
          offline={!online}
          progress={doc.progress}
          target={target}
          empty={isEmpty}
          ready={ready}
          fallbackTitle={fallbackTitle(doc.load, t)}
          menuItems={menuItems}
          counterTarget={docTargets.counter}
          sprint={sprint}
          sprintOpen={sprintPanel.open}
          onSprintOpenChange={sprintPanel.setOpen}
          onBack={() => void goBack(backHref)}
          onTitleChange={doc.setTitle}
          onSearch={search.onOpen}
          onFocusMode={enterFocus}
        />
      )}
      {eventId && doc.load !== "archived" && (
        <EventEditorPanel
          eventId={eventId}
          documentId={documentId}
          onBack={(href) => void goBack(href)}
        />
      )}
      {toolbar}

      <EditorStage
        className={canvasClass(side.panel !== null, focusMode, view.showPreview)}
        showPreview={view.showPreview}
        preview={{ title: doc.heading, html: view.html, layout: doc.layout }}
      >
        {body}
      </EditorStage>

      {ready && focusMode && (
        <FocusHud
          status={isEmpty ? "draft" : doc.status}
          savedAt={doc.savedAt}
          words={doc.words}
          progress={doc.progress}
          target={target}
          sprint={sprint}
          onExit={() => setFocusMode(false)}
        />
      )}
      <SprintAnnouncer state={sprint.state} />
      {search.isOpen && (
        <StudioSearchDialog
          onClose={closeDialog}
          beforeNavigate={() => saveBeforeLeaving(!!eventId)}
        />
      )}
      <VersionHistoryDrawer
        open={side.panel === "versions" && !focusMode}
        onClose={side.close}
        store={store}
        docId={getId()}
        currentWords={doc.words}
        onRestore={restoreVersion}
      />
      <PageLayoutDialog
        open={dialog === "layout"}
        onClose={closeDialog}
        layout={doc.layout}
        onChange={doc.setLayout}
      />
      <DocumentTargetsDialog
        open={dialog === "targets"}
        onClose={closeDialog}
        words={doc.words}
        targets={doc.targets}
        today={docTargets.today}
        onChange={doc.setTargets}
      />
      <ExportDialog
        open={dialog === "export"}
        onClose={closeDialog}
        title={doc.heading}
        fileName={doc.title || doc.heading}
        layout={doc.layout}
        getContent={getContent}
      />
      <SendToProjectDialog
        open={dialog === "send"}
        onClose={closeDialog}
        docId={storedId(documentId)}
        onPick={sendTo}
      />

      <ReportProblemHost open={dialog === "report"} onClose={closeDialog} />
      <EditorConflictDialog conflict={doc.conflict} resolveConflict={doc.resolveConflict} />
    </div>
  );
}
