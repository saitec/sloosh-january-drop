"use client";

import type { QueryClient } from "@tanstack/react-query";
import {
  ApiError,
  completeUpload,
  deleteRef,
  isApiError,
  putUpload,
  startUpload,
} from "@/lib/api";
import { HAS_EMAILS, userError } from "@/lib/errors";
import { fileKind, isReviewsFile, plural } from "@/lib/helpers";
import { qk } from "@/lib/hooks";
import { say } from "@/lib/live";
import { showToast, type ToastInput } from "@/lib/store";
import { uploadTarget, wallNameOf, type Wall } from "@/components/folder/files";
import { addPending, dropPending, markFresh, type PendingFile } from "./store";

// An upload (app.js:1471-1497) against the API: start (a signed PUT), the bytes straight to
// storage, then complete. Three at a time; one that fails does not stop the others.

/** Files that upload at once. */
export const LANES = 3;

const MIME_BY_EXT: Readonly<Record<string, string>> = {
  svg: "image/svg+xml",
  pdf: "application/pdf",
  md: "text/markdown",
  txt: "text/plain",
  csv: "text/csv",
  json: "application/json",
};

/**
 * The file's MIME type: the browser's, else by its extension. A CSV or JSON always goes by its
 * extension: Windows calls a CSV application/vnd.ms-excel, which the service refuses.
 */
export function mimeFor(file: { type?: string; name: string }): string {
  const ext = /\.([a-z0-9]+)$/i.exec(file.name)?.[1]?.toLowerCase() ?? "";
  if (isReviewsFile(file.name)) return MIME_BY_EXT[ext] ?? "text/plain";
  return file.type || MIME_BY_EXT[ext] || "application/octet-stream";
}

/** The service keeps a text file up to 5 MiB (memory-service REF_MAX_BYTES.text). */
export const TEXT_MAX_BYTES = 5 * 1024 * 1024;

