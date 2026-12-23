import {
  fileUrl,
  KIND,
  LINK_TAG,
  lockedFor,
  NO_AI_TAG,
  type FileItem,
} from "@/components/folder/files";
import { isApiError } from "@/lib/api";
import { READ_FIRST_TAG } from "@/lib/contract";
import {
  ago,
  BAD_TAG,
  GOOD_TAG,
  hasWinnerTag,
  isMachineTag,
  longevityOf,
  sizeOf,
} from "@/lib/helpers";

// The file drawer's pure rules (app.js:1280-1306, 1845, 1861-1866): which API a link names, the
// panel's place in its folder, its link, and the rows of its details.

export type FileType = "ref" | "doc";

/** `?type=` of /f/{folder}/{file}; anything else is unknown. */
export const parseType = (v: string | null | undefined): FileType | null =>
  v === "ref" || v === "doc" ? v : null;

/** A 404 (or its code): the file was deleted, or the link was wrong. */
export const isGone = (e: unknown): boolean =>
  isApiError(e) && (e.status === 404 || e.code === "not_found");

/** Not a ref: not found, or an id the refs route will not take. The drawer then asks for a doc. */
export const isMiss = (e: unknown): boolean =>
  isGone(e) || (isApiError(e) && e.status === 400);

/** What one query of the drawer knows. */
export interface Probe<T> {
  data: T | undefined;
  error: unknown;
}

export type Resolved<R, D> =
  | { state: "loading" }
  | { state: "ref"; ref: R }
  | { state: "doc"; doc: D }
  | { state: "gone" }
  | { state: "error"; error: unknown };

/**
 * Which API to ask. A link with ?type, or a file the folder lists, names it. Without either (the
 * palette's links and old ones), ask for a ref first and for a doc when the ref is not found.
 */
export function wants(
  type: FileType | null,
  refGone: boolean,
): { ref: boolean; doc: boolean } {
  if (type === "ref") return { ref: true, doc: false };
  if (type === "doc") return { ref: false, doc: true };
  return { ref: true, doc: refGone };
}

/** The file the drawer shows, from the ref and doc queries (see `wants`). */
export function resolveFile<R, D>(
  type: FileType | null,
  ref: Probe<R>,
  doc: Probe<D>,
): Resolved<R, D> {
  if (type !== "doc") {
    if (ref.data !== undefined) return { state: "ref", ref: ref.data };
    if (ref.error == null) return { state: "loading" };
    if (type === "ref")
      return isGone(ref.error)
        ? { state: "gone" }
        : { state: "error", error: ref.error };
    if (!isMiss(ref.error)) return { state: "error", error: ref.error };
  }
  if (doc.data !== undefined) return { state: "doc", doc: doc.data };
  if (doc.error == null) return { state: "loading" };
  return isGone(doc.error)
    ? { state: "gone" }
    : { state: "error", error: doc.error };
}

/** "3 of 12", or nothing when the file is not in the list. */
export function positionOf(
  list: readonly { id: string }[],
  id: string,
): { i: number; n: number; text: string } {
  const i = list.findIndex((x) => x.id === id);
  return {
    i,
    n: list.length,
    text: i >= 0 ? `${i + 1} of ${list.length}` : "",
  };
}

/** The file before (-1) or after (1) this one, or null at either end (app.js:1845). */
export function stepTarget<T extends { id: string }>(
  list: readonly T[],
  id: string,
  dir: 1 | -1,
): T | null {
  const i = list.findIndex((x) => x.id === id);
  if (i < 0) return null;
  return list[i + dir] ?? null;
}

/** /f/{folder}/{file}?type=..: the drawer's own route, so it skips the guess. */
export const drawerHref = (
  slug: string,
  x: { id: string; type: string },
): string =>
  `/f/${encodeURIComponent(slug)}/${encodeURIComponent(x.id)}${
    x.type === "ref" || x.type === "doc" ? `?type=${x.type}` : ""
  }`;

/** Copy link (u5 §10): a saved link's address, else the file's URL on this site. */
export const linkText = (
  x: Pick<FileItem, "kind" | "url" | "id">,
  origin: string,
  slug: string,
): string =>
  x.kind === "link" && x.url ? `https://${x.url}` : fileUrl(origin, slug, x.id);

