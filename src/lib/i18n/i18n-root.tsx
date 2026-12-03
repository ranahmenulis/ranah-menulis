import type { ReactNode } from "react";
import { LanguageChoice } from "@/components/ui/language-choice";
import { I18nProvider } from "./provider";
import { getDictionary, getLocale, hasChosenLocale } from "./server";

/**
 * Reads the request's locale once and hands the dictionary to client components. A visitor who has
 * not chosen a language yet first gets the language choice, before any page.
 */
export async function I18nRoot({ children }: { children: ReactNode }) {
  const [locale, dictionary, chosen] = await Promise.all([
    getLocale(),
    getDictionary(),
    hasChosenLocale(),
  ]);
  return (
    <I18nProvider locale={locale} dictionary={dictionary}>
      {children}
      {!chosen && <LanguageChoice suggested={locale} />}
    </I18nProvider>
  );
}
