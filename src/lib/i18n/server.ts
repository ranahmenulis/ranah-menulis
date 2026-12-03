import { cache } from "react";
import { cookies, headers } from "next/headers";
import { isLocale, LOCALE_COOKIE, resolveLocale, type Locale } from "./config";
import { dictionaries, type Dictionary } from "./dictionaries";

/** Locale of the current request. Reads runtime data, so call it under a Suspense boundary. */
export const getLocale = cache(async (): Promise<Locale> => {
  const [store, requestHeaders] = await Promise.all([cookies(), headers()]);
  return resolveLocale(store.get(LOCALE_COOKIE)?.value, requestHeaders.get("accept-language"));
});

export async function getDictionary(): Promise<Dictionary> {
  return dictionaries[await getLocale()];
}

/**
 * Whether this visitor has picked a language yet, that is, the language cookie holds a supported
 * value. Without it the locale is only a guess from the browser, and the first visit asks.
 */
export const hasChosenLocale = cache(async (): Promise<boolean> => {
  const store = await cookies();
  return isLocale(store.get(LOCALE_COOKIE)?.value);
});
