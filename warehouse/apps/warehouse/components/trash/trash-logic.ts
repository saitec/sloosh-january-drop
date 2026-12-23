import type { ItemType, TrashItem } from "@/lib/contract";
import { isApiError } from "@/lib/api";
import { userError } from "@/lib/errors";
import { ago } from "@/lib/helpers";

/** The Trash page's sub line. There is no purge job, so it promises no day count. */
export const TRASH_EMPTY = "The Trash is empty.";
export const TRASH_FAILED = "We couldn’t open the Trash.";
/** The toast when a file's folder is still in the Trash (409 folder_in_trash). */
export const FOLDER_FIRST =
  "Its folder is in the Trash. Restore the folder first.";

/** Where the Trash keeps a restored item when its folder is unknown: the top of the Warehouse. */
const ROOT = "the Warehouse";

/** The tabs, in order: files (references), documents, then folders. */
export const TRASH_TABS: readonly {
  id: ItemType;
  name: string;
  kind: string;
  none: string;
}[] = [
  { id: "ref", name: "Files", kind: "File", none: "No files in the Trash." },
  {
    id: "doc",
    name: "Documents",
    kind: "Document",
    none: "No documents in the Trash.",
  },
  {
    id: "folder",
    name: "Folders",
    kind: "Folder",
    none: "No folders in the Trash.",
  },
];

export const tabOf = (type: ItemType) =>
  TRASH_TABS.find((t) => t.id === type) ?? TRASH_TABS[0];

export const titleOf = (t: TrashItem): string => t.title?.trim() || "Untitled";

/** Where Restore puts it back. */
export const goesTo = (t: TrashItem): string => t.folderName?.trim() || ROOT;

/**
 * The muted line under a name, as the prototype's
 * "{Kind} · deleted {when} by {by} · goes back to {folder}". The service names who deleted it only
 * by user id, and the UI never shows ids, so "by" says "you" for the signed-in user and is left out
 * for anyone else. A folder that is itself in the Trash says so.
 */
export function trashMeta(
  t: TrashItem,
  me: string | null | undefined,
  now?: number,
): string {
  const kind = tabOf(t.type)?.kind ?? "File";
  const mine = !!me && t.deletedBy === me;
  const folder =
    t.folderId !== null && !t.folderLive
      ? `${goesTo(t)}, which is in the Trash`
      : goesTo(t);
  return `${kind} · deleted ${ago(t.deletedAt, now)}${mine ? " by you" : ""} · goes back to ${folder}`;
}

/** "Restored to Brand kit", or "Restored to the Warehouse" for a top-level folder. */
export const restoredText = (t: TrashItem): string =>
  `Restored to ${goesTo(t)}`;

export type RestoreFailure =
  | { kind: "folder_first"; text: string }
  | { kind: "other"; text: string };

/** What a failed restore tells the user. Never a raw error code (lib/errors.ts). */
export function restoreFailure(e: unknown): RestoreFailure {
  if (isApiError(e) && e.code === "folder_in_trash")
    return { kind: "folder_first", text: FOLDER_FIRST };
  return { kind: "other", text: userError(e).text };
}
