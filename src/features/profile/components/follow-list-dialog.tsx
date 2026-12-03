"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Tabs } from "@/components/ui/tabs";
import { useToast } from "@/components/ui/toast";
import { isFollowing } from "@/features/community/feed";
import { ME_ID, authors as fixtureAuthors } from "@/features/community/fixtures/authors";
import {
  answerFollowRequest,
  useFollowRequests,
} from "@/features/community/hooks/use-follow-requests";
import type { Marks } from "@/features/community/storage/post-store";
import {
  fetchFollowList,
  type FollowListKind,
} from "@/features/community/storage/remote/follow-counts";
import { isUuid } from "@/features/community/storage/remote/row-mapping";
import type { Author } from "@/features/community/types";
import { accountSession } from "@/features/studio/storage/store";
import { readSupabasePublicEnv } from "@/lib/env";
import { format, useT } from "@/lib/i18n/provider";
import { FollowListRow, FollowRequestRow } from "./follow-list-rows";

type Props = {
  open: boolean;
  kind: FollowListKind;
  onKindChange: (kind: FollowListKind) => void;
  onClose: () => void;
  profileName: string;
  authorId: string;
  own: boolean;
  sampleWorld: boolean;
  marks: Marks;
  isFollowingAuthor: (id: string) => boolean;
  isRequestedAuthor?: (id: string) => boolean;
  onToggleFollow: (id: string, name: string) => void;
};

type ListState = {
  key: string;
  status: "loading" | "ready" | "error";
  items: Author[];
  viewerId: string | null;
};

function sampleList(kind: FollowListKind, own: boolean, marks: Marks): Author[] {
  if (!own || kind !== "following") return [];
  return fixtureAuthors.filter((a) => a.id !== ME_ID && isFollowing(marks, a.id));
}

function emptyMessageFor(
  kind: FollowListKind,
  own: boolean,
  d: ReturnType<typeof useT>["profile"]["followDialog"],
) {
  if (kind === "followers") return own ? d.emptyFollowersOwn : d.emptyFollowersOther;
  return own ? d.emptyFollowingOwn : d.emptyFollowingOther;
}

/**
 * Instagram-style Followers / Following modal: lists writers in the selected tab, shows incoming
 * follow requests on your own Followers tab, links to profiles, and offers Follow / Follow back /
 * Requested / Following actions inline.
 */
export function FollowListDialog({
  open,
  kind,
  onKindChange,
  onClose,
  profileName,
  authorId,
  own,
  sampleWorld,
  marks,
  isFollowingAuthor,
  isRequestedAuthor,
  onToggleFollow,
}: Props) {
  const d = useT().profile.followDialog;
  const toast = useToast();
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<ListState | null>(null);
  const remoteEnabled = !sampleWorld && Boolean(readSupabasePublicEnv());
  const requestKey = open && remoteEnabled ? `${kind}:${own ? "own" : authorId}:${attempt}` : null;
  const { incomingAuthors } = useFollowRequests(open && own && remoteEnabled);
  const showRequests = own && kind === "followers" && incomingAuthors.length > 0;

  useEffect(() => {
    if (!requestKey) return;
    let cancelled = false;
    async function load() {
      const session = await accountSession();
      const targetId = own ? session?.userId : authorId;
      if (cancelled) return;
      if (!targetId || !isUuid(targetId)) {
        setState({
          key: requestKey!,
          status: "ready",
          items: [],
          viewerId: session?.userId ?? null,
        });
        return;
      }
      try {
        const items = await fetchFollowList(targetId, kind);
        if (!cancelled) {
          setState({ key: requestKey!, status: "ready", items, viewerId: session?.userId ?? null });
        }
      } catch {
        if (!cancelled) {
          setState({
            key: requestKey!,
            status: "error",
            items: [],
            viewerId: session?.userId ?? null,
          });
        }
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [requestKey, authorId, own, kind]);

  const current = remoteEnabled
    ? state?.key === requestKey
      ? state
      : { status: "loading" as const, items: [] as Author[], viewerId: null }
    : { status: "ready" as const, items: sampleList(kind, own, marks), viewerId: ME_ID };

  function respond(id: string, accept: boolean) {
    void answerFollowRequest(id, accept).then((ok) => {
      if (!ok) {
        toast({ message: d.requestFailed, tone: "error" });
        return;
      }
      if (accept) setAttempt((n) => n + 1);
    });
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={kind === "followers" ? d.followersTitle : d.followingTitle}
      swipeToDismiss
      actions={
        <Button variant="secondary" onClick={onClose}>
          {d.close}
        </Button>
      }
    >
      <div className="grid gap-3">
        <Tabs
          label={format(d.tabsLabel, { name: profileName })}
          value={kind}
          onValueChange={(next) => onKindChange(next as FollowListKind)}
          items={[
            { id: "followers", label: d.followersTitle },
            { id: "following", label: d.followingTitle },
          ]}
        />

        <div className="grid max-h-[55dvh] gap-4 overflow-y-auto pr-1">
          {showRequests && (
            <section aria-label={d.requestsHeading} className="grid gap-2">
              <p className="text-xs font-medium text-ink-muted">{d.requestsHeading}</p>
              <ul className="grid gap-1">
                {incomingAuthors.map((author) => (
                  <FollowRequestRow
                    key={author.id}
                    author={author}
                    acceptLabel={d.accept}
                    declineLabel={d.decline}
                    onClose={onClose}
                    onRespond={respond}
                  />
                ))}
              </ul>
            </section>
          )}

          {current.status === "loading" && (
            <p className="py-6 text-center text-sm text-ink-muted">{d.loading}</p>
          )}

          {current.status === "error" && (
            <div className="grid justify-items-center gap-3 py-6 text-center">
              <p className="text-sm text-ink-muted">{d.error}</p>
              <Button variant="secondary" size="sm" onClick={() => setAttempt((n) => n + 1)}>
                {d.retry}
              </Button>
            </div>
          )}

          {current.status === "ready" && current.items.length === 0 && !showRequests && (
            <p className="py-6 text-center text-sm text-ink-muted">
              {emptyMessageFor(kind, own, d)}
            </p>
          )}

          {current.status === "ready" && current.items.length > 0 && (
            <ul className="grid gap-1">
              {current.items.map((item) => (
                <FollowListRow
                  key={item.id}
                  item={item}
                  viewerId={current.viewerId}
                  own={own}
                  kind={kind}
                  following={isFollowingAuthor(item.id)}
                  requested={isRequestedAuthor?.(item.id) ?? false}
                  onClose={onClose}
                  onToggleFollow={onToggleFollow}
                />
              ))}
            </ul>
          )}
        </div>
      </div>
    </Dialog>
  );
}
