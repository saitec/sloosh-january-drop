import type {
  AddCompetitorInput,
  CreateDocInput,
  Folder,
  PasteLink,
  PasteLinkInput,
  SaveDocVersionInput,
  StartReadInput,
} from "@/lib/contract";
import {
  FOLDERS,
  folderIcon,
  wallFolderIds,
} from "@/lib/folders";
import { isReviewsFile, plural, ruleSlug } from "@/lib/helpers";
import {
  cleanUrl,
  isUrlLike,
  type FileItem,
  type Wall,
} from "@/components/folder/files";
import { instagramOf, websiteOf } from "@/components/setup/setup-logic";

// The dialogs' pure parts: their checks, the move dialog's folders and the bodies they send.

/** The exact copy of the dialogs' errors (app.js, u5 6.2, 5.12, 5.13). */
export const TEXT = {
  linkEmpty: "Paste a link first.",
  linkBad: "That doesn’t look like a link.",
  ruleName: "Give the rule a name.",
  ruleText: "Write the rule.",
  noteText: "Write the note.",
  compName: "Add their name.",
  compSite: "Add their website.",
  compSiteBad: "That doesn’t look like a website.",
  compInstagram: "Enter an Instagram handle, like @rivalbrand.",
  boardName: "Give it a name.",
  boardItems: "Add at least two pictures or links.",
  wallFolder: "The brand’s own folders keep their name and place.",
} as const;

/** Every fixed folder of the brand: the wall's folders and Media's Images and Videos. */
export function wallIds(wall: Wall): ReadonlySet<string> {
  return new Set(wallFolderIds(wall));
}

/** A wall folder cannot be renamed, moved or deleted (409 wall_folder). */
export const isWallItem = (x: FileItem, wall: Wall | null): boolean =>
  x.type === "folder" && wall !== null && wallIds(wall).has(x.id);

// ---- link ----

/** Null when the link can be saved. */
export function linkError(v: string): string | null {
  if (!v.trim()) return TEXT.linkEmpty;
  if (!isUrlLike(v)) return TEXT.linkBad;
  return null;
}

/** "harborhome.com/a" -> "https://harborhome.com/a"; an http link keeps its scheme. */
export function fullUrl(v: string): string {
  const t = v.trim();
  return /^https?:\/\//i.test(t) ? t : `https://${cleanUrl(t)}`;
}

/**
 * What Paste a link sends: the full address and the folder. The server decides whether it is a
 * file to fetch or a link to keep, and names the kept link itself.
 */
export const linkInput = (v: string, folderId: string): PasteLinkInput => ({
  url: fullUrl(v),
  folderId,
});

// ---- rule ----

export interface RuleForm {
  name: string;
  text: string;
  /** "all" (the whole brand: the Rules folder) or a folder id. */
  applies: string;
}

export interface RuleErrors {
  name?: string;
  text?: string;
}

export function ruleErrors(f: RuleForm): RuleErrors {
  const e: RuleErrors = {};
  if (!f.name.trim()) e.name = TEXT.ruleName;
  if (!f.text.trim()) e.text = TEXT.ruleText;
  return e;
}

/** The service's longest doc title. */
const DOC_TITLE_MAX = 200;

/** A rule doc: its file name is the slug + ".md"; its first line is the name, for the table. */
export function ruleDoc(f: RuleForm, wall: Wall): CreateDocInput {
  const name = f.name.trim();
  const slug = ruleSlug(name);
  return {
    kind: "rule",
    // A long name keeps its whole text in the body; only the file name is cut (slugs are ASCII).
    title:
      slug.length <= DOC_TITLE_MAX
        ? slug
        : `${slug.slice(0, DOC_TITLE_MAX - 3).replace(/-+$/, "")}.md`,
    body: `# ${name}\n\n${f.text.trim()}\n`,
    folderId: f.applies === "all" ? wall.rules : f.applies,
  };
}

/** "Applies to": the whole brand, then the brand's folders except Rules (app.js:1440). */
export function ruleTargets(
  top: readonly Folder[],
  wall: Wall,
): (readonly [string, string])[] {
  return [
    ["all", "The whole brand"] as const,
    ...brandFolders(top, wall)
      .filter((f) => f.id !== wall.rules)
      .map((f) => [f.id, f.name] as const),
  ];
}

// ---- rule edit ----

/** A rule or note's body as Edit sees it: the "# name" line its author wrote, and the text. */
export interface RuleBody {
  /** The first line when it is a "# name" heading, as written; null when there is none. */
  heading: string | null;
  /** What the dialog edits: the text under the heading, or the whole body. */
  text: string;
}

