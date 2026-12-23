import { coloursOf } from "@/lib/design-md";
import { inkOn } from "@/lib/brand-theme";
import type { PendingFile } from "@/components/upload/store";
import {
  DESIGN_MD_TAG,
  type CompetitorRun,
  type KitView,
  type SiteImport,
} from "@/lib/contract";
import { wallFolderIds, type WallSlug } from "@/lib/folders";
import { importOpen } from "@/lib/imports";
import type { FileItem, Wall } from "./files";

// Pure rules of the folder page (app.js:1114-1135, 1170-1263): its main button, which actions a
// tile's menu offers, where a tile goes, and what the Brand kit shows.

/** What the folder's main button does. */
export type AddAct = "board" | "comp" | "rule" | "pick";

export interface AddButton {
  label: string;
  icon: string;
  act: AddAct;
}

/**
 * The folder's main button (app.js:1230-1234). Competitors is owner-only (POST /competitors
 * answers 403 owner_only), so members get none there.
 */
export function addButtonOf(
  wallSlug: WallSlug | null,
  isOwner: boolean,
): AddButton | null {
  if (wallSlug === "inspiration")
    return { label: "New moodboard", icon: "plus", act: "board" };
  if (wallSlug === "competitors")
    return isOwner
      ? { label: "Add a competitor", icon: "plus", act: "comp" }
      : null;
  if (wallSlug === "playbook")
    return { label: "Add a rule", icon: "plus", act: "rule" };
  return { label: "Add files", icon: "upload", act: "pick" };
}

/** Whether a folder can be made in here: Moodboards, Competitors and Rules have their own ways. */
export const canHoldFolders = (wallSlug: WallSlug | null): boolean =>
  wallSlug === null || wallSlug === "ads" || wallSlug === "images";

/** The "AI reads this" chip is hidden on Rules and Brand kit (app.js:928). */
export const showsUseChip = (wallSlug: WallSlug | null): boolean =>
  wallSlug !== "playbook" && wallSlug !== "brand-kit";

/** A wall folder: memory-service answers 409 wall_folder to a rename, move or delete. */
export function isWallFolder(id: string, wall: Wall | null): boolean {
  if (!wall) return false;
  return wallFolderIds(wall).includes(id);
}

/** Whether a tile's menu offers Rename, Move and Delete. */
export const canChange = (x: FileItem, wall: Wall | null): boolean =>
  !(x.type === "folder" && isWallFolder(x.id, wall));

/** Where a tile goes: a folder to its page, a file to the drawer over this folder. */
export function hrefOf(
  segment: string,
  x: Pick<FileItem, "type" | "id">,
): string {
  if (x.type === "folder") return `/f/${encodeURIComponent(x.id)}`;
  return `/f/${encodeURIComponent(segment)}/${encodeURIComponent(x.id)}?type=${x.type}`;
}

