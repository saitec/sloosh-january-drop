import type { ThumbKind } from "@/components/ui/Thumb";
import type {
  Doc,
  Folder,
  RefItem,
  RefRole,
  RuleItem,
  Workspace,
} from "@/lib/contract";
import { DESIGN_MD_TAG, LINK_TAG } from "@/lib/contract";
import {
  FOLDERS,
  folderIdForSlug,
  wallFolderBySlug,
  type WallSlug,
} from "@/lib/folders";
import {
  appliesName,
  fileTarget,
  groupOf,
  isReviewsFile,
  longevityOf,
  sizeOf,
  type FileKind,
  type Listable,
} from "@/lib/helpers";

// The folder page's model: refs, docs and child folders as one kind of item, plus the pure rules
// the wall, the folder page, the drawer and the dialogs share (app.js:146, 490, 892-903, 1471).

export type Wall = Workspace["wall"];

/** Tagged "no-ai": kept for people, never given to Claude or ChatGPT (the prototype's licensed). */
export const NO_AI_TAG = "no-ai";
/** A doc tagged "link" whose body is an address is a saved link (dto.ts LINK_TAG). */
export { LINK_TAG };

export type ItemKind = "ref" | "doc" | "folder";

export interface FileItem extends Listable {
  type: ItemKind;
  id: string;
  folderId: string | null;
  kind: ThumbKind;
  tags: readonly string[];
  noAi: boolean;
  role: RefRole | null;
  /** Bytes, for refs. */
  size: number | null;
  mime: string | null;
  /** A ref's revision, sent back on every change. */
  revision: number | null;
  /** A doc's version. */
  version: number | null;
  /** A doc's text. */
  text: string | null;
  docKind: "rule" | "note" | null;
  /** A link's address, without the scheme. */
  url: string | null;
  previewUrl: string | null;
  createdBy: string | null;
  /** A rule's folder path, from GET /rules. */
  folderPath: readonly string[] | null;
  /** A child folder: how many files it holds. */
  files: number;
  /**
   * A protected doc, such as DESIGN.md: only the owner and admins save a version of it, move it or
   * delete it. memory-service answers a member 403 owner_only. Always false for a ref or folder.
   */
  protected: boolean;
}

/** Whether a member is kept from saving, moving and deleting `x`: a protected doc, for a non-owner. */
export const lockedFor = (
  x: Pick<FileItem, "protected">,
  owner: boolean,
): boolean => x.protected && !owner;

/** What each kind is called, under a tile's name (app.js:146). */
export const KIND: Readonly<Record<ThumbKind, string>> = {
  image: "Image",
  video: "Video",
  audio: "Voice-over",
  link: "Link",
  doc: "Document",
  pdf: "PDF",
  board: "Moodboard",
};

const thumbOf = (m: RefItem["mediaType"]): ThumbKind => {
  switch (m) {
    case "image":
      return "image";
    case "video":
      return "video";
    case "voice":
    case "audio":
      return "audio";
    case "pdf":
      return "pdf";
    default:
      return "doc";
  }
};

