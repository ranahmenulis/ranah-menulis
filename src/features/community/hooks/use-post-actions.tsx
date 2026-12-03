"use client";

import { useCallback, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/toast";
import { format, useT } from "@/lib/i18n/provider";
import { SignInButton, SignUpButton } from "@/features/account/components/auth-buttons";
import { authorOf } from "../post-model";
import { mark } from "../storage/post-store";
import { toggleFollowRequest, useFollowRequests } from "./use-follow-requests";
import type { CommunityData } from "./use-community";

/** The dialog a signed-out reader gets for anything that needs an account (PRD 16). */
export function GuestDialog({ ask, onClose }: { ask: string | null; onClose: () => void }) {
  const t = useT().post.dialog;
  return (
    <Dialog
      open={ask !== null}
      onClose={onClose}
      title={ask ?? t.title}
      description={t.description}
      actions={
        <>
          <Button variant="text" onClick={onClose}>
            {t.later}
          </Button>
          <SignUpButton variant="text" onClick={onClose} className="text-ink!">
            {t.signUp}
          </SignUpButton>
          <SignInButton onClick={onClose}>{t.signIn}</SignInButton>
        </>
      }
    />
  );
}

export type PostActions = {
  appreciate: (postId: string) => void;
  save: (postId: string) => void;
  follow: (authorId: string, name: string) => void;
  requested: (authorId: string) => boolean;
  /** Mount once in the screen: it is the dialog guests get instead of the action. */
  guestDialog: ReactNode;
  /** For actions of this screen that need an account but are not toggles (replying). */
  requireAccount: (ask: string) => boolean;
};

/**
 * Appreciate, save, and follow for any Community screen. A signed-out reader gets the Masuk dialog
 * instead of the action; private accounts receive follow requests instead of immediate follows.
 */
export function usePostActions(data: CommunityData, guest: boolean): PostActions {
  const toast = useToast();
  const t = useT().post.actions;
  const [ask, setAsk] = useState<string | null>(null);
  const { marks, toggle } = data;
  const followRequests = useFollowRequests(!guest);

  const requireAccount = useCallback(
    (question: string) => {
      if (guest) setAsk(question);
      return guest;
    },
    [guest],
  );

  const flip = useCallback(
    async (key: string, question: string, failure: string) => {
      if (requireAccount(question)) return;
      const ok = await toggle(key, marks[key] ?? false);
      if (!ok) toast({ message: failure, tone: "error", key });
    },
    [marks, requireAccount, toast, toggle],
  );

  const requested = useCallback(
    (authorId: string) => followRequests.requestedIds.includes(authorId),
    [followRequests.requestedIds],
  );

  return {
    appreciate: (id) => flip(mark.appreciated(id), t.askAppreciate, t.appreciateFailed),
    save: (id) => flip(mark.saved(id), t.askSave, t.saveFailed),
    follow: (authorId, name) => {
      if (requireAccount(format(t.askFollow, { name }))) return;
      if (!data.following(authorId) && authorOf(authorId).private) {
        void toggleFollowRequest(authorId).then(
          (ok) => !ok && toast({ message: t.followFailed, tone: "error" }),
        );
        return;
      }
      void toggle(mark.following(authorId), data.following(authorId)).then(
        (ok) => !ok && toast({ message: t.followFailed, tone: "error" }),
      );
    },
    requested,
    guestDialog: <GuestDialog ask={ask} onClose={() => setAsk(null)} />,
    requireAccount,
  };
}
