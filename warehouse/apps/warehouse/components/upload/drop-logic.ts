// What a drop of files does (app.js:2161-2166, u5 6.6), as a pure rule the overlay follows.

/** The dragged thing holds files (not text or a link dragged from the page). */
export const hasFiles = (
  types: Iterable<string> | null | undefined,
): boolean => (types ? [...types].includes("Files") : false);

export type DropAction =
  /** Moodboards: start a moodboard with them. */
  | "board"
  /** Competitors, for an owner: the add-a-competitor dialog. */
  | "comp"
  /** Rules: the new-rule dialog. */
  | "rule"
  /** The moodboard dialog is open: the files go into it. */
  | "boardFiles"
  /** File them: into the open folder, or by kind on the wall and other pages. */
  | "upload"
  /** Another dialog is open, the brand has not loaded, or a member is on Competitors: do nothing. */
  | "ignore";

export interface DropContext {
  /** The open dialog's name, or null. */
  modal: string | null;
  /** The open folder's URL segment, or null when no folder is open. */
  folderSlug: string | null;
  /** The brand's wall has loaded. */
  ready: boolean;
  /** Only an owner may add a competitor (the service answers 403 to anyone else). */
  isOwner: boolean;
}

export function dropAction(ctx: DropContext): DropAction {
  if (!ctx.ready) return "ignore";
  if (ctx.modal === "board") return "boardFiles";
  if (ctx.modal) return "ignore";
  if (ctx.folderSlug === "inspiration") return "board";
  if (ctx.folderSlug === "competitors") return ctx.isOwner ? "comp" : "ignore";
  if (ctx.folderSlug === "playbook") return "rule";
  return "upload";
}

/** The overlay shows only while a drop would do something on the page itself. */
export const showsOverlay = (ctx: DropContext): boolean =>
  ctx.modal === null && dropAction(ctx) !== "ignore";