/** The file open in the drawer, from the path /f/{folder}/{file}. */
export function openIdOf(pathname: string | null): string | null {
  const parts = (pathname ?? "").split("/").filter(Boolean);
  if (parts[0] !== "f" || parts.length < 3) return null;
  const raw = parts[2] ?? "";
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

/** Media's files live in two child folders; the page shows them as its own. */
export function folderIdsOf(folderId: string, wall: Wall | null): Set<string> {
  const ids = new Set([folderId]);
  if (wall && folderId === wall.media) {
    ids.add(wall.mediaImages);
    ids.add(wall.mediaVideos);
  }
  return ids;
}

/** Files still uploading into this folder. */
export const pendingIn = (
  pending: readonly PendingFile[],
  ids: ReadonlySet<string>,
): PendingFile[] => pending.filter((p) => ids.has(p.folderId));

/** Files still importing into this folder (a pasted PDF or image link, an AI app's import). */
export const importsIn = (
  imports: readonly SiteImport[],
  ids: ReadonlySet<string>,
): SiteImport[] =>
  imports.filter(
    (i) => importOpen(i) && i.folderId !== null && ids.has(i.folderId),
  );

/** Competitors still being read that have no folder on the page yet. */
export function runsWaiting(
  runs: readonly CompetitorRun[],
  shown: readonly Pick<FileItem, "id" | "name">[],
): CompetitorRun[] {
  const ids = new Set(shown.map((x) => x.id));
  const names = new Set(shown.map((x) => x.name.toLowerCase()));
  return runs.filter(
    (r) =>
      (r.state === "queued" || r.state === "running") &&
      !(r.folderId && ids.has(r.folderId)) &&
      !names.has(r.name.toLowerCase()),
  );
}

/** One picture of the brand's website. `refId` opens its file; an old screenshot has none. */
export interface WebShot {
  key: string;
  refId: string | null;
  src: string | null;
  /** The page it shows; an old screenshot has no label. */
  label: string | null;
  phone: boolean;
}

/** The website's pictures: its pages in order, then one on a phone. */
export function webShots(
  kit: Pick<KitView, "siteImages" | "sitePages">,
): WebShot[] {
  const pages = [...(kit.sitePages ?? [])].sort((a, b) => a.page - b.page);
  if (pages.length === 0)
    return kit.siteImages.map((src, i) => ({
      key: `${src}-${i}`,
      refId: null,
      src,
      label: null,
      phone: false,
    }));
  const desk = pages.filter((p) => p.device === "desktop");
  const phones = pages.filter((p) => p.device === "phone");
  const phone = phones.find((p) => p.page === desk[0]?.page) ?? phones[0];
  return [...desk, ...(phone ? [phone] : [])].map((p) => ({
    key: p.refId,
    refId: p.refId,
    src: p.previewUrl,
    label: p.label,
    phone: p.device === "phone",
  }));
}

/** The "guide" cover: the brand's name on its first colour, in black or white. */
export interface GuideCover {
  word: string;
  ground: string;
  ink: string;
}

/** The guide cover of the brand's DESIGN.md; null for any other file, or a kit without a colour. */
export function guideOf(
  x: Pick<FileItem, "type" | "tags">,
  kit: Pick<KitView, "name" | "palette"> | null,
): GuideCover | null {
  if (x.type !== "doc" || !x.tags.includes(DESIGN_MD_TAG) || !kit) return null;
  const ground = coloursOf(kit)[0]?.hex;
  const word = (kit.name ?? "").trim().split(/\s+/)[0]?.toLowerCase() ?? "";
  return word && ground ? { word, ground, ink: inkOn(ground) } : null;
}

/** Whether the read has anything to show: it is ready or on its way. */
export const showsKit = (kit: Pick<KitView, "status"> | null): boolean =>
  !!kit && kit.status !== "none";

export interface KitFigure {
  url: string;
  name: string;
}

/** Characters, poses or backgrounds, named by the read or numbered. */
export const kitFigures = (
  list: readonly { url: string; name?: string | null }[],
  one: string,
): KitFigure[] =>
  list.map((x, i) => ({
    url: x.url,
    name: x.name?.trim() || `${one} ${i + 1}`,
  }));

/** A typeface's second line: its weight and size, as the kit read them. */
export const fontUse = (f: KitView["fonts"][number]): string =>
  [f.weight, f.size].filter((s): s is string => !!s && !!s.trim()).join(" · ");

/** The first group tab with something in it, else the first. */
export function firstGroup(
  groups: readonly (readonly [string, string])[],
  items: readonly Pick<FileItem, "group">[],
): string {
  const hit = groups.find(([g]) => items.some((x) => x.group === g));
  return (hit ?? groups[0])?.[0] ?? "all";
}

/** How many items each group tab holds. */
export function groupCounts(
  items: readonly Pick<FileItem, "group">[],
): Record<string, number> {
  const out: Record<string, number> = {};
  for (const x of items) out[x.group] = (out[x.group] ?? 0) + 1;
  return out;
}
