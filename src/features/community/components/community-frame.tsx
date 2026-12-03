"use client";

import { PencilSimpleLine } from "@phosphor-icons/react/dist/ssr";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { Tabs } from "@/components/ui/tabs";
import { DISCOVER_HREF, NEW_POST_HREF } from "@/features/app-shell/nav";
import { cn } from "@/lib/cn";
import { useT } from "@/lib/i18n/provider";
import { useViewer } from "@/lib/viewer";
import { useScrollCollapse } from "../hooks/use-scroll-collapse";
import { EVENTS_HREF } from "../events/event-model";
import { GROUPS_HREF } from "../groups/group-model";

export type CommunityTab = "tulisan" | "event" | "grup";

export function communityTab(pathname: string): CommunityTab {
  if (pathname.startsWith(EVENTS_HREF)) return "event";
  if (pathname.startsWith(GROUPS_HREF)) return "grup";
  return "tulisan";
}

/**
 * Tulisan, Event and Lingkar Menulis: three sections of one module, like Dokumen, Streak and Statistik
 * in Studio (DESIGN.md 6.8). The pill tabs sit at the top of each list page; the hero and the content
 * of the section follow. "Tulis postingan" is a round button floating at the bottom right.
 */
export function CommunityFrame({ children }: { children: ReactNode }) {
  const t = useT().discover;
  const pathname = usePathname() ?? "";
  const guest = useViewer() === "tamu";
  const activeTab = communityTab(pathname);
  return (
    // One width for all tabs, so the tabs and the hero never move when switching.
    // The bottom padding keeps the last cards clear of the floating write button.
    <div className="@container mx-auto grid max-w-320 gap-5 pb-20 md:gap-6">
      <div className="flex min-w-0 items-center gap-3">
        <Tabs
          variant="pill"
          tour="community-tabs"
          label={t.tabs.label}
          value={activeTab}
          className="scroll-edge-fade min-w-0"
          items={[
            { id: "tulisan", label: t.tabs.posts, href: DISCOVER_HREF },
            { id: "grup", label: t.tabs.groups, href: GROUPS_HREF },
          ]}
        />
      </div>
      {children}
      {!guest && activeTab === "tulisan" && <WriteButton label={t.write} short={t.writeShort} />}
    </div>
  );
}

/**
 * Round and floating at the bottom right, so the way to a new post is always in view (client
 * Wafiy, 29 November 2026). From md it is a pill that says "Tulis" and shrinks to a circle while
 * the page is read downward, then opens again on the way up; on phones it is always the circle,
 * floating above the bottom bar.
 */
function WriteButton({ label, short }: { label: string; short: string }) {
  const collapsed = useScrollCollapse();
  return (
    <Link
      href={NEW_POST_HREF}
      aria-label={label}
      title={label}
      data-tour="post-write"
      data-collapsed={collapsed}
      className={cn(
        "group fixed right-4 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-30 md:right-8 md:bottom-8",
        "flex h-14 cursor-pointer items-center rounded-full bg-accent text-on-accent shadow-float",
        "transition-[opacity,scale] duration-120 hover:opacity-(--opacity-hover) active:scale-[0.97] active:opacity-press motion-reduce:transition-none",
      )}
    >
      <span className="grid size-14 shrink-0 place-items-center">
        <PencilSimpleLine size={24} aria-hidden />
      </span>
      {/* 0fr to 1fr opens the label without measuring it; the inner span carries the padding so a
          closed label really takes no room. */}
      <span
        aria-hidden
        className={cn(
          "grid grid-cols-[0fr] transition-[grid-template-columns] duration-200 ease-out motion-reduce:transition-none",
          "md:grid-cols-[1fr] md:group-data-[collapsed=true]:grid-cols-[0fr]",
        )}
      >
        <span className="min-w-0 overflow-hidden">
          <span
            className={cn(
              "block pr-5 text-sm font-semibold whitespace-nowrap transition-opacity duration-200",
              "md:group-data-[collapsed=true]:opacity-0",
            )}
          >
            {short}
          </span>
        </span>
      </span>
    </Link>
  );
}
