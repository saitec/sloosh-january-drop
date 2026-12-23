// Pure helpers for Settings (app.js:1054-1099, 1750-1800, 2019). No React, no fetch.

import type { ReadRow, Workspace } from "@/lib/contract";
import type { Person, PersonRole } from "./contract";

// ---- the tabs ----

export const SETTINGS_TABS = [
  { id: "people", name: "People" },
  { id: "warehouse", name: "Warehouse" },
  { id: "apps", name: "Apps" },
  { id: "account", name: "Account" },
] as const;

export type Section = (typeof SETTINGS_TABS)[number]["id"];

export const isSection = (v: unknown): v is Section =>
  SETTINGS_TABS.some((t) => t.id === v);

/** `/settings/<id>` */
export const sectionHref = (id: Section): string => `/settings/${id}`;

// ---- people ----

/** "Owner" for org:admin and org:owner, "Can edit" for org:member. */
export const ROLE_LABEL: Readonly<Record<PersonRole, string>> = {
  owner: "Owner",
  member: "Can edit",
};

export const ROLE_ITEMS: readonly { id: PersonRole; name: string }[] = [
  { id: "owner", name: ROLE_LABEL.owner },
  { id: "member", name: ROLE_LABEL.member },
];

/** The invite form's role button, read out: "They can edit" (app.js:1074). */
export const inviteRoleLabel = (role: PersonRole): string =>
  role === "owner" ? "They are an owner" : "They can edit";

/** Up to two initials from a name (app.js:1058). */
export const initials = (name: string): string =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0] ?? "")
    .slice(0, 2)
    .join("")
    .toUpperCase();

const EMAIL_RE = /^\S+@\S+\.\S+$/;

/** The invite field's error, or null (app.js:1757-1762). */
export function checkInviteEmail(
  value: string,
  people: readonly Pick<Person, "email">[],
): string | null {
  const email = value.trim().toLowerCase();
  if (!EMAIL_RE.test(email))
    return email ? "Enter their full email." : "Enter an email.";
  if (people.some((p) => p.email.toLowerCase() === email))
    return "They’re already here.";
  return null;
}

/** The name a toast uses for a person: their name, else their email. */
export const whoOf = (p: Pick<Person, "name" | "email">): string =>
  p.name || p.email;

/** "Mira Shah is now an owner" / "Mira Shah can now edit" (app.js:1766). */
export const roleToast = (
  p: Pick<Person, "name" | "email">,
  role: PersonRole,
): string =>
  role === "owner" ? `${whoOf(p)} is now an owner` : `${whoOf(p)} can now edit`;

/** "Invite to x cancelled" / "Mira Shah removed" (app.js:1771). */
export const removeToast = (
  p: Pick<Person, "kind" | "name" | "email">,
): string =>
  p.kind === "invite"
    ? `Invite to ${p.email} cancelled`
    : `${whoOf(p)} removed`;

/** How long a new row keeps .is-new (app.js:1764). */
export const NEW_ROW_MS = 600;

// ---- the brand name and the account name ----

/** The Save error for a name field, or null when it may be saved. */
export const checkName = (value: string, empty: string): string | null =>
  value.trim() ? null : empty;

/** "Mira Shah" -> { firstName: "Mira", lastName: "Shah" }; one word has no last name. */
export function splitName(full: string): {
  firstName: string;
  lastName: string;
} {
  const words = full.trim().split(/\s+/).filter(Boolean);
  const [first = "", ...rest] = words;
  return { firstName: first, lastName: rest.join(" ") };
}

// ---- what we read ----

export const READ_LABELS: readonly {
  source: ReadRow["source"];
  name: string;
  icon: string;
}[] = [
  { source: "website", name: "Website", icon: "globe" },
  { source: "instagram", name: "Instagram", icon: "m-instagram" },
  { source: "youtube", name: "YouTube", icon: "m-youtube" },
  { source: "meta_ads", name: "Meta ad library", icon: "m-meta" },
];

/**
 * What a source's dd says; null shows the muted "Not added". `live` is lib/hooks readLive: the
 * server also calls a source that never started "queued", so queued reads "Reading…" only while
 * a read is under way.
 */
export function readValue(
  row: ReadRow | undefined,
  live: boolean,
): string | null {
  if (!row) return null;
  switch (row.state) {
    case "done":
      return "Read";
    case "queued":
      return live ? "Reading…" : "Not read yet";
    case "running":
      return "Reading…";
    case "failed":
      return "Could not read";
    default:
      return null;
  }
}

// ---- the import list ----

const MIME_BY_EXT: Readonly<Record<string, string>> = {
  svg: "image/svg+xml",
  pdf: "application/pdf",
  ttf: "font/ttf",
  otf: "font/otf",
  woff: "font/woff",
  woff2: "font/woff2",
};

const extOf = (name: string): string =>
  /\.([a-z0-9]+)$/i.exec(name)?.[1]?.toLowerCase() ?? "";

/** The file's MIME type: the browser's, else by extension (fonts often come with none). */
export const mimeOf = (file: { type?: string; name: string }): string =>
  file.type || MIME_BY_EXT[extOf(file.name)] || "application/octet-stream";

/**
 * The wall folder an imported file goes to: pictures and clips to Media, voice-overs to Media
 * itself (as uploads do), everything else (logos, fonts, brand PDFs) to Brand kit.
 */
export function importFolder(
  file: { type?: string; name: string },
  wall: Workspace["wall"],
): string {
  const mime = mimeOf(file);
  if (mime === "image/svg+xml") return wall.brandKit;
  if (mime.startsWith("image/")) return wall.mediaImages;
  if (mime.startsWith("video/")) return wall.mediaVideos;
  if (mime.startsWith("audio/")) return wall.media;
  return wall.brandKit;
}

// ---- apps ----

/** 1 credit = 1000 units (millicredits). */
export const UNITS_PER_CREDIT = 1000;

/** The daily limit choices in credits (no "No limit"). */
export const LIMIT_CHOICES = [50, 100, 500, 1000] as const;

export const unitsOf = (credits: number): number =>
  Math.round(credits * UNITS_PER_CREDIT);

export const creditsOf = (units: number): number =>
  Math.floor(units / UNITS_PER_CREDIT);

/** "1,000" */
export const creditText = (n: number): string => n.toLocaleString("en");

/** The PUT /control/policy body: the new limit, with the ask-first threshold kept at or under it. */
export function policyFor(
  credits: number,
  current: { confirmationThresholdUnits: number } | undefined,
): { dailyLimitUnits: number; confirmationThresholdUnits: number } {
  const dailyLimitUnits = unitsOf(credits);
  return {
    dailyLimitUnits,
    confirmationThresholdUnits: Math.min(
      current?.confirmationThresholdUnits ?? 0,
      dailyLimitUnits,
    ),
  };
}

/** "Daily limit set to 1,000 credits" (app.js:2019). */
export const limitToast = (credits: number): string =>
  `Daily limit set to ${creditText(credits)} credits`;

/** What "What your AI can do" lists (u5 §10 + PLAN §0). */
export const CAN_ITEMS: readonly { icon: "tick" | "x"; text: string }[] = [
  {
    icon: "tick",
    text: "Read every folder except Search only",
  },
  { icon: "tick", text: "Search everything" },
  { icon: "tick", text: "Add and change rules and notes" },
  { icon: "tick", text: "Add pictures and files" },
  {
    icon: "x",
    text: "Delete for good. The Trash keeps it.",
  },
];

/** A connection's date, for "Connected 3 Dec 2026". */
export const shortDate = (iso: string): string =>
  new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
