"use client";

import type { JSONContent } from "@tiptap/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { emptyLog, type DailyLog } from "../daily-progress";
import { isArchivedDocument } from "../document-archive";
import { DEFAULT_LAYOUT, type DocumentLayout } from "../document-layout";
import { type DocumentTarget } from "../document-targets";
import { type DocumentVersion } from "../versions";
import { useFlushOnLeave } from "./use-flush-on-leave";
import type { DocumentStore, StudioDocument } from "../storage/document-store";
import {
  AUTOSAVE_DELAY_MS,
  RETRY_DELAY_MS,
  blankInitial,
  blankLatest,
  existingFolderId,
  isBlankDraft,
  latestOf,
  restoredLatest,
  saveInputOf,
  type Conflict,
  type ConflictChoice,
  type LatestDocument,
  type LoadState,
  type SaveStatus,
  storeRestoreSnapshot,
} from "./document-state";

export type { Conflict, ConflictChoice, LoadState, SaveStatus };

/**
 * Loads one document and keeps it saved with optimistic concurrency control.
 * "baru" opens an empty draft that is only stored once something is written.
 */
export function useStudioDocument(
  documentId: string,
  store: DocumentStore,
  onSaved?: (doc: StudioDocument) => void,
  folderId?: string,
) {
  const isNew = documentId === "baru";
  const [load, setLoad] = useState<LoadState>(isNew ? "ready" : "loading");
  const [attempt, setAttempt] = useState(0);
  const [initial, setInitial] = useState<{ title: string; heading: string; content: JSONContent }>(
    blankInitial,
  );
  const [editorKey, setEditorKey] = useState(0);
  const [title, setTitleState] = useState("");
  const [heading, setHeadingState] = useState("");
  const [words, setWords] = useState(0);
  const [targets, setTargetsState] = useState<DocumentTarget[]>([]);
  const [layout, setLayoutState] = useState<DocumentLayout | undefined>(undefined);
  const [status, setStatus] = useState<SaveStatus>("draft");
  const [savedAt, setSavedAt] = useState<Date | null>(null);
  const [progress, setProgress] = useState<DailyLog>(emptyLog());
  const [conflict, setConflict] = useState<Conflict | null>(null);

  const id = useRef(isNew ? "" : documentId);
  const version = useRef(0);
  const newFolder = useRef<string | null>(null);
  const latest = useRef<LatestDocument>(blankLatest());
  const dirty = useRef(false);
  const activityBaseWords = useRef<number | null | undefined>(undefined);
  const inFlight = useRef(false);
  const blocked = useRef(false);
  const timer = useRef<number | undefined>(undefined);
  const flushAgain = useRef<() => void>(() => {});

  const applyLoaded = useCallback((doc: StudioDocument) => {
    latest.current = latestOf(doc);
    const { targets: stored, layout: layoutOfDoc, heading: h } = latest.current;
    setLayoutState(layoutOfDoc);
    setInitial({ title: doc.title, heading: h, content: doc.content });
    setTitleState(doc.title);
    setHeadingState(h);
    setWords(doc.wordCount);
    setTargetsState(stored);
    setSavedAt(new Date(doc.updatedAt));
    setEditorKey((k) => k + 1);
  }, []);

  const flush = useCallback(async () => {
    window.clearTimeout(timer.current);
    const { title: t, heading: h, words: w } = latest.current;
    if (!dirty.current || inFlight.current || blocked.current) return;
    if (isBlankDraft(version.current, t, h, w)) return;

    inFlight.current = true;
    dirty.current = false;
    let failed = false;
    setStatus("saving");
    try {
      const input = saveInputOf(
        id.current,
        latest.current,
        version.current === 0,
        newFolder.current,
      );
      const result = await store.save(input, version.current, {
        activityBaseWords: activityBaseWords.current,
      });
      if (result.ok) {
        activityBaseWords.current = undefined;
        version.current = result.doc.version;
        setProgress(result.progress);
        setSavedAt(new Date(result.doc.updatedAt));
        setStatus(dirty.current ? "saving" : "saved");
        onSaved?.(result.doc);
        if (isNew && window.location.pathname !== `/studio/${id.current}`) {
          window.history.replaceState(null, "", `/studio/${id.current}`);
        }
      } else {
        blocked.current = true;
        dirty.current = true;
        setConflict({ local: input, remote: result.conflict });
        setStatus("saved");
      }
    } catch {
      failed = true;
      dirty.current = true;
      setStatus("failed");
      timer.current = window.setTimeout(() => flushAgain.current(), RETRY_DELAY_MS);
    } finally {
      inFlight.current = false;
      if (dirty.current && !blocked.current && !failed) flushAgain.current();
    }
  }, [store, isNew, onSaved]);

  useEffect(() => {
    flushAgain.current = () => void flush();
  }, [flush]);

  const schedule = useCallback(() => {
    dirty.current = true;
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => void flush(), AUTOSAVE_DELAY_MS);
  }, [flush]);

  const resetToBlankDraft = useCallback(() => {
    window.clearTimeout(timer.current);
    version.current = 0;
    dirty.current = false;
    blocked.current = false;
    activityBaseWords.current = undefined;
    newFolder.current = null;
    latest.current = blankLatest();
    setInitial(blankInitial());
    setTitleState("");
    setHeadingState("");
    setWords(0);
    setTargetsState([]);
    setLayoutState(undefined);
    setStatus("draft");
    setSavedAt(null);
    setConflict(null);
    setEditorKey((k) => k + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;
    if (isNew) {
      if (id.current) resetToBlankDraft();
      id.current = crypto.randomUUID();
    }
    (async () => {
      try {
        const [doc, today, folder] = await Promise.all([
          isNew ? Promise.resolve(null) : store.get(documentId),
          store.today(),
          isNew ? existingFolderId(store, folderId) : Promise.resolve(null),
        ]);
        if (cancelled) return;
        setProgress(today);
        if (isNew) {
          newFolder.current = folder;
          return;
        }
        if (!doc) return setLoad("missing");
        if (isArchivedDocument(doc)) return setLoad("archived");
        version.current = doc.version;
        applyLoaded(doc);
        setStatus("saved");
        setLoad("ready");
      } catch {
        if (!cancelled) setLoad("error");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [documentId, isNew, store, attempt, folderId, resetToBlankDraft, applyLoaded]);

  useFlushOnLeave(flush);

  const saveNow = useCallback(async () => {
    let writes = 0;
    for (let waits = 0; waits < 100; waits++) {
      if (blocked.current) return false;
      if (inFlight.current) {
        await new Promise((resolve) => window.setTimeout(resolve, 50));
        continue;
      }
      const { title: t, heading: h, words: w } = latest.current;
      if (!dirty.current || isBlankDraft(version.current, t, h, w)) return true;
      if (writes++ >= 3) return false;
      await flush();
    }
    return false;
  }, [flush]);

  const getId = useCallback(() => id.current, []);

  const updateField = useCallback(
    <K extends keyof LatestDocument>(key: K, value: LatestDocument[K]) => {
      latest.current[key] = value;
      schedule();
    },
    [schedule],
  );
  const setTitle = useCallback(
    (v: string) => (setTitleState(v), updateField("title", v)),
    [updateField],
  );
  const setHeading = useCallback(
    (v: string) => (setHeadingState(v), updateField("heading", v)),
    [updateField],
  );
  const setTargets = useCallback(
    (v: DocumentTarget[]) => (setTargetsState(v), updateField("targets", v)),
    [updateField],
  );
  const setLayout = useCallback(
    (v: DocumentLayout) => (setLayoutState(v), updateField("layout", v)),
    [updateField],
  );
  const onContentChange = useCallback(
    (content: JSONContent, wordCount: number) => {
      latest.current.content = content;
      latest.current.words = wordCount;
      setWords(wordCount);
      schedule();
    },
    [schedule],
  );

  const restoreVersion = useCallback(
    async (target: DocumentVersion) => {
      if (!id.current || blocked.current || !(await saveNow()) || version.current === 0) {
        return false;
      }
      if (!(await storeRestoreSnapshot(store, id.current, version.current, latest.current))) {
        return false;
      }
      const next = restoredLatest(target, latest.current);
      latest.current = next;
      activityBaseWords.current = next.words;
      setInitial({ title: next.title, heading: next.heading, content: next.content });
      setTitleState(next.title);
      setHeadingState(next.heading);
      setWords(next.words);
      setEditorKey((k) => k + 1);
      schedule();
      return true;
    },
    [store, saveNow, schedule],
  );

  const resolveConflict = useCallback(
    async (choice: ConflictChoice) => {
      if (!conflict) return;
      const { remote } = conflict;
      if (choice === "both") {
        await store.duplicate(remote, `${remote.title || "Tanpa judul"} (versi lain)`);
      }
      version.current = remote.version;
      blocked.current = false;
      setConflict(null);
      if (choice === "remote") {
        activityBaseWords.current = undefined;
        dirty.current = false;
        applyLoaded(remote);
      } else {
        activityBaseWords.current = null;
        await flush();
      }
    },
    [conflict, store, flush, applyLoaded],
  );

  return {
    load,
    reload: () => {
      setLoad("loading");
      setAttempt((n) => n + 1);
    },
    initial,
    editorKey,
    title,
    setTitle,
    heading,
    setHeading,
    words,
    targets,
    setTargets,
    layout: layout ?? DEFAULT_LAYOUT,
    setLayout,
    onContentChange,
    status:
      status === "draft" && (title.trim() !== "" || heading.trim() !== "" || words > 0)
        ? "saving"
        : status,
    savedAt,
    progress,
    conflict,
    resolveConflict,
    saveNow,
    getId,
    restoreVersion,
  };
}
