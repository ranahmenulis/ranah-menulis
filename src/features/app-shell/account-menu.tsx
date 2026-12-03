"use client";

import {
  BookmarkSimple,
  Bug,
  BookOpenText,
  GearSix,
  ShieldCheck,
  SignOut,
  User,
} from "@phosphor-icons/react/dist/ssr";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Menu } from "@/components/ui/menu";
import { useOptionalToast } from "@/components/ui/toast";
import { useSession } from "@/lib/auth/session-context";
import { cn } from "@/lib/cn";
import { useT } from "@/lib/i18n/provider";
import { useAccount } from "@/features/account/account-store";
import { KELOLA_HREF, areasFor } from "@/features/kelola/access";
import { useEffectiveRoles } from "@/features/kelola/use-effective-roles";
import { useAuthGateway } from "@/features/account/auth-gateway-context";
import { SETTINGS_HREF, SIGN_IN_HREF } from "@/features/account/redirect";
import { useOwnProfileHref } from "@/features/account/use-own-profile-href";
import { ReportProblemDialog } from "@/features/support/components/report-problem-dialog";
import { TourPickerDialog } from "@/features/tour/components/tour-picker-dialog";
import { DUMMY_USER, SAVED_HREF } from "./nav";

/**
 * The avatar in the top bar opens a menu: own profile, Tersimpan, account settings, report a problem, sign out, and (phones only, for role holders) Kelola. Phones have
 * no Profil tab in the bottom bar (client, 22 November 2026), so this is how they reach all three.
 */
export function AccountMenu({ className }: { className?: string }) {
  const { topBar, nav } = useT().shell;
  const report = useT().support.menu;
  const [reporting, setReporting] = useState(false);
  const [guiding, setGuiding] = useState(false);
  const guide = useT().tour.menu;
  const manages = areasFor(useEffectiveRoles()).length > 0;
  const session = useSession();
  const account = useAccount();
  const displayName =
    account.profile.name.trim() ||
    (session?.status === "user" ? account.email || "Penulis" : DUMMY_USER.name);
  const ownProfile = useOwnProfileHref();
  const router = useRouter();
  const toast = useOptionalToast();
  const gateway = useAuthGateway();
  const settings = useT().account.settings;

  async function signOut() {
    await gateway.signOut();
    // The server reads the (now empty) session again, so every screen shows the signed-out view.
    router.refresh();
    toast?.({ message: settings.signedOut, key: "signed-out" });
    router.push(SIGN_IN_HREF);
  }

  return (
    <>
      <Menu
        label={topBar.accountMenu}
        className={cn(className)}
        icon={<Avatar name={displayName} src={account.profile.avatar} size={32} />}
        items={[
          {
            id: "profile",
            label: topBar.myProfile,
            icon: <User aria-hidden />,
            onSelect: () => router.push(ownProfile),
          },
          {
            id: "saved",
            label: topBar.saved,
            icon: <BookmarkSimple aria-hidden />,
            onSelect: () => router.push(SAVED_HREF),
          },
          ...(manages
            ? [
                {
                  id: "manage",
                  label: nav.kelola,
                  icon: <ShieldCheck aria-hidden />,
                  // Desktop has Kelola in the sidebar; phones reach it from here.
                  mobileOnly: true,
                  onSelect: () => router.push(KELOLA_HREF),
                },
              ]
            : []),
          {
            id: "settings",
            label: topBar.account,
            icon: <GearSix aria-hidden />,
            onSelect: () => router.push(SETTINGS_HREF),
          },
          {
            id: "guide",
            label: guide,
            icon: <BookOpenText aria-hidden />,
            onSelect: () => setGuiding(true),
          },
          {
            id: "report",
            label: report,
            icon: <Bug aria-hidden />,
            onSelect: () => setReporting(true),
          },
          { type: "separator" as const, id: "sign-out-sep" },
          {
            id: "sign-out",
            label: settings.signOut,
            icon: <SignOut aria-hidden />,
            onSelect: () => void signOut(),
          },
        ]}
      />
      {reporting && <ReportProblemDialog onClose={() => setReporting(false)} />}
      {guiding && <TourPickerDialog onClose={() => setGuiding(false)} />}
    </>
  );
}
