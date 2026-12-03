import { cache } from "react";
import { cookies, headers } from "next/headers";
import { isLocale, LOCALE_COOKIE, resolveLocale, type Locale } from "./config";
import { dictionaries, type Dictionary } from "./dictionaries";

/** Locale of the current request. Reads runtime data, so call it under a Suspense boundary. */
export const getLocale = cache(async (accountLocale?: string): Promise<Locale> => {
  const [store, requestHeaders] = await Promise.all([cookies(), headers()]);
  const cookie = store.get(LOCALE_COOKIE)?.value;
  if (isLocale(cookie)) return cookie;
  if (isLocale(accountLocale)) return accountLocale;
  return resolveLocale(undefined, requestHeaders.get("accept-language"));
});

export async function getDictionary(accountLocale?: string): Promise<Dictionary> {
  return dictionaries[await getLocale(accountLocale)];
}

/**
 * Whether this visitor has picked a language yet, that is, the language cookie (or the signed-in
 * account's stored preference) holds a supported value.
 */
export const hasChosenLocale = cache(async (accountLocale?: string): Promise<boolean> => {
  const store = await cookies();
  return isLocale(store.get(LOCALE_COOKIE)?.value) || isLocale(accountLocale);
});