const EMAIL_LOCAL_CHAR = /[A-Za-z0-9._%+-]/;
/** A domain after the "@": labels joined by dots, at least two of them; any after the first can end it. */
const EMAIL_DOMAIN = /^[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+/;
const EMAIL_TLD = /^[A-Za-z]{2,}$/;
/** Picture names such as logo@2x.png: a file ending, never a domain ending. */
const FILE_ENDINGS: ReadonlySet<string> = new Set([
  "png",
  "jpg",
  "jpeg",
  "gif",
  "webp",
  "avif",
  "svg",
  "heic",
  "bmp",
  "tif",
  "tiff",
  "ico",
]);
/** The longest domain name the scan reads after an "@". */
const DOMAIN_MAX = 253;

/**
 * Whether `text` holds an email address: a name character, "@", then a domain with a dot and a
 * two-letter ending. One pass from "@" to "@", so a large file cannot stall the page. "@handle",
 * "Mira @ Harbor Home" and "logo@2x.png" are not addresses.
 */
export function hasEmail(text: string): boolean {
  for (let at = text.indexOf("@"); at !== -1; at = text.indexOf("@", at + 1)) {
    const before = text[at - 1];
    if (before === undefined || !EMAIL_LOCAL_CHAR.test(before)) continue;
    const domain = EMAIL_DOMAIN.exec(text.slice(at + 1, at + 1 + DOMAIN_MAX));
    const endings = domain?.[0].split(".").slice(1) ?? [];
    if (
      endings.some(
        (e) => EMAIL_TLD.test(e) && !FILE_ENDINGS.has(e.toLowerCase()),
      )
    )
      return true;
  }
  return false;
}

/**
 * Refuses a CSV or JSON that holds an email address, before any of it leaves the page. NULs are
 * dropped first, so a UTF-16 export is read too.
 */
export async function checkReviews(file: File): Promise<void> {
  if (!isReviewsFile(file.name)) return;
  if (file.size > TEXT_MAX_BYTES)
    throw new ApiError(413, "too_large", "The file is larger than 5 MB.");
  const text = (await file.text()).replaceAll("\0", "");
  if (hasEmail(text))
    throw new ApiError(400, HAS_EMAILS, "The file holds an email address.");
}

/** Whether a failed upload was a file with emails in it. */
const hadEmails = (e: unknown): boolean =>
  isApiError(e) && e.code === HAS_EMAILS;

/** The line for CSV or JSON files with nowhere to go: no reviews folder, and Rules never. */
export const UNPLACED_NOTE =
  "Open a folder other than Rules to add CSV or JSON files.";

/**
 * `name` trimmed and cut to `max` characters, as the service accepts it, or undefined when
 * nothing is left. A cut never leaves half of a surrogate pair (an emoji) at the end.
 */
export function cutName(name: string, max: number): string | undefined {
  let s = name.trim().slice(0, max);
  if (/[\uD800-\uDBFF]$/.test(s)) s = s.slice(0, -1);
  s = s.trimEnd();
  return s || undefined;
}

/** The line for files skipped because they are empty: the service refuses a 0-byte upload. */
export function emptyNote(names: readonly string[]): string | null {
  const [one] = names;
  if (one === undefined) return null;
  return names.length === 1
    ? `${one} is empty.`
    : `${plural(names.length, "file")} are empty.`;
}

/** The toast after Undo: "Removed" only when every file is gone. */
export function undoToast(
  removed: number,
  failed: readonly unknown[],
): ToastInput {
  if (failed.length === 0) return { text: "Removed", tone: "ok" };
  if (removed === 0) return { text: userError(failed[0]).text, tone: "error" };
  return {
    text: `Removed ${plural(removed, "file")}. We couldn’t remove ${plural(failed.length, "file")}.`,
    tone: "error",
  };
}

/** Runs `work` on every item, `lanes` at a time. Returns what worked and what failed. */
export async function inLanes<T, R>(
  items: readonly T[],
  lanes: number,
  work: (item: T) => Promise<R>,
): Promise<{ ok: R[]; failed: unknown[] }> {
  let next = 0;
  const ok: R[] = [];
  const failed: unknown[] = [];
  const lane = async (): Promise<void> => {
    while (next < items.length) {
      const item = items[next];
      next += 1;
      if (item === undefined) continue;
      try {
        ok.push(await work(item));
      } catch (e) {
        failed.push(e);
      }
    }
  };
  await Promise.all(
    Array.from({ length: Math.max(1, Math.min(lanes, items.length)) }, lane),
  );
  return { ok, failed };
}

export interface UploadHere {
  id: string;
  name: string;
}

/** "2 in Media, 1 in Rules" (app.js:1492). */
export function filedWhere(folderIds: readonly string[], wall: Wall): string {
  const by = new Map<string, number>();
  for (const id of folderIds) {
    const name = wallNameOf(id, wall) ?? "a folder";
    by.set(name, (by.get(name) ?? 0) + 1);
  }
  return [...by].map(([name, n]) => `${n} in ${name}`).join(", ");
}

let seq = 0;

/** One file to storage and into a folder; returns the new ref's id. */
export async function uploadOne(
  ws: string,
  file: File,
  folderId: string,
): Promise<string> {
  await checkReviews(file);
  const ticket = await startUpload(ws, {
    folderId,
    mimeType: mimeFor(file),
    bytes: file.size,
    fileName: cutName(file.name, 255),
    title: cutName(file.name, 200),
  });
  await putUpload(ticket, file);
  const ref = await completeUpload(ws, ticket.uploadId);
  return ref.id;
}

/**
 * Uploads files into the open folder, or files each by kind when none is open. Shows them as
 * tiles still filing, then a toast with Undo (which deletes what was added).
 */
export async function uploadFiles(
  ws: string,
  files: readonly File[],
  opts: { here: UploadHere | null; wall: Wall; qc: QueryClient },
): Promise<string[]> {
  if (files.length === 0) return [];
  const { here, wall, qc } = opts;
  const skipped = emptyNote(
    files.filter((f) => f.size === 0).map((f) => f.name),
  );
  const placed = files
    .filter((f) => f.size > 0)
    .map((file) => {
      const kind = fileKind(file);
      const to = uploadTarget(
        { kind, name: file.name },
        here?.id ?? null,
        wall,
      );
      return { file, kind, to };
    });
  const real = placed.flatMap((x) =>
    x.to === null ? [] : [{ file: x.file, kind: x.kind, to: x.to }],
  );
  const unplaced = real.length < placed.length ? UNPLACED_NOTE : null;
  if (real.length === 0) {
    const text = [unplaced, skipped].filter((x) => x !== null).join(" ");
    if (text) showToast({ text, tone: "error" });
    return [];
  }
  const jobs = real.map(({ file, kind, to }) => {
    const p: PendingFile = {
      key: `up-${++seq}`,
      folderId: to,
      name: file.name,
      kind,
      img:
        kind === "image" && typeof URL.createObjectURL === "function"
          ? URL.createObjectURL(file)
          : null,
    };
    return { file, p };
  });
  addPending(jobs.map((j) => j.p));
  // The open folder, unless a CSV or JSON left Rules for Customer reviews. On Media, pictures
  // and clips go to its Images and Videos folders and still count as added to Media.
  const into =
    here && real.every((x) => x.to === here.id || !isReviewsFile(x.file.name))
      ? here
      : null;
  const busy = `${into ? "Adding" : "Filing"} ${plural(real.length, "file")}…`;
  say(busy);
  showToast({ text: busy, tone: "busy" });
  const res = await inLanes(jobs, LANES, async (j) => {
    const id = await uploadOne(ws, j.file, j.p.folderId);
    return { id, folderId: j.p.folderId };
  });
  await qc.invalidateQueries({ queryKey: qk.all(ws) });
  dropPending(jobs.map((j) => j.p.key));
  for (const j of jobs) if (j.p.img) URL.revokeObjectURL(j.p.img);
  const ids = res.ok.map((r) => r.id);
  markFresh(ids);
  const n = ids.length;
  const emails = res.failed.find(hadEmails);
  const emailsNote = emails === undefined ? null : userError(emails).text;
  if (n === 0) {
    const why = userError(res.failed[0]).text;
    const text = [
      why,
      emailsNote === why ? null : emailsNote,
      unplaced,
      skipped,
    ]
      .filter((x) => x !== null)
      .join(" ");
    showToast({ text, tone: "error" });
    return ids;
  }
  const done = into
    ? `${plural(n, "file")} added to ${into.name}`
    : `${plural(n, "file")} filed: ${filedWhere(
        res.ok.map((r) => r.folderId),
        wall,
      )}`;
  const notes = [
    res.failed.length > 0
      ? `${plural(res.failed.length, "file")} did not upload.`
      : null,
    emailsNote,
    unplaced,
    skipped,
  ].filter((x) => x !== null);
  const text = notes.length > 0 ? `${done}. ${notes.join(" ")}` : done;
  say(text);
  showToast({
    text,
    tone: notes.length > 0 ? "error" : "ok",
    action: {
      label: "Undo",
      run: () => {
        void (async () => {
          const undone = await inLanes(ids, LANES, (id) => deleteRef(ws, id));
          await qc.invalidateQueries({ queryKey: qk.all(ws) });
          showToast(undoToast(undone.ok.length, undone.failed));
        })();
      },
    },
  });
  return ids;
}
