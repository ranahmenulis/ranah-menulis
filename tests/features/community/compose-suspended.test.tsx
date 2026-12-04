import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), back: vi.fn() }),
}));

import { ToastProvider } from "@/components/ui/toast";
import { ComposeView } from "@/features/community/components/compose/compose-view";
import { SessionProvider } from "@/lib/auth/session-context";

afterEach(cleanup);

describe("ComposeView suspension guard (FB-UAT-06)", () => {
  it("blocks suspended accounts from composing or publishing at /tulis", () => {
    render(
      <ToastProvider>
        <SessionProvider
          value={{
            status: "user",
            userId: "00000000-0000-0000-0000-000000000001",
            platformRoles: [],
            onboarded: true,
            suspended: true,
          }}
        >
          <ComposeView draftId={null} />
        </SessionProvider>
      </ToastProvider>,
    );

    expect(screen.getByText("Akunmu sedang ditangguhkan.")).toBeTruthy();
    expect(screen.getByText(/support@ranahmenulis\.com/)).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Terbitkan" })).toBeNull();
  });
});
