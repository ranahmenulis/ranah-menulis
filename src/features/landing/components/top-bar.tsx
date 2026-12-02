"use client";

import { List } from "@phosphor-icons/react/dist/ssr";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ButtonLink } from "@/components/ui/button";
import { LanguageMenu } from "@/components/ui/language-menu";
import { Menu } from "@/components/ui/menu";
import { Wordmark } from "@/components/ui/logo";
import { usePreferenceEntries } from "@/components/ui/preferences-menu";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { cn } from "@/lib/cn";
import { useSession } from "@/lib/auth/session-context";
import { useT } from "@/lib/i18n/provider";
import {
  AFTER_AUTH_HREF,
  ONBOARDING_HREF,
  SIGN_IN_HREF,
  SIGN_UP_HREF,
} from "@/features/account/redirect";
import { scrollToHashTarget } from "./anchor-button-link";
import { Wrap } from "./layout";

type Mode = "top" | "scrolled-hero" | "scrolled";

/**
 * Bilah atas landing. Menjaga tepat satu isian tinta per layar [usulan]:
 *  - tombol hero terlihat: tombol bilah sekunder, tanpa garis bawah
 *  - tombol hero sudah lewat: tombol bilah primer, garis rambut muncul
 * Berganti kelas seketika, tanpa gerak. Di puncak halaman bilah ini bening, jadi langit hero
 * terlihat di belakangnya.
 */
export function TopBar() {
  const [mode, setMode] = useState<Mode>("top");
  const copy = useT().landing.topBar;
  const session = useSession();
  const signedIn = session?.status === "user";
  const signedInHref = session?.onboarded === false ? ONBOARDING_HREF : AFTER_AUTH_HREF;
  const menuRef = useRef<HTMLDivElement>(null);
  const preferences = usePreferenceEntries(menuRef);
  const sections = [
    ["ekosistem", copy.ecosystem],
    ["studio", copy.studio],
    ["penerbitan", copy.publishing],
    ["tanya-jawab", copy.faq],
  ] as const;

  useEffect(() => {
    function update() {
      const cta = document.getElementById("hero-cta");
      const heroOut = cta ? cta.getBoundingClientRect().bottom < 64 : false;
      const scrolled = window.scrollY > 8;
      setMode(heroOut ? "scrolled" : scrolled ? "scrolled-hero" : "top");
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-10 border-b pt-(--safe-top)",
        mode === "top"
          ? "border-transparent bg-transparent"
          : "border-line bg-canvas/85 backdrop-blur-md",
      )}
    >
      <Wrap className="flex h-[52px] items-center gap-8 md:h-16">
        <Wordmark
          href="#"
          label={copy.logoLabel}
          height={32}
          className="[--logo-h:28px] md:[--logo-h:32px]"
        />
        <nav aria-label={copy.navLabel} className="ml-auto flex items-center gap-2 md:gap-7">
          {sections.map(([id, label]) => (
            <a
              key={id}
              href={`#${id}`}
              className="lp-link hidden text-sm font-medium text-ink-muted hover:text-ink md:inline"
            >
              {label}
            </a>
          ))}
          {/* Visitors: a plain sign-in link next to one filled button (sign up). Signed in: the
              one button leads into the app, since the account screens are not for them. */}
          {!signedIn && (
            <Link
              href={SIGN_IN_HREF}
              className="lp-link hidden text-sm font-medium text-ink-muted hover:text-ink md:inline"
            >
              {copy.signIn}
            </Link>
          )}
          {/* 44px tall on touch widths (client: comfortable touch areas). */}
          <ButtonLink
            href={signedIn ? signedInHref : SIGN_UP_HREF}
            size="sm"
            className="lp-btn max-md:h-11"
            variant={mode === "scrolled" ? "primary" : "secondary"}
          >
            {signedIn ? copy.openApp : copy.cta}
          </ButtonLink>
          <div className="flex items-center max-md:hidden">
            <LanguageMenu />
            <ThemeToggle />
          </div>
          {/* Narrow screens (client, 24 Nov 2026): the section links, theme, and language all
              live in one hamburger, so the bar holds only the logo, one button, and the menu. */}
          <div ref={menuRef} className="md:hidden">
            <Menu
              label={copy.menu}
              icon={<List size={24} aria-hidden />}
              items={[
                ...(signedIn
                  ? []
                  : [
                      {
                        id: "sign-in",
                        label: copy.signIn,
                        onSelect: () => {
                          window.location.href = SIGN_IN_HREF;
                        },
                      },
                    ]),
                ...sections.map(([id, label]) => ({
                  id,
                  label,
                  onSelect: () => {
                    if (!scrollToHashTarget(`#${id}`)) window.location.hash = id;
                  },
                })),
                { type: "separator" as const, id: "sections-sep" },
                ...preferences,
              ]}
            />
          </div>
        </nav>
      </Wrap>
    </header>
  );
}
