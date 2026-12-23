import { useSyncExternalStore } from "react";
import type {
  LinkFileType,
  PasteLink,
  RefImportMediaType,
  RefImportReasonCode,
  SiteImport,
} from "./contract";

// Imports and Paste a link: the copy for each answer and failure, and the rows the site hides.
// The server sends a reason code, never its reason text, so every code has its own copy here.

/** Why an import failed, in the site's words. Never shows the code. */
export const IMPORT_REASON_TEXT = {
  not_expected_type: "The link gave a different kind of file.",
  too_large: "The file is too big to save.",
  too_slow: "The link was too slow. Upload the file instead.",
  link_refused: "We only open public https links. Upload the file instead.",
  link_status: "We couldn’t open the link. Check that it’s public.",
  link_unreachable: "We couldn’t reach the link. Try again later.",
  too_many_redirects:
    "The link redirects too many times. Paste the final link.",
  unreadable_file: "We couldn’t read the file.",
  cap_reached: "The Warehouse is full. Delete files to add more.",
  folder_gone: "The folder was deleted before the file was saved.",
  writes_disabled: "Saving files is turned off for this brand.",
  upload_failed: "We couldn’t save the file. Try again.",
  start_failed: "The import didn’t start. Try again.",
  expired: "This took too long. Paste the link again.",
  internal: "Something went wrong. Try again.",
} as const satisfies Record<RefImportReasonCode, string>;

/** A failed import's copy; a failure with no code gets the plain fallback. */
export const importReasonText = (code: RefImportReasonCode | null): string =>
  code ? IMPORT_REASON_TEXT[code] : IMPORT_REASON_TEXT.internal;

/** An import still on its way: queued or running (a stalled one too, until the sweep ends it). */
export const importOpen = (i: Pick<SiteImport, "status">): boolean =>
  i.status === "queued" || i.status === "running";

/** What a row says when a stalled import waits for the sweep. */
export const STALLED_TEXT = "This is taking longer than usual.";

const MEDIA_LABEL = {
  image: "Image",
  pdf: "PDF",
  text: "Text",
  audio: "Audio",
  video: "Video",
  file: "File",
} as const satisfies Record<RefImportMediaType, string>;

const MEDIA_ICON = {
  image: "image",
  pdf: "doc",
  text: "doc",
  audio: "voice",
  video: "videos",
  file: "clip",
} as const satisfies Record<RefImportMediaType, string>;

export const importLabel = (t: RefImportMediaType): string => MEDIA_LABEL[t];
export const importIcon = (t: RefImportMediaType): string => MEDIA_ICON[t];

/** A row's name: the import's title, else what it is ("PDF from a link"). */
export const importName = (
  i: Pick<SiteImport, "title" | "mediaType">,
): string => i.title?.trim() || `${MEDIA_LABEL[i.mediaType]} from a link`;

/**
 * Some import finished since the last read (`prev`): it is done in `next` and was open, or new,
 * before. The brand's lists then refresh to show its file. A first read refreshes nothing.
 */
export function importFinished(
  prev: readonly Pick<SiteImport, "id" | "status">[] | undefined,
  next: readonly Pick<SiteImport, "id" | "status">[],
): boolean {
  if (!prev) return false;
  const was = new Map(prev.map((i) => [i.id, i.status]));
  return next.some((i) => i.status === "done" && was.get(i.id) !== "done");
}

// ---- Paste a link: what happened ----

const FILE_WORD = {
  pdf: "PDF",
  image: "image",
} as const satisfies Record<LinkFileType, string>;

/** The toast after Paste a link: fetched as a file, already saved, or kept as a link. */
export function pasteLinkText(r: PasteLink, folder: string): string {
  switch (r.result) {
    case "importing":
      return `Saving the ${FILE_WORD[r.mediaType]} to ${folder}…`;
    case "already_saved":
      return r.inTrash
        ? `That ${FILE_WORD[r.mediaType]} is in Trash. Restore it from there.`
        : `That ${FILE_WORD[r.mediaType]} is already in your Warehouse.`;
    case "link":
      return `Link added to ${folder}. We’ll keep the link.`;
  }
}

// ---- Skip: a failed row hidden in this browser ----

/** The most skipped imports kept per brand; the oldest go first. */
export const MAX_SKIPS = 200;

const skipKey = (ws: string): string => `wh-import-skips:${ws}`;

type SkipStore = Pick<Storage, "getItem" | "setItem">;

function local(): SkipStore | null {
  try {
    return typeof localStorage === "undefined" ? null : localStorage;
  } catch {
    return null;
  }
}

/**
 * A skip's key: the import and the failure it hides. memory-service starts a failed import again
 * under the same id when its link is pasted again, so a later failure gets a new key and shows.
 */
export const skipKeyOf = (i: Pick<SiteImport, "id" | "updatedAt">): string =>
  `${i.id}@${i.updatedAt}`;

/** The failures (skipKeyOf) this browser skipped for a brand. */
export function loadSkips(
  ws: string,
  store: SkipStore | null = local(),
): string[] {
  try {
    const raw = store?.getItem(skipKey(ws));
    if (!raw) return [];
    const v: unknown = JSON.parse(raw);
    return Array.isArray(v)
      ? v.filter((x): x is string => typeof x === "string")
      : [];
  } catch {
    return [];
  }
}

/** Adds one skipped failure and returns the brand's list. */
export function addSkip(
  ws: string,
  key: string,
  store: SkipStore | null = local(),
): string[] {
  const next = [...loadSkips(ws, store).filter((x) => x !== key), key].slice(
    -MAX_SKIPS,
  );
  try {
    store?.setItem(skipKey(ws), JSON.stringify(next));
  } catch {
    // private mode or a full store: the row stays hidden until the page reloads
  }
  return next;
}

/** The rows to show: a failure this browser skipped is hidden. */
export const shownImports = (
  items: readonly SiteImport[],
  skipped: ReadonlySet<string>,
): SiteImport[] =>
  items.filter((i) => !(i.status === "failed" && skipped.has(skipKeyOf(i))));

const NONE: ReadonlySet<string> = new Set();
const skipCache = new Map<string, ReadonlySet<string>>();
const skipSubs = new Set<() => void>();

function skipsOf(ws: string): ReadonlySet<string> {
  let s = skipCache.get(ws);
  if (!s) {
    s = new Set(loadSkips(ws));
    skipCache.set(ws, s);
  }
  return s;
}

function subscribeSkips(fn: () => void): () => void {
  skipSubs.add(fn);
  return () => {
    skipSubs.delete(fn);
  };
}

/** Hides a failure (skipKeyOf) in this browser, for every page that lists the brand's imports. */
export function skipImport(ws: string, key: string): void {
  skipCache.set(ws, new Set(addSkip(ws, key)));
  for (const fn of skipSubs) fn();
}

/** The brand's skipped imports in this browser; none on the server. */
export function useImportSkips(ws: string | null): ReadonlySet<string> {
  return useSyncExternalStore(
    subscribeSkips,
    () => (ws ? skipsOf(ws) : NONE),
    () => NONE,
  );
}
