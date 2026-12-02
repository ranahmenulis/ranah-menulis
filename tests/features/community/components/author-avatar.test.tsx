import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { resetAccount, saveAccount } from "@/features/account/account-store";
import { AuthorAvatar } from "@/features/community/components/author-avatar";
import { ME_ID } from "@/features/community/fixtures/authors";

const PHOTO = "data:image/webp;base64,AAAA";

beforeEach(() => {
  window.localStorage.clear();
  resetAccount();
  saveAccount({ profile: { avatar: PHOTO } });
});
afterEach(cleanup);

describe("AuthorAvatar", () => {
  it("shows your own photo on your own entries", () => {
    render(<AuthorAvatar author={{ id: ME_ID, name: "Rinjani Putri" }} />);
    expect(screen.getByRole("img", { name: "Rinjani Putri" }).getAttribute("src")).toBe(PHOTO);
  });

  it("shows another writer's uploaded photo, also when their profile is private", () => {
    const url = "https://example.supabase.co/storage/v1/object/public/avatars/a/avatar.webp";
    render(<AuthorAvatar author={{ id: "other", name: "Ibnul Wafiy", avatarUrl: url }} />);
    expect(screen.getByRole("img", { name: "Ibnul Wafiy" }).getAttribute("src")).toBe(url);
  });

  it("keeps initials for every other author", () => {
    render(<AuthorAvatar author={{ id: "nur-aisyah", name: "Nur Aisyah" }} />);
    const avatar = screen.getByRole("img", { name: "Nur Aisyah" });
    expect(avatar.getAttribute("src")).toBeNull();
    expect(avatar.textContent).toBe("NA");
  });
});