const NAME_HEADING = /^(# [^\r\n]*)(?:\r?\n|$)/;

/**
 * Splits off the "# name" line that Add a rule writes (ruleDoc). A body with none, such as a rule
 * an AI app saved or DESIGN.md with its front matter, comes back whole, as its text.
 */
export function parseRuleBody(body: string): RuleBody {
  const m = NAME_HEADING.exec(body);
  if (!m?.[1]) return { heading: null, text: body };
  const text = body
    .slice(m[0].length)
    .replace(/^(?:[ \t]*\r?\n)+/, "")
    .trimEnd();
  return { heading: m[1], text };
}

/** The body Edit saves: the author's heading back on top, never a new one, then the text. */
export const ruleBodyOf = (parsed: RuleBody, text: string): string =>
  parsed.heading === null ? text : `${parsed.heading}\n\n${text.trim()}\n`;

/** Null when the text can be saved. */
export const ruleEditError = (
  text: string,
  kind: "rule" | "note",
): string | null =>
  text.trim() ? null : kind === "note" ? TEXT.noteText : TEXT.ruleText;

/** The doc Edit opened: its version and body. */
export interface RuleEditBase {
  version: number;
  body: string;
}

/**
 * POST /docs/:id/versions for an edit, sent with the version Edit opened, so a save over someone
 * else's answers conflict. Null when the text is as it was: there is nothing to save.
 */
export function ruleEditInput(
  base: RuleEditBase,
  text: string,
): SaveDocVersionInput | null {
  const parsed = parseRuleBody(base.body);
  const same =
    parsed.heading === null
      ? text === parsed.text
      : text.trim() === parsed.text.trim();
  return same
    ? null
    : { expectedVersion: base.version, body: ruleBodyOf(parsed, text) };
}

// ---- competitor ----

export interface CompForm {
  name: string;
  website: string;
  instagram: string;
}

export interface CompErrors {
  name?: string;
  website?: string;
  instagram?: string;
}

/** The checks and the body of POST /competitors (name and website both required). */
export function checkComp(f: CompForm): {
  errors: CompErrors;
  input: AddCompetitorInput | null;
} {
  const errors: CompErrors = {};
  const name = f.name.trim();
  if (!name) errors.name = TEXT.compName;
  const website = websiteOf(f.website);
  if (!f.website.trim()) errors.website = TEXT.compSite;
  else if (!website) errors.website = TEXT.compSiteBad;
  const input: AddCompetitorInput = { name, website: website ?? "" };
  if (f.instagram.trim()) {
    const ig = instagramOf(f.instagram);
    if (ig) input.instagram = ig;
    else errors.instagram = TEXT.compInstagram;
  }
  return Object.keys(errors).length > 0
    ? { errors, input: null }
    : { errors, input };
}

// ---- kit refresh ----

export interface RefreshForm {
  website: string;
  instagram: string;
}

export function checkRefresh(f: RefreshForm): {
  errors: { website?: string; instagram?: string };
  input: StartReadInput | null;
} {
  const errors: { website?: string; instagram?: string } = {};
  const website = websiteOf(f.website);
  if (!f.website.trim()) errors.website = "Add the brand’s website.";
  else if (!website) errors.website = "Enter a website, like yourbrand.com.";
  const input: StartReadInput = { website: website ?? "", refresh: true };
  if (f.instagram.trim()) {
    const ig = instagramOf(f.instagram);
    if (ig) input.instagram = ig;
    else errors.instagram = "Enter an Instagram handle, like @yourbrand.";
  }
  return Object.keys(errors).length > 0
    ? { errors, input: null }
    : { errors, input };
}

// ---- board ----

export type BoardItem =
  | { k: string; type: "file"; file: File; src: string | null }
  | { k: string; type: "link"; url: string };

export function boardErrors(
  name: string,
  items: readonly BoardItem[],
): { name?: string; items?: string } {
  const e: { name?: string; items?: string } = {};
  if (!name.trim()) e.name = TEXT.boardName;
  if (items.length < 2) e.items = TEXT.boardItems;
  return e;
}

/** The short doc a moodboard carries (u5 5.12): what to take from it. */
export const boardNote = (name: string, n: number): string =>
  `# ${name.trim()}\n\nA moodboard of ${n} pictures and links. Follow its mood, pose type and palette.\n`;

/** The pasted links that stay out of a new board: their file was saved before (already_saved). */
export const savedBefore = (pasted: readonly PasteLink[]): number =>
  pasted.filter((r) => r.result === "already_saved").length;

/** A new moodboard's toast, and how many of its links stay out because they were saved before. */
export function boardToast(name: string, left: number): string {
  const head = `${name.trim()} added to Moodboards`;
  if (left === 0) return head;
  const one = left === 1;
  return `${head}. ${plural(left, "link")} ${one ? "was" : "were"} already saved, so we left ${one ? "it" : "them"} out.`;
}

// ---- move ----

/** The brand's top folders: the wall's in wall order, then any others by name. */
export function brandFolders(top: readonly Folder[], wall: Wall): Folder[] {
  const bySlot = new Map(top.map((f) => [f.id, f]));
  const out: Folder[] = [];
  for (const w of FOLDERS) {
    const id = wall[w.slot];
    const f = id ? bySlot.get(id) : undefined;
    if (f) out.push(f);
  }
  const fixed = wallIds(wall);
  const extra = top
    .filter((f) => !fixed.has(f.id))
    .sort((a, b) => a.name.localeCompare(b.name));
  return [...out, ...extra];
}

export interface Pick {
  id: string;
  name: string;
  /** An icon key. */
  icon: string;
  /** Files in it, counting Media's Images and Videos. */
  files: number;
  here: boolean;
  disabled: boolean;
}

/** Whether `id` is `of` or sits anywhere under it. */
function under(
  id: string,
  of: string,
  byId: ReadonlyMap<string, Folder>,
): boolean {
  let at: string | null = id;
  for (let i = 0; at && i < 64; i++) {
    if (at === of) return true;
    at = byId.get(at)?.parentId ?? null;
  }
  return false;
}

const filesOf = (f: Folder, byId: ReadonlyMap<string, Folder>): number => {
  let n = f.counts.refs + f.counts.docs;
  for (const c of byId.values())
    if (c.parentId === f.id) n += c.counts.refs + c.counts.docs;
  return n;
};

/** A CSV or JSON file: the only file Customer reviews takes in a move (app.js:1419). */
const isReviewsRef = (x: FileItem): boolean =>
  x.type === "ref" &&
  (x.mime === "text/csv" ||
    x.mime === "application/json" ||
    isReviewsFile(x.name));

/**
 * The move dialog's folders (app.js:1419, u5 6.2 CHANGE): the brand's top folders, with the
 * moodboards under Moodboards for a file. A pick is off when the file is there now, when it is
 * the folder itself or one inside it, when it is Competitors and the file is not a link, or when
 * it is Customer reviews and the file is not a CSV or JSON.
 */
export function movePicks(
  x: FileItem,
  top: readonly Folder[],
  byId: ReadonlyMap<string, Folder>,
  wall: Wall,
): Pick[] {
  const out: Pick[] = [];
  const add = (f: Folder): void => {
    const slug = FOLDERS.find((w) => wall[w.slot] === f.id)?.id ?? f.id;
    const isMedia = f.id === wall.media;
    const here =
      x.folderId === f.id ||
      (isMedia &&
        (x.folderId === wall.mediaImages || x.folderId === wall.mediaVideos));
    const disabled =
      here ||
      (x.type === "folder" && under(f.id, x.id, byId)) ||
      (f.id === wall.competitors && x.kind !== "link" && x.type !== "folder") ||
      (f.id === wall.reviews && x.type !== "folder" && !isReviewsRef(x));
    out.push({
      id: f.id,
      name: f.name,
      icon: folderIcon(slug),
      files: filesOf(f, byId),
      here,
      disabled,
    });
  };
  for (const f of brandFolders(top, wall)) {
    add(f);
    if (f.id === wall.moodboards && x.type !== "folder") {
      const boards = [...byId.values()]
        .filter((b) => b.parentId === wall.moodboards)
        .sort((a, b) => a.name.localeCompare(b.name));
      for (const b of boards) add(b);
    }
  }
  return out;
}

/** Where a file lands when Media is picked: pictures in Images, clips in Videos. */
export function moveTarget(x: FileItem, toId: string, wall: Wall): string {
  if (toId !== wall.media || x.type !== "ref") return toId;
  if (x.kind === "image") return wall.mediaImages;
  if (x.kind === "video") return wall.mediaVideos;
  return toId;
}

/** The part of a name before its extension, for rename's selection (app.js:311). */
export function stemEnd(name: string): number {
  const dot = name.lastIndexOf(".");
  return dot > 0 ? dot : name.length;
}
