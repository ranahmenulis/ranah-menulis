"use client";

import { ArrowLeft, Bell, List, PencilSimpleLine } from "@phosphor-icons/react/dist/ssr";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { DisplayControls } from "@/components/ui/display-controls";
import { Button } from "@/components/ui/button";
import { IconButton, iconButtonClass } from "@/components/ui/icon-button";
import { Monogram, Wordmark } from "@/components/ui/logo";
import { cn } from "@/lib/cn";
import { formatNumber } from "@/lib/i18n/format";
import { format, useLocale, useT } from "@/lib/i18n/provider";
import { ManagerMenu } from "@/features/kelola/components/manager-menu";
import { useUnreadCount } from "@/features/notifications/use-notifications";
import { StudioTopBarSearch } from "@/features/studio/components/studio-top-bar-search";
import { AccountMenu } from "./account-menu";
import { HomeUserSearch } from "./home-user-search";
import { DISCOVER_HREF, HOME_HREF, NOTIFICATIONS_HREF } from "./nav";

const studioSearchPaths = new Set(["/studio", "/studio/streak", "/studio/statistik"]);

/** Back to where the reader came from; Jelajahi when the page was opened directly. */
export function BackButton({ className }: { className?: string }) {
  const router = useRouter();
  const { topBar } = useT().shell;
  return (
    <IconButton
      label={topBar.back}
      className={cn("-ml-2", className)}
      onClick={() => (window.history.length > 1 ? router.back() : router.push(DISCOVER_HREF))}
    >
      <ArrowLeft size={24} aria-hidden />
    </IconButton>
  );
}

/**
 * Top bar. Phones (52px): wordmark on Beranda, monogram + page title elsewhere, bell, avatar.
 * md and up (56px): wordmark, the Studio search pill (Studio pages only; FB-3011-09: no search
 * outside Studio), "Tulis" (opens the new-writing choice), bell, avatar; the sidebar toggle appears from lg.
 */
export function TopBar({
  title,
  notificationsActive,
  back,
  onToggleSidebar,
  onWrite,
}: {
  title: string | null;
  notificationsActive: boolean;
  /** Phones only: replace the logo with a back arrow (post page). */
  back: boolean;
  onToggleSidebar: () => void;
  /** Opens the same "what to write" choice as the phone pencil (FB-0112-09). */
  onWrite: () => void;
}) {
  const { topBar } = useT().shell;
  const locale = useLocale();
  const pathname = usePathname();
  const studioSearch = studioSearchPaths.has(pathname);
  const isHome = pathname.startsWith(HOME_HREF);
  const unread = useUnreadCount();
  const unreadLabel =
    unread > 0
      ? format(topBar.notifications, { count: formatNumber(unread, locale) })
      : topBar.notificationsNone;
  const phoneOnly = back ? "max-md:hidden" : undefined;
  return (
    <header className="z-30 flex h-[calc(3.25rem+var(--safe-top))] shrink-0 items-center gap-2 border-b border-line bg-canvas pt-(--safe-top) pr-2 pl-4 md:sticky md:top-0 md:h-[calc(3.5rem+var(--safe-top))] md:gap-4 md:px-4">
      <IconButton
        label={topBar.toggleSidebar}
        onClick={onToggleSidebar}
        className="-ml-2 max-lg:hidden"
      >
        <List size={24} aria-hidden />
      </IconButton>
      <ManagerMenu className={cn("md:hidden", phoneOnly)} />
      {back && <BackButton className="md:hidden" />}
      {!isHome && (
        <Monogram
          href="/beranda"
          label={topBar.home}
          height={24}
          className={cn("md:hidden", back && "max-md:hidden")}
        />
      )}
      <Wordmark
        href="/beranda"
        label={topBar.home}
        height={28}
        className={cn(
          isHome ? "[--logo-h:24px] md:[--logo-h:28px]" : "max-md:hidden",
          back && "max-md:hidden",
        )}
      />
      {title && <span className={cn("ml-2 heading-sm md:hidden", phoneOnly)}>{title}</span>}
      {studioSearch && <StudioTopBarSearch key={pathname} />}
      {isHome && <HomeUserSearch />}
      <span className={cn("flex-1", (studioSearch || isHome) && "max-md:hidden")} />
      <Button
        variant="text"
        aria-haspopup="dialog"
        data-tour="write"
        className="max-md:hidden"
        onClick={onWrite}
      >
        <PencilSimpleLine size={20} aria-hidden />
        {topBar.write}
      </Button>
      <DisplayControls />
      <Link
        href={NOTIFICATIONS_HREF}
        aria-label={unreadLabel}
        title={unreadLabel}
        aria-current={notificationsActive ? "page" : undefined}
        className={iconButtonClass}
      >
        <span className="relative grid place-items-center">
          <Bell size={24} weight={notificationsActive ? "fill" : "regular"} aria-hidden />
          {unread > 0 && (
            <span aria-hidden className="absolute top-0 right-0 size-1.5 rounded-full bg-ink" />
          )}
        </span>
      </Link>
      <AccountMenu className={phoneOnly} />
    </header>
  );
}
