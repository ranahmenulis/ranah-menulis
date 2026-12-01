"use client";

import { createLocalListStore } from "@/lib/local-list-store";
import { ME_ID } from "../fixtures/authors";
import { showsSampleContent } from "../sample-content";
import { groupsRemoteSync } from "../storage/remote/remote-community-lists";
import {
  COASTAL_GROUP_ID,
  COASTAL_GROUP_NAME,
  initialMembership,
  type GroupMember,
  type WritingGroup,
} from "./group-model";

const coastalMember = (authorId: string, admin = false): GroupMember => ({
  authorId,
  membershipId: initialMembership(authorId),
  admin,
});

// Sample leaderboard rows for the first member, used only by tests (FB-0112-15: the app shows no
// invented word counts). They only count inside November 2026.
const sampleDays = [3, 7, 12, 18, 24].map((day, i) => ({
  authorId: "hafiz-rahman",
  membershipId: initialMembership("hafiz-rahman"),
  day: `2026-11-${String(day).padStart(2, "0")}`,
  words: 400 + i * 150,
}));

export const groupSeeds: readonly WritingGroup[] = [
  {
    id: COASTAL_GROUP_ID,
    name: COASTAL_GROUP_NAME,
    description: "Tempat berbagi cuplikan cerita tentang kota dan kehidupan di pesisir.",
    visibility: "privat",
    code: "PESISIR26",
    members: [
      { ...coastalMember("hafiz-rahman", true), board: true, boardSince: "2026-11-01" },
      coastalMember(ME_ID),
    ],
    invites: [],
    progress: [],
    hiddenPosts: [],
    words: showsSampleContent() ? sampleDays : [],
  },
  {
    id: "ruang-cerpen",
    name: "Ruang Cerpen",
    description: "Ruang untuk saling membaca cuplikan cerpen yang sedang dikerjakan.",
    visibility: "publik",
    code: "CERPEN26",
    members: [{ authorId: "hafiz-rahman", membershipId: "cerpen:hafiz-rahman", admin: true }],
    invites: [{ authorId: ME_ID, by: "hafiz-rahman" }],
    progress: [],
    hiddenPosts: [],
  },
];

function record(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function strings(row: Record<string, unknown>, keys: string[]) {
  return keys.every((key) => typeof row[key] === "string");
}

const isDay = (value: unknown) => typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);
const isCount = (value: unknown) =>
  typeof value === "number" && Number.isSafeInteger(value) && value >= 0;
const optional = (value: unknown, check: (v: unknown) => boolean) =>
  value === undefined || check(value);
const isLinkedWork = (value: unknown) =>
  record(value) &&
  (value.kind === "document" || value.kind === "book") &&
  strings(value, ["id", "title"]);
const rows = (value: unknown, check: (row: Record<string, unknown>) => boolean) =>
  Array.isArray(value) && value.every((row) => record(row) && check(row));

/** The leaderboard fields: absent on older circles, and well-formed when present. */
function hasValidBoard(value: Record<string, unknown>) {
  return (
    optional(value.kind, (v) => v === "permanent" || v === "challenge") &&
    optional(value.startsOn, isDay) &&
    optional(value.endsOn, isDay) &&
    optional(value.requests, (v) =>
      rows(v, (r) => typeof r.authorId === "string" && Number.isFinite(r.at)),
    ) &&
    optional(value.words, (v) =>
      rows(v, (r) => strings(r, ["authorId", "membershipId"]) && isDay(r.day) && isCount(r.words)),
    ) &&
    optional(value.finalBoard, (v) =>
      rows(
        v,
        (r) =>
          (r.authorId === null || typeof r.authorId === "string") &&
          typeof r.name === "string" &&
          isCount(r.words) &&
          isCount(r.rank),
      ),
    )
  );
}

function isGroup(value: unknown): value is WritingGroup {
  if (!record(value) || !strings(value, ["id", "name", "description", "code"])) return false;
  return (
    (value.visibility === "publik" ||
      value.visibility === "privat" ||
      value.visibility === "unlisted") &&
    optional(value.logoUrl, (v) => typeof v === "string") &&
    optional(value.codeEnabled, (v) => typeof v === "boolean") &&
    optional(value.inviteToken, (v) => typeof v === "string") &&
    optional(value.inviteLinkEnabled, (v) => typeof v === "boolean") &&
    Array.isArray(value.members) &&
    value.members.every(
      (row) =>
        record(row) &&
        strings(row, ["authorId", "membershipId"]) &&
        typeof row.admin === "boolean" &&
        optional(row.board, (v) => typeof v === "boolean") &&
        optional(row.boardSince, isDay) &&
        optional(row.linkedWork, isLinkedWork),
    ) &&
    Array.isArray(value.invites) &&
    value.invites.every((row) => record(row) && strings(row, ["authorId", "by"])) &&
    Array.isArray(value.progress) &&
    value.progress.every(
      (row) =>
        record(row) &&
        strings(row, ["id", "authorId", "membershipId", "username", "title"]) &&
        typeof row.words === "number" &&
        Number.isSafeInteger(row.words) &&
        row.words >= 0,
    ) &&
    Array.isArray(value.hiddenPosts) &&
    value.hiddenPosts.every((id) => typeof id === "string") &&
    optional(value.official, (v) => typeof v === "boolean") &&
    hasValidBoard(value)
  );
}

export const writingGroups = createLocalListStore(
  "ranah.writingGroups",
  isGroup,
  groupSeeds,
  groupsRemoteSync,
);

/**
 * What an account made on the Daftar screen starts with: the sample circles without "me" as a
 * member or an invitee (the sample world belongs to the untouched dummy reader).
 */
export function withoutSampleMe(groups: readonly WritingGroup[]): WritingGroup[] {
  return groups.map((group) => ({
    ...group,
    members: group.members.filter((member) => member.authorId !== ME_ID),
    invites: group.invites.filter((invite) => invite.authorId !== ME_ID),
  }));
}
