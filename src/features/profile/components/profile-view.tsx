"use client";

import { useMemo, useState } from "react";
import { Tabs } from "@/components/ui/tabs";
import { cn } from "@/lib/cn";
import { format, useT } from "@/lib/i18n/provider";
import { useViewer } from "@/lib/viewer";
import { useAccount } from "@/features/account/account-store";
import { showsSampleWorld } from "@/features/account/own-identity";
import { ME_ID } from "@/features/community/fixtures/authors";
import { useCommunity } from "@/features/community/hooks/use-community";
import { usePostActions } from "@/features/community/hooks/use-post-actions";
import { authorByHandle, commentCounts } from "@/features/community/post-model";
import { mark } from "@/features/community/storage/post-store";
import type { FollowListKind } from "@/features/community/storage/remote/follow-counts";
import { isUuid } from "@/features/community/storage/remote/row-mapping";
import { postStore } from "@/features/community/storage/store";
import { FeedList, feedCardClass } from "@/features/home/feed-card";
import { FeedItem } from "@/features/home/feed-item";
import { followerCount, followingCount, profileOf, publicWorks } from "../profile-model";
import { FollowListDialog } from "./follow-list-dialog";
import { ProfileHero } from "./profile-hero";
import { useAuthorLookup } from "../use-author-lookup";
import { useFollowCounts } from "../use-follow-counts";
import { ProfileIdentity } from "./profile-identity";
import { PrivateProfile } from "./private-profile";
import { ProfileError, ProfileGone, ProfileSkeleton } from "./profile-states";
import { AboutTab, ProjectsTab, WorksEmpty } from "./profile-tabs-content";
import type { FollowCounts } from "@/features/community/storage/remote/follow-counts";
import type { Marks } from "@/features/community/storage/post-store";

function resolveCounts({
  authorId,
  own,
  fresh,
  isFollowingAuthor,
  marks,
  remoteCounts,
}: {
  authorId: string;
  own: boolean;
  fresh: boolean;
  isFollowingAuthor: boolean;
  marks: Marks;
  remoteCounts: FollowCounts | null;
}) {
  const realOther = !own && isUuid(authorId);
  if (fresh) {
    return {
      followers: remoteCounts?.followers ?? 0,
      following: followingCount(authorId, marks),
    };
  }
  if (realOther) {
    return {
      followers: remoteCounts?.followers ?? (isFollowingAuthor ? 1 : 0),
      following: remoteCounts?.following ?? 0,
    };
  }
  return {
    followers: followerCount(authorId, marks),
    following: followingCount(authorId, marks),
  };
}

/**
 * Public author profile (COM-10, DESIGN.md 6.5): name, tabs Karya · Tentang · Proyek, and the
 * identity column. Anyone can read it; following needs an account. It lists Publik posts only.
 */
export function ProfileView({ handle }: { handle: string }) {
  const t = useT().profile;
  const data = useCommunity(postStore);
  const guest = useViewer() === "tamu";
  const actions = usePostActions(data, guest);
  const [tab, setTab] = useState("karya");
  const [followModal, setFollowModal] = useState<FollowListKind | null>(null);

  // Usernames are lowercase, so /penulis/HafizRahman reaches the same profile.
  const account = useAccount();
  const lookup = useAuthorLookup(handle.toLowerCase(), data.status === "ready");
  const author = authorByHandle(handle.toLowerCase(), account);
  const works = useMemo(
    () => (author ? publicWorks(data.posts, author.id) : []),
    [author, data.posts],
  );
  const counts = useMemo(() => commentCounts(data.comments), [data.comments]);
  const authorId = author?.id;
  const own = authorId === ME_ID;
  const isFollowingAuthor = authorId ? data.following(authorId) : false;
  const remoteCounts = useFollowCounts({
    authorId,
    own,
    ready: data.status === "ready" && Boolean(authorId) && !showsSampleWorld(account),
    isFollowingNow: isFollowingAuthor,
  });

  // Real writers are known once posts load (or after a lookup), so wait before saying "not found".
  if (data.status === "loading" || (!author && lookup === "looking")) return <ProfileSkeleton />;
  if (!author) return <ProfileGone />;
  if (data.status === "error") return <ProfileError onRetry={data.reload} />;

  // Others see photo, username, lock, and Follow/Requested until approved; owner & approved followers see all.
  if (author.private && !own && !isFollowingAuthor) {
    return (
      <>
        <PrivateProfile
          author={author}
          isFollowing={isFollowingAuthor}
          requested={actions.requested(author.id)}
          onFollow={() => actions.follow(author.id, author.name)}
        />
        {actions.guestDialog}
      </>
    );
  }
  // A registered account has the bio it wrote and no followers yet, not the dummy reader's.
  // Another registered writer's bio comes from `public_profiles` via `author.bio` (FB-0312-11).
  const fresh = own && !showsSampleWorld(account);
  const baseProfile = profileOf(author.id);
  const profile = fresh
    ? { bio: account.profile.bio, followers: 0, following: 0 }
    : author.bio !== undefined
      ? { ...baseProfile, bio: author.bio }
      : baseProfile;
  const { followers, following } = resolveCounts({
    authorId: author.id,
    own,
    fresh,
    isFollowingAuthor,
    marks: data.marks,
    remoteCounts,
  });

  return (
    <div className="mx-auto grid w-full max-w-320 gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <ProfileHero
        author={author}
        works={works.length}
        followers={followers}
        following={following}
        streak={profile.streak}
        own={own}
        isFollowing={isFollowingAuthor}
        onFollow={() => actions.follow(author.id, author.name)}
        onOpenFollowList={own ? (kind) => setFollowModal(kind) : undefined}
      />

      <div className={cn(feedCardClass, "min-w-0 lg:col-start-1")}>
        <Tabs
          label={format(t.tabsLabel, { name: author.name })}
          value={tab}
          onValueChange={setTab}
          items={[
            { id: "karya", label: t.tabs.karya },
            { id: "tentang", label: t.tabs.tentang },
            { id: "proyek", label: t.tabs.proyek },
          ]}
          className="px-5 pt-1 md:px-6"
        />
        <FeedList className="pb-1">
          {tab === "karya" &&
            (works.length === 0 ? (
              <WorksEmpty own={own} />
            ) : (
              works.map((post) => (
                <FeedItem
                  key={post.id}
                  post={post}
                  now={data.now}
                  comments={counts.get(post.id) ?? 0}
                  appreciated={data.marks[mark.appreciated(post.id)] ?? false}
                  saved={data.marks[mark.saved(post.id)] ?? false}
                  onAppreciate={() => actions.appreciate(post.id)}
                  onSave={() => actions.save(post.id)}
                />
              ))
            ))}
          {tab === "tentang" && <AboutTab author={author} profile={profile} own={own} />}
          {tab === "proyek" && <ProjectsTab own={own} />}
        </FeedList>
      </div>

      <ProfileIdentity
        author={author}
        profile={profile}
        className="max-lg:hidden lg:col-start-2 lg:row-start-2"
      />
      {own && (
        <FollowListDialog
          open={followModal !== null}
          kind={followModal ?? "followers"}
          onKindChange={(next) => setFollowModal(next)}
          onClose={() => setFollowModal(null)}
          profileName={author.name}
          authorId={author.id}
          own
          sampleWorld={showsSampleWorld(account)}
          marks={data.marks}
          isFollowingAuthor={data.following}
          isRequestedAuthor={actions.requested}
          onToggleFollow={actions.follow}
        />
      )}
      {actions.guestDialog}
    </div>
  );
}
