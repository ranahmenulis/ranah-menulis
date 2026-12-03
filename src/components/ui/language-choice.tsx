"use client";

import { ArrowRight, Translate } from "@phosphor-icons/react/dist/ssr";
import { useEffect, useRef } from "react";
import { useFormStatus } from "react-dom";
import { Wordmark } from "@/components/ui/logo";
import { cn } from "@/lib/cn";
import type { Locale } from "@/lib/i18n/config";
import { setLocale } from "@/lib/i18n/actions";

/**
 * Both languages at once on purpose: the screen exists for the reader who cannot read the other one,
 * so its text is fixed and does not come from the dictionary.
 */
const CHOICES: readonly { code: Locale; name: string; action: string }[] = [
  { code: "id", name: "Bahasa Indonesia", action: "Lanjutkan dalam Bahasa Indonesia" },
  { code: "en", name: "English", action: "Continue in English" },
];

/**
 * One language button. The buttons are forms that call the server action, so a tap works even
 * before the page has hydrated (the language screen is the first thing on a slow connection).
 */
function Choice({
  code,
  name,
  action,
  suggested,
}: (typeof CHOICES)[number] & { suggested: Locale }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      lang={code}
      autoFocus={code === suggested}
      disabled={pending}
      aria-busy={pending}
      className={cn(
        "group flex w-full cursor-pointer items-center gap-4 rounded-2xl border border-line bg-surface p-5 text-left shadow-card",
        "transition-[background-color,scale] duration-120 ease-out hover:bg-accent-subtle active:scale-[0.98]",
        "disabled:cursor-default disabled:opacity-(--opacity-disabled) motion-reduce:transition-none",
      )}
    >
      <span className="grid min-w-0 flex-1 gap-0.5">
        <span className="heading-md">{name}</span>
        <span className="text-sm text-ink-muted">{action}</span>
      </span>
      <ArrowRight
        aria-hidden
        size={22}
        className="shrink-0 text-ink-muted transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none"
      />
    </button>
  );
}

/**
 * The first thing a visitor sees when they have not chosen a language yet: two large buttons
 * before the landing page, Masuk, or Daftar. The choice is stored in the language cookie, so this
 * does not come back, and the language menu in the top bar still changes it later.
 *
 * It is a native `<dialog>` rendered open on the server, so the first paint already has it and no
 * page flashes in the browser's guessed language; once hydrated it is upgraded to a modal, which
 * makes the page behind inert and keeps focus inside. It cannot be dismissed (no Escape): the only
 * way out is to choose. `suggested` (from Accept-Language) only decides which button has focus.
 */
export function LanguageChoice({ suggested }: { suggested: Locale }) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (dialog.open) dialog.close(); // rendered open by the server; showModal needs it closed
    dialog.showModal();
    return () => {
      if (dialog.open) dialog.close();
    };
  }, []);

  return (
    <dialog
      ref={ref}
      open
      aria-label="Pilih bahasa / Choose your language"
      onCancel={(event) => event.preventDefault()}
      // Chrome lets a first Escape close a modal even when `cancel` is prevented (no user activation
      // yet), so a dialog that closes without a choice being made opens again.
      onClose={(event) => {
        const dialog = event.currentTarget;
        if (dialog.isConnected && !dialog.open) dialog.showModal();
      }}
      className={cn(
        "fixed inset-0 z-100 m-0 h-dvh max-h-none w-dvw max-w-none overflow-y-auto border-0 bg-canvas p-0 text-ink",
        "backdrop:bg-canvas open:grid open:place-items-center",
      )}
    >
      <div className="grid w-full max-w-md justify-items-center gap-8 px-5 py-10 pt-[calc(2.5rem+var(--safe-top))]">
        <Wordmark height={48} />
        <div className="grid justify-items-center gap-2 text-center">
          <span
            aria-hidden
            className="grid size-11 place-items-center rounded-full bg-accent-subtle text-accent-ink"
          >
            <Translate size={24} weight="duotone" />
          </span>
          <h1 className="heading-lg">Pilih bahasa</h1>
          <p className="text-base text-ink-muted">Choose your language</p>
        </div>

        <div className="grid w-full gap-3">
          {CHOICES.map((choice) => (
            <form key={choice.code} action={setLocale.bind(null, choice.code)}>
              <Choice {...choice} suggested={suggested} />
            </form>
          ))}
        </div>

        <p className="text-center text-xs text-ink-muted">
          <span lang="id">Bisa diubah kapan saja lewat menu bahasa.</span>
          <br />
          <span lang="en">You can change this anytime from the language menu.</span>
        </p>
      </div>
    </dialog>
  );
}
