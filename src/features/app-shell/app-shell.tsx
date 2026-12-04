"use client";

import { PencilSimpleLine } from "@phosphor-icons/react/dist/ssr";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { ONBOARDING_HREF, withNext } from "@/features/account/redirect";
import { useOwnProfileHref } from "@/features/account/use-own-profile-href";
import { useLastDocument } from "@/features/studio/hooks/use-last-document";
import { NewWritingDialog } from "@/features/studio/components/documents/new-writing-dialog";
import { studioStore } from "@/features/studio/storage/store";
import { useSession, type SessionInfo } from "@/lib/auth/session-context";
import { cn } from "@/lib/cn";
import { useT } from "@/lib/i18n/provider";
import { areasFor } from "@/features/kelola/access";
import { useViewer } from "@/lib/viewer";
import { useEffectiveRoles } from "@/features/kelola/use-effective-roles";
import { GuestFrame } from "./guest-frame";
import { NavLink } from "./nav-link";
import {
  activeId,
  bottomNav,
  isPostPage,
  kelolaNav,
  mainNav,
  mobileTitle,
  showsWriteButton,
} from "./nav";
import { CommunityLink } from "./community-link";
import { ResumeWriting } from "./resume-writing";
import { TopBar } from "./top-bar";

const needsOnboarding = (session: SessionInfo | null) =>
  session?.status === "user" && session.onboarded === false;

/**
 * App frame (DESIGN.md 5.1). One DOM, three navigations chosen by CSS: sidebar from lg (can be
 * hidden), rail at md, bottom bar below md. The editor does not use this frame.
 */
export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { nav, topBar } = useT().shell;
  const ownProfile = useOwnProfileHref();
  const active = activeId(pathname, ownProfile);
  const [sidebar, setSidebar] = useState(true);
  // The write button asks for a note or a book first (client Wafiy, 28 November 2026).
  const [choosing, setChoosing] = useState(false);
  const viewer = useViewer();
  const roles = useEffectiveRoles();
  const mustOnboard = needsOnboarding(useSession());
  useEffect(() => {
    if (mustOnboard) router.replace(withNext(ONBOARDING_HREF, pathname));
  }, [mustOnboard, pathname, router]);
  // Only a convenience: the screens refuse the wrong role themselves, and the database decides.
  const navEntries = areasFor(roles).length > 0 ? [...mainNav, kelolaNav] : mainNav;
  const entries = navEntries.map((entry) =>
    entry.id === "profil" ? { ...entry, href: ownProfile } : entry,
  );
  const onPost = isPostPage(pathname);
  // One read for both navigations (sidebar and rail are both in the DOM). Re-read on Studio
  // routes only; other tabs stay fresh via `onDocumentListChanged` without extra queries (FB-3011-29).
  const lastDocument = useLastDocument(
    studioStore,
    pathname.startsWith("/studio") ? pathname : "app",
  );

  if (mustOnboard) {
    return <div className="min-h-dvh bg-canvas" aria-busy="true" />;
  }

  if (viewer === "tamu") {
    return <GuestFrame back={onPost}>{children}</GuestFrame>;
  }

  return (
    <div className="relative flex min-h-dvh flex-col max-md:h-dvh max-md:overflow-hidden max-md:[--toast-offset:calc(5rem+env(safe-area-inset-bottom))]">
      <TopBar
        title={mobileTitle(pathname)}
        notificationsActive={active === "notifikasi"}
        back={onPost}
        onToggleSidebar={() => setSidebar((v) => !v)}
        onWrite={() => setChoosing(true)}
      />

      <div
        data-app-scroll
        className="flex min-w-0 flex-1 max-md:min-h-0 max-md:overflow-y-auto max-md:overscroll-y-contain"
      >
        {/* The sidebar stays mounted so it can slide: the column narrows while the list slides
            out to the left (200ms). Closed, it is inert, so neither Tab nor a screen reader
            reaches it. Instant under reduced motion. */}
        <div
          inert={!sidebar}
          className={cn(
            "sticky top-[calc(3.5rem+var(--safe-top))] hidden h-[calc(100dvh-3.5rem-var(--safe-top))] shrink-0 overflow-hidden lg:block",
            "transition-[width] duration-200 ease-(--ease-out) motion-reduce:transition-none",
            sidebar ? "w-60" : "w-0",
          )}
        >
          <nav
            aria-label={nav.label}
            className={cn(
              "grid h-full w-60 content-start gap-0.5 overflow-y-auto border-r border-line px-3 py-4",
              "transition-transform duration-200 ease-(--ease-out) motion-reduce:transition-none",
              !sidebar && "-translate-x-full",
            )}
          >
            {entries.map((entry) => (
              <NavLink
                key={entry.id}
                entry={entry}
                variant="sidebar"
                active={active === entry.id}
              />
            ))}
            <ResumeWriting variant="card" doc={lastDocument} />
            <CommunityLink variant="sidebar" />
          </nav>
        </div>

        <nav
          aria-label={nav.label}
          className="sticky top-[calc(3.5rem+var(--safe-top))] hidden h-[calc(100dvh-3.5rem-var(--safe-top))] w-18 shrink-0 content-start gap-1 border-r border-line py-3 md:grid lg:hidden"
        >
          {entries.map((entry) => (
            <NavLink key={entry.id} entry={entry} variant="rail" active={active === entry.id} />
          ))}
          <ResumeWriting variant="icon" doc={lastDocument} />
        </nav>

        <main className="min-w-0 flex-1 px-4 py-4 max-md:pb-24 md:px-12 md:py-10">{children}</main>
      </div>

      {showsWriteButton(pathname) && (
        <button
          type="button"
          aria-label={topBar.writeNew}
          aria-haspopup="dialog"
          data-tour="write"
          onClick={() => setChoosing(true)}
          className={cn(
            "absolute right-4 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-30 md:hidden",
            "grid size-14 cursor-pointer place-items-center rounded-full bg-accent text-on-accent shadow-float",
            "transition-opacity duration-120 hover:opacity-(--opacity-hover) active:opacity-press",
          )}
        >
          <PencilSimpleLine size={24} aria-hidden />
        </button>
      )}
      {choosing && <NewWritingDialog onClose={() => setChoosing(false)} />}

      {!onPost && (
        <nav
          aria-label={nav.label}
          className="z-30 grid min-h-14 shrink-0 grid-cols-4 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] md:hidden"
        >
          {bottomNav.map((entry) => (
            <NavLink key={entry.id} entry={entry} variant="tab" active={active === entry.id} />
          ))}
        </nav>
      )}
    </div>
  );
}