/** "https://www.harborhome.com/a/" -> "www.harborhome.com/a". */
export const cleanUrl = (s: string): string =>
  s
    .trim()
    .replace(/^https?:\/\//i, "")
    .replace(/\/$/, "");

/** The prototype's check for a link or a website (app.js:1970, 1977): "a.b" and no spaces. */
export const isUrlLike = (s: string): boolean =>
  /^[^\s.]+\.[^\s]+$/.test(cleanUrl(s));

/** The first line of a doc, without its "#" marks. */
export const firstLine = (text: string): string =>
  (text.split("\n").find((l) => l.trim()) ?? "").replace(/^#+\s*/, "").trim();

const time = (iso: string): number => {
  const t = Date.parse(iso);
  return Number.isFinite(t) ? t : 0;
};

/** A ref as an item; `slug` is the folder page it is listed on. */
export function itemOfRef(r: RefItem, slug: string): FileItem {
  const kind = thumbOf(r.mediaType);
  const name = r.title?.trim() || "Untitled";
  return {
    type: "ref",
    id: r.id,
    folderId: r.folderId,
    name,
    kind,
    group: groupOf({ mediaType: r.mediaType }, slug),
    added: time(r.createdAt),
    pin: false,
    tags: r.tags,
    noAi: r.noAi,
    role: r.role,
    size: r.size,
    mime: r.mime,
    revision: r.revision,
    version: null,
    text: null,
    docKind: null,
    url: null,
    previewUrl: r.previewUrl,
    createdBy: r.createdBy,
    folderPath: null,
    files: 0,
    protected: false,
  };
}

/** A doc as an item: a rule or a note, or a saved link. */
export function itemOfDoc(d: Doc | RuleItem, slug: string): FileItem {
  const isLink = d.tags.includes(LINK_TAG) && isUrlLike(d.body);
  const url = isLink ? cleanUrl(d.body) : null;
  const name =
    d.title?.trim() ||
    (url ? url.split("/")[0] : firstLine(d.body)) ||
    "Untitled";
  return {
    type: "doc",
    id: d.id,
    folderId: d.folderId,
    name,
    kind: isLink ? "link" : "doc",
    group: groupOf({ kind: d.kind }, slug),
    added: time(d.updatedAt),
    pin: d.readFirst,
    tags: d.tags,
    noAi: d.noAi,
    role: null,
    size: null,
    mime: null,
    revision: null,
    version: d.version,
    text: isLink ? null : d.body,
    docKind: d.kind,
    url,
    previewUrl: null,
    createdBy: null,
    folderPath: "folderPath" in d ? d.folderPath : null,
    files: 0,
    // An older memory-service sends no `protected`: DESIGN.md then counts as protected.
    protected: d.protected ?? d.tags.includes(DESIGN_MD_TAG),
  };
}

/** A child folder as a tile: a moodboard, a competitor, or any folder inside this one. */
export function itemOfFolder(f: Folder, slug: string): FileItem {
  return {
    type: "folder",
    id: f.id,
    folderId: f.parentId,
    name: f.name,
    kind: "board",
    group: slug === "inspiration" ? "board" : "ref",
    added: 0,
    pin: false,
    tags: [],
    noAi: false,
    role: null,
    size: null,
    mime: null,
    revision: null,
    version: null,
    text: null,
    docKind: null,
    url: null,
    previewUrl: null,
    createdBy: null,
    folderPath: null,
    files: f.counts.refs + f.counts.docs,
    protected: false,
  };
}

/** Rules from GET /rules and the docs of the Rules folder, once each; "Read this first" on top. */
export function mergeRules(
  rules: readonly RuleItem[],
  docs: readonly Doc[],
): (Doc | RuleItem)[] {
  const seen = new Set<string>();
  const out: (Doc | RuleItem)[] = [];
  for (const d of [...rules, ...docs]) {
    if (seen.has(d.id)) continue;
    seen.add(d.id);
    out.push(d);
  }
  return out.sort((a, b) => Number(b.readFirst) - Number(a.readFirst));
}

/**
 * The folder a rule applies to: null for the whole brand (it sits in the Rules folder, or has no
 * folder), else the last name on its path.
 */
export function appliesOf(
  x: Pick<FileItem, "folderId" | "folderPath">,
  rulesFolderId: string,
): string | null {
  if (!x.folderId || x.folderId === rulesFolderId) return null;
  const last = x.folderPath?.[x.folderPath.length - 1];
  return last || null;
}

/**
 * The line under a tile's name (app.js:490): the link, a doc's version, else kind and size. A
 * research ad's run time sits between them, where the prototype shows ROAS.
 */
export function metaOf(x: FileItem, applies: string | null = null): string {
  if (x.type === "folder") return x.files === 1 ? "1 file" : `${x.files} files`;
  if (x.kind === "link") return x.url ?? "";
  if (x.version) return `v${x.version} · ${appliesName(applies)}`;
  const ran = x.type === "ref" ? longevityOf(x.tags) : null;
  return [KIND[x.kind], ran, x.size != null ? sizeOf(x.size) : null]
    .filter(Boolean)
    .join(" · ");
}

/**
 * A tile's line: a rule names the folder it applies to, as the Rules table does (app.js:490).
 * A folder listing carries no folderPath, so a rule in the page's own folder takes the stored name
 * of that folder (`here`); with no stored name yet, the line is the version alone.
 */
export function tileMeta(
  x: FileItem,
  wall: Wall | null,
  here: { id: string; name: string } | null = null,
): string {
  if (x.docKind !== "rule" || !wall) return metaOf(x);
  const folderPath =
    x.folderPath ?? (here && x.folderId === here.id ? [here.name] : null);
  const applies = appliesOf({ folderId: x.folderId, folderPath }, wall.rules);
  // A rule outside Rules applies to its folder, never the whole brand, even before its name is known.
  const outsideRules = Boolean(x.folderId) && x.folderId !== wall.rules;
  if (outsideRules && applies === null && x.version) return `v${x.version}`;
  return metaOf(x, applies);
}

/** A rule's title in the table: the first line of its text, else its name (app.js:1118). */
export const ruleTitle = (x: Pick<FileItem, "text" | "name">): string =>
  (x.text ? firstLine(x.text) : "") || x.name;

/** The tabs of a folder with groups (app.js:892-897), minus the CUT ones. */
export const GROUPS: Partial<
  Record<WallSlug, readonly (readonly [string, string])[]>
> = {
  images: [
    ["image", "Images"],
    ["video", "Videos"],
    ["voice", "Voice"],
  ],
  playbook: [
    ["rule", "Rules"],
    ["note", "Notes"],
  ],
  inspiration: [
    ["board", "Moodboards"],
    ["ref", "References"],
  ],
};

export const groupsOf = (
  slug: string,
): readonly (readonly [string, string])[] | null =>
  (GROUPS as Record<string, readonly (readonly [string, string])[]>)[slug] ??
  null;

/**
 * Where an upload goes: the open folder, else by kind (svg to Brand kit, pictures, clips and
 * voice-overs to Media, CSV and JSON to Customer reviews, the rest to Rules). In Media, pictures go
 * to its Images folder and clips to Videos; voice-overs stay in Media itself, which lists them
 * under Voice. A CSV or JSON never goes to Rules: from there it goes to Customer reviews too. Null
 * when it has nowhere to go (a wall without a reviews folder).
 */
export function uploadTarget(
  file: { kind: FileKind; name: string },
  hereFolderId: string | null,
  wall: Wall,
): string | null {
  if (isReviewsFile(file.name)) {
    if (hereFolderId !== null && hereFolderId !== wall.rules)
      return hereFolderId;
    return wall.reviews ?? null;
  }
  const to =
    hereFolderId ??
    folderIdForSlug(fileTarget(file.kind, file.name, null), wall);
  if (to !== wall.media) return to;
  if (file.kind === "image") return wall.mediaImages;
  if (file.kind === "video") return wall.mediaVideos;
  return wall.media;
}

/** The name of a folder for a toast: a wall folder by its wall name. */
export function wallNameOf(folderId: string, wall: Wall): string | null {
  if (folderId === wall.mediaImages || folderId === wall.mediaVideos)
    return "Media";
  return FOLDERS.find((f) => wall[f.slot] === folderId)?.name ?? null;
}

/** The drop overlay's two lines (app.js:794, u5 §6.6 copy change). */
export function dropText(here: { slug: string; name: string } | null): {
  title: string;
  sub: string;
} {
  if (!here)
    return {
      title: "Let go",
      sub: "We sort it.",
    };
  if (here.slug === "inspiration")
    return {
      title: "Drop to start a moodboard",
      sub: "",
    };
  return {
    title: `Drop to add to ${here.name}`,
    sub: "",
  };
}

/** The rename dialog's check (app.js:1868-1874). Null when the name can be saved. */
export function renameError(
  name: string,
  others: readonly { id: string; name: string }[],
  selfId: string,
): string | null {
  const n = name.trim();
  if (!n) return "Give the file a name.";
  const low = n.toLowerCase();
  if (others.some((o) => o.id !== selfId && o.name.toLowerCase() === low))
    return "Another file here has that name.";
  return null;
}

/** The empty folder's line (app.js:1252). */
export function emptyText(slug: string): string {
  if (slug === "inspiration") return "Pictures and links for Claude to follow.";
  if (slug === "competitors") return "Add a rival. We read what they post.";
  if (slug === "reviews")
    return "Drop a CSV or JSON. Remove names and emails first.";
  return "Drop files anywhere on this page.";
}

/** A folder's blurb under its name: the wall's, else nothing. */
export const blurbOf = (slug: string): string =>
  wallFolderBySlug(slug)?.blurb ?? "";

export type MenuFlip = "l" | "in-l" | "in-r" | null;

/**
 * Which way a tile's menu opens (app.js:1724-1725): on a phone, inward from the side the tile is
 * on; otherwise to the left when there is no room on the right. `up` when there is no room below.
 */
export function menuFlip(
  rect: { left: number; right: number; top: number; bottom: number },
  view: { width: number; height: number; jump: number },
): { flip: MenuFlip; up: boolean } {
  let flip: MenuFlip = null;
  if (view.width <= 640) flip = rect.left < view.width / 2 ? "in-l" : "in-r";
  else if (rect.right + 228 > view.width) flip = "l";
  const up = rect.bottom + 330 > view.height - view.jump && rect.top > 340;
  return { flip, up };
}

/** The app URL of a file: /f/{folder}/{file} on this host (u5 §10). */
export const fileUrl = (origin: string, slug: string, id: string): string =>
  `${origin}/f/${encodeURIComponent(slug)}/${encodeURIComponent(id)}`;