/** Tags the drawer never shows as chips: markers, and the marks the badge already shows. */
const HIDDEN_TAGS: ReadonlySet<string> = new Set([
  LINK_TAG,
  READ_FIRST_TAG,
  GOOD_TAG,
  BAD_TAG,
]);

/**
 * Tags shown as chips. The markers for links and "Read this first", the mark tags (the badge
 * shows them) and research's machine tags (dates, active, tier:) stay hidden. The winner tag hides
 * in any case and with spaces, as memory-service reads it; good and bad example only as the exact
 * tag.
 */
export const tagLabels = (tags: readonly string[]): string[] =>
  tags
    .filter(
      (t) => !HIDDEN_TAGS.has(t) && !hasWinnerTag([t]) && !isMachineTag(t),
    )
    .map((t) => (t === NO_AI_TAG ? "No AI use" : t));

/** A text's size in bytes. */
export const bytesOf = (text: string): number =>
  new TextEncoder().encode(text).length;

export interface MetaRow {
  label: string;
  value: string;
}

/**
 * The details list (app.js:1297): Folder, Kind, Ad run, Claude and ChatGPT, Size, Added. `ai` is
 * what a chat does with the file when it starts, from the Now view (ai-text.ts).
 * Ad run is a research ad's run time, where the prototype shows its return on ad spend.
 */
export function metaRows(
  x: FileItem,
  folderName: string,
  ai: string,
  now: number = Date.now(),
): MetaRow[] {
  const rows: MetaRow[] = [
    { label: "Folder", value: folderName },
    { label: "Kind", value: KIND[x.kind] },
  ];
  const ran = x.type === "ref" ? longevityOf(x.tags) : null;
  if (ran) rows.push({ label: "Ad run", value: ran });
  rows.push({ label: "Claude and ChatGPT", value: ai });
  const size =
    x.size != null ? x.size : x.text != null ? bytesOf(x.text) : null;
  if (size != null) rows.push({ label: "Size", value: sizeOf(size) });
  if (x.added > 0) rows.push({ label: "Added", value: ago(x.added, now) });
  return rows;
}

/** The note on a file marked No AI use: name only (memory-service refuses every AI read). */
export const NO_AI_NOTE =
  "For people only. AI sees its name but never opens it.";

/** A doc's description: one plain line the AI reads about it, at most 200 characters. */
export const DESCRIPTION_MAX = 200;

/**
 * Why memory-service would refuse this description, or null. It takes one plain line with no
 * angle brackets or control characters; the server checks the rest (invisible characters).
 */
export function descriptionError(text: string): string | null {
  const t = text.trim();
  if (t.length > DESCRIPTION_MAX)
    return `Keep it to ${DESCRIPTION_MAX} characters.`;
  if (/[<>]/.test(t) || hasControl(t))
    return "Use one plain line, without < or >.";
  if (/memory_document/i.test(t)) return "Leave out the word memory_document.";
  return null;
}

const hasControl = (t: string): boolean =>
  [...t].some((c) => {
    const n = c.codePointAt(0) ?? 0;
    return n < 0x20 || (n >= 0x7f && n <= 0x9f);
  });

/** The PATCH value: the trimmed line, or null to clear it. */
export const descriptionPatch = (text: string): string | null =>
  text.trim() || null;

/** What the primary button says (app.js:1303). */
export const mainAction = (
  x: Pick<FileItem, "kind">,
): { label: string; icon: string } =>
  x.kind === "link"
    ? { label: "Open the site", icon: "globe" }
    : { label: "Download", icon: "download" };

/**
 * Whether the drawer shows Edit: only for a rule or a note (not a saved link). Anyone who can add
 * a rule edits an unprotected one; only the owner and admins edit a protected one, such as
 * DESIGN.md (POST /docs/:id/versions answers 403 owner_only to a member).
 */
export function canEditDoc(
  x: Pick<
    FileItem,
    "type" | "kind" | "docKind" | "text" | "version" | "protected"
  >,
  owner: boolean,
): boolean {
  if (x.type !== "doc" || x.kind !== "doc" || x.docKind === null) return false;
  if (x.text === null || x.version === null) return false;
  return !lockedFor(x, owner);
}

/** A safe name for a doc saved as a Markdown file. */
export const mdName = (name: string): string =>
  `${name.replace(/[\\/:*?"<>|\s]+/g, " ").trim() || "Untitled"}.md`;
