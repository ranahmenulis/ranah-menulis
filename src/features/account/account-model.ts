// The account's shape and its pure helpers. Deliberately NOT a client module: the server reads the
// session with these (`session.ts`), and anything imported from a "use client" file is only an
// opaque reference on the server. The device store and the hooks live in `account-store.ts`.

import {
  DEFAULT_NOTIFICATION_PREFS,
  mergeNotificationPrefs,
  parseNotificationPrefs,
  type NotificationPrefs,
  type NotificationPrefsPatch,
} from "@/features/notifications/preferences";
import { GENRES, type Genre } from "@/features/community/types";
import type { TargetChange } from "@/features/studio/streak";
import { parseTargetChanges } from "@/features/studio/target-setting";
import { mergeTours, parseTours, type Tours } from "@/features/tour/tour-state";
import { isLocale, type Locale } from "@/lib/i18n/config";
import { DEFAULT_TIME_ZONE, isTimeZone, type Country } from "./timezones";
import {
  DEFAULT_WRITING_PREFERENCES,
  parseWritingPreferences,
  type WritingPreferences,
} from "./writing-preferences";

export type AccountProfile = {
  name: string;
  username: string;
  bio: string;
  country: Country;
  timeZone: string;
  genres: Genre[];
  /** A small data URL made from the chosen photo; null shows the initials. */
  avatar: string | null;
  /**
   * A private profile shows others only the photo, the username, and a lock (FB-0112-14). Public
   * posts still appear in Community. Off by default.
   */
  isPrivate: boolean;
};

export type AccountPrefs = {
  /** Per event, in the app and by email, for those PRD 20 lets the reader turn off (PLT-11). */
  notifications: NotificationPrefs;
  /** Whether the streak shows on the public profile. Private is the default (Brief). */
  showStreak: boolean;
  writing: WritingPreferences;
  /** Daily word target history (`from` day -> words). Empty when the writer has not set one. */
  dailyTargets: TargetChange[];
  /** Which product tours were finished or skipped; a tour with no entry still opens by itself. */
  tours: Tours;
  /** Preferred UI language synced across devices (`id` | `en`). */
  locale?: Locale;
  /** ISO timestamp when Terms of Service & Community Guidelines were accepted. */
  termsAcceptedAt?: string;
};

export type Account = {
  email: string;
  /**
   * True for an account made on the Daftar screen on this device. It starts with no posts,
   * followers, or notifications; the untouched dummy reader (no stored account) does not set it.
   */
  registered?: boolean;
  /** ISO time the account was made; shown as "Anggota sejak". */
  memberSince: string;
  /** ISO time of the last password change; null when it was never changed here. */
  passwordChangedAt: string | null;
  profile: AccountProfile;
  prefs: AccountPrefs;
};

export type AccountPatch = {
  email?: string;
  registered?: boolean;
  memberSince?: string;
  passwordChangedAt?: string | null;
  profile?: Partial<AccountProfile>;
  prefs?: Partial<Omit<AccountPrefs, "writing" | "notifications">> & {
    writing?: Partial<WritingPreferences>;
    notifications?: NotificationPrefsPatch;
    tours?: Tours;
  };
};

/**
 * The dummy reader (same person as DUMMY_USER and the Community author "me") until real accounts
 * exist. Whatever the reader saves on the account screens is kept on top of this, on this device.
 */
export const DEFAULT_ACCOUNT: Account = {
  email: "rinjani@contoh.id",
  memberSince: "2026-11-01T00:00:00.000Z",
  passwordChangedAt: null,
  profile: {
    name: "Rinjani Putri",
    username: "rinjaniputri",
    bio: "Menulis cerpen dan esai tentang rumah, hujan, dan orang-orang yang menunggu.",
    country: "ID",
    timeZone: DEFAULT_TIME_ZONE,
    genres: ["Cerpen", "Esai"],
    avatar: null,
    isPrivate: false,
  },
  prefs: {
    notifications: DEFAULT_NOTIFICATION_PREFS,
    showStreak: false,
    writing: DEFAULT_WRITING_PREFERENCES,
    dailyTargets: [],
    tours: {},
  },
};

