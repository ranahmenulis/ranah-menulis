"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/toast";
import { DISCOVER_HREF } from "@/features/app-shell/nav";
import { useSession } from "@/lib/auth/session-context";
import { useT } from "@/lib/i18n/provider";
import { canPublish, canSaveDraft } from "../../compose-state";
import { useCommunity } from "../../hooks/use-community";
import { useCompose } from "../../hooks/use-compose";
import { postStore } from "../../storage/store";
import { ComposeBar } from "./compose-bar";
import { ComposeForm } from "./compose-form";
import { ComposeLoading, ComposeMissing, ComposeSuspended } from "./compose-states";
import { PublishDone } from "./publish-done";

/**
 * Write a post (COM-01): title, text and an optional photo, always public in Community, with a
 * notice that says so and a 500-word limit that never cuts text.
 */
export function ComposeView({ draftId }: { draftId: string | null }) {
  const dict = useT().compose;
  const t = dict.view;
  const bar = dict.bar;
  const suspended = useSession()?.suspended === true;
  const c = useCompose(postStore, draftId);
  const { state, dispatch } = c;
  const router = useRouter();
  const toast = useToast();
  const community = useCommunity(postStore);
  const [leaving, setLeaving] = useState(false);

  const leave = () => {
    // This page stays mounted in the background; coming back must not reopen the dialog.
    setLeaving(false);
    if (window.history.length > 1) router.back();
    else router.push(DISCOVER_HREF);
  };

  // Saving a draft is also a way out: the author lands where they came from, with the toast.
  async function saveDraft() {
    if (await c.saveDraft()) {
      toast({ message: t.draftSaved, key: "draft" });
      leave();
    } else {
      toast({ message: t.draftFailed, tone: "error", key: "draft" });
    }
  }

  if (suspended) return <ComposeSuspended />;
  if (c.load === "loading") return <ComposeLoading />;
  if (c.load !== "ready") {
    return <ComposeMissing failed={c.load === "error"} expired={c.load === "expired"} />;
  }

  const isEdit = state.editingPublished !== null;

  const barElement = (
    <ComposeBar
      name={
        c.done ? bar.nameDone : isEdit ? bar.nameEdit : state.draftId ? bar.nameDraft : bar.nameNew
      }
      isDraft={state.draftId !== null && !isEdit && !c.done}
      isEdit={isEdit && !c.done}
      actions={!c.done}
      draftDisabled={!canSaveDraft(state) || c.busy}
      publishDisabled={!canPublish(state)}
      publishing={c.busy && !c.failed}
      // A published post has nothing left to lose, so it closes without asking.
      onClose={() => (c.dirty && !c.done ? setLeaving(true) : leave())}
      onDraft={() => void saveDraft()}
      onPublish={() => void c.publish()}
    />
  );

  if (c.done) {
    return (
      <>
        {barElement}
        <main className="px-4 md:px-12">
          <PublishDone post={c.done} />
        </main>
      </>
    );
  }

  return (
    <div className="flex min-h-dvh flex-col max-md:h-dvh max-md:overflow-hidden">
      {barElement}
      <ComposeForm
        state={state}
        dispatch={dispatch}
        drafts={community.drafts.filter((d) => d.id !== state.draftId)}
        failed={c.failed}
        busy={c.busy}
        onPublish={() => void c.publish()}
        onSaveDraft={() => void saveDraft()}
      />
      <Dialog
        open={leaving}
        onClose={() => setLeaving(false)}
        title={t.leaveTitle}
        description={t.leaveBody}
        actions={
          <>
            <Button variant="danger-text" onClick={leave}>
              {t.discard}
            </Button>
            {!isEdit && (
              <Button
                onClick={() =>
                  void c.saveDraft().then((ok) => {
                    if (ok) leave();
                    else setLeaving(false);
                  })
                }
              >
                {bar.saveDraft}
              </Button>
            )}
          </>
        }
      />
    </div>
  );
}
