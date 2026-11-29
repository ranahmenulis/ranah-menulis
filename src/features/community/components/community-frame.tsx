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
  return (
    // One width for all three tabs, so the tabs and the hero never move when switching.
    <div className="@container mx-auto grid max-w-320 gap-5 md:gap-6">
      <div className="flex min-w-0 items-center gap-3">
        <Tabs
          variant="pill"
          label={t.tabs.label}
          value={communityTab(pathname)}
          className="scroll-edge-fade min-w-0"
          items={[
            { id: "tulisan", label: t.tabs.posts, href: DISCOVER_HREF },
            { id: "event", label: t.tabs.events, href: EVENTS_HREF },
            { id: "grup", label: t.tabs.groups, href: GROUPS_HREF },
          ]}
        />
      </div>
      {children}
      {!guest && <WriteButton label={t.write} />}
    </div>
  );
}

/**
 * Round and floating at the bottom right, like the write button on Beranda and Studio, so the way
 * to a new post is always in view (client Wafiy, 29 November 2026). From md it sits in the corner
 * of the window; on phones it floats above the bottom bar.
 */
function WriteButton({ label }: { label: string }) {
  return (
    <Link
      href={NEW_POST_HREF}
      aria-label={label}
      title={label}
      className={cn(
        "fixed right-4 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-30 md:right-8 md:bottom-8",
        "grid size-14 cursor-pointer place-items-center rounded-2xl bg-accent text-on-accent shadow-float",
        "transition-opacity duration-120 hover:opacity-(--opacity-hover) active:opacity-press",
      )}
    >
      <PencilSimpleLine size={24} aria-hidden />
    </Link>
  );
}
