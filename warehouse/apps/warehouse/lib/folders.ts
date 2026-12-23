import type { Workspace } from "./contract";

// The brand's folders: their order, names, icons and URL segments. One list; every screen reads it.

/** The wall slot each folder fills (contract Workspace.wall keys). */
export type WallKey =
  | "brandKit"
  | "media"
  | "ads"
  | "competitors"
  | "reviews"
  | "moodboards"
  | "rules";

export type WallSlug =
  | "brand-kit"
  | "images"
  | "ads"
  | "competitors"
  | "inspiration"
  | "reviews"
  | "playbook";

export interface WallFolder {
  /** The URL segment: /f/brand-kit. */
  id: WallSlug;
  slot: WallKey;
  name: string;
  /** An icon key (lib/icons.ts). */
  icon: string;
  /** What stands next to its name. */
  emoji: string;
  /** One line on what goes in it. Shown when the folder is empty and in "How it works". */
  blurb: string;
  /** The folder is search only (Competitors, Customer reviews). */
  use?: "search";
}

export const FOLDERS: readonly WallFolder[] = [
  {
    id: "brand-kit",
    slot: "brandKit",
    name: "Brand kit",
    icon: "brandkit",
    emoji: "🎨",
    blurb: "Logos, colours, type and characters.",
  },
  {
    id: "images",
    slot: "media",
    name: "Media",
    icon: "images",
    emoji: "📷",
    blurb: "Photos, videos and voice-overs.",
  },
  {
    id: "ads",
    slot: "ads",
    name: "Ads",
    icon: "ads",
    emoji: "📣",
    blurb: "Every ad you have run.",
  },
  {
    id: "inspiration",
    slot: "moodboards",
    name: "Moodboards",
    icon: "inspiration",
    emoji: "📌",
    blurb: "Looks you want to follow.",
  },
  {
    id: "competitors",
    slot: "competitors",
    name: "Competitors",
    icon: "category",
    emoji: "👀",
    blurb: "One folder for each rival.",
    use: "search",
  },
  {
    id: "reviews",
    slot: "reviews",
    name: "Customer reviews",
    icon: "voice",
    emoji: "💬",
    blurb: "Reviews from a CSV or JSON file.",
    use: "search",
  },
  {
    id: "playbook",
    slot: "rules",
    name: "Rules",
    icon: "playbook",
    emoji: "📏",
    blurb: "What Claude and ChatGPT must follow.",
  },
];

export const isWallSlug = (s: string): s is WallSlug =>
  FOLDERS.some((f) => f.id === s);

export const wallFolderBySlug = (slug: string): WallFolder | null =>
  FOLDERS.find((f) => f.id === slug) ?? null;

/** A folder's icon by its slug or id; a folder a person made has the plain folder. */
export const folderIcon = (slug: string): string =>
  wallFolderBySlug(slug)?.icon ?? "folder";

/** A folder's emoji; a folder a person made has the plain one. */
export const folderEmoji = (slug: string): string =>
  wallFolderBySlug(slug)?.emoji ?? "📁";

type Wall = Workspace["wall"];

/** The folders this brand has. An older brand has no Customer reviews folder. */
export const wallFolders = (wall: Wall | null | undefined): WallFolder[] =>
  FOLDERS.filter((f) => f.slot !== "reviews" || Boolean(wall?.reviews));

/** Every folder id the wall names, without the missing ones. */
export const wallFolderIds = (wall: Wall): string[] =>
  Object.values(wall).filter((v): v is string => typeof v === "string");

/** The URL slug of a folder: its wall slug, else the folder's own id. */
export function slugForFolder(folderId: string, wall: Wall): string {
  return FOLDERS.find((f) => wall[f.slot] === folderId)?.id ?? folderId;
}

/** The folder id behind a URL slug; a wall slug the brand has no folder for stays as it is. */
export function folderIdForSlug(slug: string, wall: Wall): string {
  const f = wallFolderBySlug(slug);
  return (f && wall[f.slot]) ?? slug;
}
