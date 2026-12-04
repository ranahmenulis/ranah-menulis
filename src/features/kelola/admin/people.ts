import { readAccount, type Account } from "@/features/account/account-store";
import { ownAuthor } from "@/features/account/own-identity";
import { authors } from "@/features/community/fixtures/authors";
import { showsSampleContent } from "@/features/community/sample-content";
import { registeredAuthor } from "@/features/community/post-model";
import type { Locale } from "@/lib/i18n/config";
import { ME_ID, SETUP_ID } from "../identity";
import { adminCopy } from "./copy/admin-copy";
import { directory, type Person } from "./people-directory";

export type { Person };

const samplePeople = (): Person[] =>
  showsSampleContent() ? authors.map(({ id, name, handle }) => ({ id, name, handle })) : [];

/**
 * The people the Admin screen manages: every registered account (`people-directory.ts`). The dummy
 * Community authors only join them where sample content is on (component tests). The directory
 * holds the signed-in account as `ME_ID`; a sample entry never shadows a real one.
 */
export function listPeople(real: readonly Person[] = directory.read()): Person[] {
  const known = new Set(real.map((p) => p.id));
  return [...real, ...samplePeople().filter((p) => !known.has(p.id))];
}

export function personById(id: string, account: Account = readAccount()): Person | undefined {
  if (id === ME_ID) {
    const me = ownAuthor(account);
    return { id: me.id, name: me.name, handle: me.handle };
  }
  const found =
    directory.read().find((p) => p.id === id) ??
    samplePeople().find((p) => p.id === id) ??
    registeredAuthor(id);
  return found ? { id: found.id, name: found.name, handle: found.handle } : undefined;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** A name to show for an id: "(kamu)" marks the signed-in account; an unknown account is not an id. */
export function personLabel(
  id: string,
  locale: Locale = "id",
  account: Account = readAccount(),
): string {
  const copy = adminCopy(locale);
  if (id === SETUP_ID) return copy.setup;
  const person = personById(id, account);
  if (!person) return UUID.test(id) ? copy.unknownUser : id;
  return id === ME_ID ? `${person.name} (${copy.you})` : person.name;
}

/** The name of a writer on a hand-in: no "(kamu)" marker, since the reader is not the subject. */
export function personName(
  id: string | undefined,
  locale: Locale = "id",
  account: Account = readAccount(),
): string {
  const copy = adminCopy(locale);
  if (!id) return copy.unknownUser;
  return personById(id, account)?.name ?? copy.unknownUser;
}
