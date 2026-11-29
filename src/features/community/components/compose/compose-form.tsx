"use client";

import Link from "next/link";
import type { Dispatch } from "react";
import { Button } from "@/components/ui/button";
import { ErrorBanner } from "@/components/ui/states";
import { cardClass } from "@/components/ui/card";
import { NEW_POST_HREF } from "@/features/app-shell/nav";
import { cn } from "@/lib/cn";
import { useLocale, useT } from "@/lib/i18n/provider";
import {
  canSaveDraft,
  missingHint,
  publicBlocks,
  type ComposeAction,
  type ComposeState,
} from "../../compose-state";
import { wordsOf } from "../../post-model";
import type { StoredPost } from "../../storage/post-store";
import { DirectEditor } from "./direct-editor";
import { PreviewPanel } from "./preview-panel";
import { SettingsPanel } from "./settings-panel";
import { WordCounter } from "./word-counter";

/** The writing card: the paper of the post, like the sheet in the Studio editor. */
const writeCard = cn(
  "rounded-2xl border border-line bg-surface p-5 shadow-card md:px-10 md:py-9",
  // The sheet wakes up while you write on it.
  "transition-[border-color,box-shadow] duration-200 focus-within:border-accent/50 focus-within:shadow-float",
);

/** The editor card fills the screen height, so it never ends halfway down the page. */
const directCard = cn(
  writeCard,
  "flex flex-col md:min-h-[calc(100dvh-3.5rem-var(--safe-top)-7.5rem)]",
);

type Props = {
  state: ComposeState;
  dispatch: Dispatch<ComposeAction>;
  drafts: StoredPost[];
  failed: "publish" | "draft" | null;
  busy: boolean;
  onPublish: () => void;
  onSaveDraft: () => void;
};

function PublishFailed({ failed, onPublish }: Pick<Props, "failed" | "onPublish">) {
  const t = useT().compose.form;
  if (failed !== "publish") return null;
  return (
    <div className="mt-6">
      <ErrorBanner
        action={
          <Button variant="secondary" size="sm" className="-my-1" onClick={onPublish}>
            {t.publishAgain}
          </Button>
        }
      >
        {t.publishFailed}
      </ErrorBanner>
    </div>
  );
}

function DraftLinks({ drafts }: { drafts: StoredPost[] }) {
  const t = useT().compose.form;
  if (drafts.length === 0) return null;
  return (
    <p className="mt-4 text-sm text-ink-muted">
      {t.draftLinks}{" "}
      {drafts.slice(0, 3).map((d, i) => (
        <span key={d.id}>
          {i > 0 && ", "}
          <Link href={`${NEW_POST_HREF}/${d.id}`} className="text-ink underline underline-offset-3">
            {d.title || t.untitled}
          </Link>
        </span>
      ))}
    </p>
  );
}

function PhoneFooter(p: { words: number; draftDisabled: boolean; onSaveDraft: () => void }) {
  const t = useT().compose.form;
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 flex h-14 items-center gap-3 border-t border-line bg-surface px-4 pb-[env(safe-area-inset-bottom)] md:hidden">
      <WordCounter words={p.words} compact className="min-w-0 flex-1" />
      <Button
        variant="text"
        disabled={p.draftDisabled}
        onClick={p.onSaveDraft}
        className="text-ink!"
      >
        {t.saveDraftShort}
      </Button>
    </div>
  );
}

/** Everything under the bar: the text column and the photo, notice and preview column. */
export function ComposeForm(props: Props) {
  const { state, dispatch } = props;
  const t = useT().compose.form;
  const locale = useLocale();
  const blocks = publicBlocks(state);
  const words = wordsOf(blocks);

  return (
    <>
      <main className="px-4 pt-4 pb-28 md:px-12 md:pt-6 md:pb-16">
        <div className="mx-auto max-w-266">
          {!state.draftId && <DraftLinks drafts={props.drafts} />}
          <PublishFailed failed={props.failed} onPublish={props.onPublish} />

          <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-8 md:grid-cols-[minmax(0,1fr)_24rem] md:items-start md:gap-8">
            <div className={directCard}>
              <DirectEditor
                key={`${state.draftId ?? "new"}-${locale}`}
                title={state.title}
                initialBlocks={state.directBlocks}
                onTitleChange={(value) => dispatch({ type: "title", value })}
                onBlocksChange={(next) => dispatch({ type: "direct", blocks: next })}
              />
            </div>
            <aside aria-label={t.settingsLabel} className="grid content-start gap-8">
              <div className={cn(cardClass, "grid gap-8")}>
                <SettingsPanel
                  state={state}
                  dispatch={dispatch}
                  hint={missingHint(state, t, locale)}
                />
                <WordCounter words={words} className="max-md:hidden" />
              </div>
              <PreviewPanel title={state.title} blocks={blocks} image={state.image} />
            </aside>
          </div>
        </div>
      </main>

      <PhoneFooter
        words={words}
        draftDisabled={!canSaveDraft(state) || props.busy}
        onSaveDraft={props.onSaveDraft}
      />
    </>
  );
}