const text = (value: unknown, fallback: string) => (typeof value === "string" ? value : fallback);
const flag = (value: unknown, fallback: boolean) => (typeof value === "boolean" ? value : fallback);
const isoOr = (value: unknown, fallback: string | null) =>
  typeof value === "string" && !Number.isNaN(Date.parse(value)) ? value : fallback;
const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

function parseAccountPrefs(f: Record<string, unknown>): AccountPrefs {
  const d = DEFAULT_ACCOUNT;
  const locale = isLocale(f.locale) ? f.locale : undefined;
  const termsAcceptedAt = isoOr(f.termsAcceptedAt, null) ?? undefined;
  return {
    notifications: parseNotificationPrefs(f.notifications, f),
    showStreak: flag(f.showStreak, d.prefs.showStreak),
    writing: parseWritingPreferences(f.writing),
    dailyTargets: parseTargetChanges(f.dailyTargets),
    tours: parseTours(f.tours),
    ...(locale ? { locale } : {}),
    ...(termsAcceptedAt ? { termsAcceptedAt } : {}),
  };
}

function mergeAccountPrefs(current: AccountPrefs, patch?: AccountPatch["prefs"]): AccountPrefs {
  if (!patch) return current;
  const locale = patch.locale && isLocale(patch.locale) ? patch.locale : current.locale;
  const termsAcceptedAt = isoOr(patch.termsAcceptedAt, null) ?? current.termsAcceptedAt;
  return {
    ...current,
    ...patch,
    writing: { ...current.writing, ...patch.writing },
    notifications: mergeNotificationPrefs(current.notifications, patch.notifications),
    dailyTargets: patch.dailyTargets ?? current.dailyTargets,
    tours: mergeTours(current.tours, patch.tours),
    ...(locale ? { locale } : {}),
    ...(termsAcceptedAt ? { termsAcceptedAt } : {}),
  };
}

/** Reads storage defensively: a broken or old value falls back field by field, never throws. */
export function parseAccount(raw: string | null): Account {
  let data: unknown;
  try {
    data = raw ? JSON.parse(raw) : null;
  } catch {
    data = null;
  }
  if (!isRecord(data)) return DEFAULT_ACCOUNT;
  const d = DEFAULT_ACCOUNT;
  const p = isRecord(data.profile) ? data.profile : {};
  const f = isRecord(data.prefs) ? data.prefs : {};
  const genres = Array.isArray(p.genres)
    ? GENRES.filter((genre) => (p.genres as unknown[]).includes(genre))
    : d.profile.genres;
  return {
    email: text(data.email, d.email),
    ...(data.registered === true ? { registered: true } : {}),
    memberSince: isoOr(data.memberSince, d.memberSince) ?? d.memberSince,
    passwordChangedAt: isoOr(data.passwordChangedAt, null),
    profile: {
      name: text(p.name, d.profile.name),
      username: text(p.username, d.profile.username),
      bio: text(p.bio, d.profile.bio),
      country: p.country === "MY" ? "MY" : "ID",
      timeZone: isTimeZone(p.timeZone) ? p.timeZone : d.profile.timeZone,
      genres,
      // A device photo is a data URL; a signed-in account's photo is an https address (Storage).
      avatar:
        typeof p.avatar === "string" &&
        (p.avatar.startsWith("data:image/") || p.avatar.startsWith("https://"))
          ? p.avatar
          : null,
      isPrivate: flag(p.isPrivate, false),
    },
    prefs: parseAccountPrefs(f),
  };
}

export function mergeAccount(current: Account, patch: AccountPatch): Account {
  return {
    email: patch.email ?? current.email,
    ...((patch.registered ?? current.registered) ? { registered: true } : {}),
    memberSince: patch.memberSince ?? current.memberSince,
    passwordChangedAt:
      patch.passwordChangedAt === undefined ? current.passwordChangedAt : patch.passwordChangedAt,
    profile: { ...current.profile, ...patch.profile },
    prefs: mergeAccountPrefs(current.prefs, patch.prefs),
  };
}
