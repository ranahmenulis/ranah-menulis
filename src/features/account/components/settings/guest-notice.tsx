"use client";

import { EmptyState } from "@/components/ui/states";
import { useT } from "@/lib/i18n/provider";
import { SignInButton, SignUpButton } from "../auth-buttons";

/**
 * What a signed-out visitor sees instead of the settings: the settings belong to an account, and
 * without one the form would show the built-in sample profile. Both buttons return here afterwards.
 */
export function GuestNotice() {
  const c = useT().account.settings.guest;
  return (
    <EmptyState
      action={
        <div className="flex flex-wrap gap-3">
          <SignInButton>{c.signIn}</SignInButton>
          <SignUpButton variant="secondary">{c.signUp}</SignUpButton>
        </div>
      }
    >
      {c.message}
    </EmptyState>
  );
}
