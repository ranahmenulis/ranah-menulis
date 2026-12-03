import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import {
  CommunityGuidelinesView,
  TermsOfServiceView,
} from "@/features/legal/components/legal-document-view";
import { SessionProvider, type SessionInfo } from "@/lib/auth/session-context";

const guest: SessionInfo = { status: "guest", userId: null, platformRoles: [] };
const user: SessionInfo = { status: "user", userId: "u1", platformRoles: [] };

afterEach(cleanup);

describe("CommunityGuidelinesView", () => {
  it("renders all ten sections, External Promotion Policy, Enforcement, Commitment, and support email", () => {
    render(
      <SessionProvider value={guest}>
        <CommunityGuidelinesView />
      </SessionProvider>,
    );
    expect(screen.getByRole("heading", { level: 1, name: "Community Guidelines" })).toBeTruthy();
    for (const heading of [
      "Respect & Responsibility",
      "Content & Writing Ethics",
      "AI-Assisted Writing & Content Integrity",
      "Spam & Misuse",
      "External Promotion Policy",
      "Privacy & User Safety",
      "Community Projects & Collaboration",
      "Conflict of Interest",
      "Platform Responsibility & User Transactions",
      "Reporting & Enforcement",
    ]) {
      expect(screen.getByRole("heading", { level: 2, name: heading })).toBeTruthy();
    }
    expect(screen.getByText("Write. Grow. Connect. Publish.")).toBeTruthy();
    expect(screen.getByText("Terakhir diperbarui: 3 Desember 2026.")).toBeTruthy();
    const mail = screen.getByRole("link", { name: "support@ranahmenulis.com" });
    expect(mail.getAttribute("href")).toBe("mailto:support@ranahmenulis.com");
  });

  it("links back to Settings About section when opened from Pengaturan", () => {
    render(
      <SessionProvider value={user}>
        <CommunityGuidelinesView from="pengaturan" />
      </SessionProvider>,
    );
    expect(screen.getByRole("link", { name: "Kembali ke Pengaturan" }).getAttribute("href")).toBe(
      "/pengaturan#about",
    );
  });
});

describe("TermsOfServiceView", () => {
  it("renders Terms of Service sections, Community Guidelines link, and support email", () => {
    render(
      <SessionProvider value={guest}>
        <TermsOfServiceView />
      </SessionProvider>,
    );
    expect(screen.getByRole("heading", { level: 1, name: "Terms of Service" })).toBeTruthy();
    expect(
      screen.getByRole("link", { name: "Baca Community Guidelines lengkap" }).getAttribute("href"),
    ).toBe("/pedoman-komunitas");
    expect(
      screen.getByRole("link", { name: "support@ranahmenulis.com" }).getAttribute("href"),
    ).toBe("mailto:support@ranahmenulis.com");
  });
});
