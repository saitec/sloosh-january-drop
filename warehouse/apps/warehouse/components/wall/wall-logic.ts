import type { Wall } from "@/components/folder/files";
import type { Folder } from "@/lib/contract";
import { folderEmoji, wallFolderIds, wallFolders } from "@/lib/folders";
import { count, plural } from "@/lib/helpers";

// The wall's pure rules: which folder cards, in what order, what each holds and whose pictures
// it shows.

export interface WallCard {
  /** The folder's id. */
  id: string;
  /** Its URL segment: the wall slug, else the folder id. */
  slug: string;
  href: string;
  name: string;
  emoji: string;
  /** What is in it: "12 files", "3 folders", "Empty". */
  inside: string;
  /** The number in `inside`; 0 when there is nothing. */
  held: number;
  /** Refs and docs in it (for Media, in Images and Videos too). */
  files: number;
  /** Nothing in it at all: no files and no folders. */
  empty: boolean;
  /** The folders whose first pictures fill the card. */
  pics: readonly string[];
}

interface Held {
  /** Refs and docs. */
  files: number;
  /** Folders a person made in it. */
  folders: number;
}

const held = (f: Folder | undefined): Held =>
  f
    ? { files: f.counts.refs + f.counts.docs, folders: f.counts.folders }
    : { files: 0, folders: 0 };

/** Media keeps its files in Images and Videos; the card counts them as its own. */
function mediaHeld(wall: Wall, byId: ReadonlyMap<string, Folder>): Held {
  const out = held(byId.get(wall.media));
  for (const sub of [wall.mediaImages, wall.mediaVideos]) {
    const s = byId.get(sub);
    if (!s) continue;
    out.files += s.counts.refs + s.counts.docs;
    out.folders += s.counts.folders - 1;
  }
  out.folders = Math.max(0, out.folders);
  return out;
}

/** What a folder holds, in two words. */
export function insideOf(h: Held): string {
  // Moodboards and Competitors are mostly folders: say what there is more of.
  if (h.folders > h.files) return plural(h.folders, "folder");
  return h.files > 0 ? count({}, h.files) : "Empty";
}

/** At most this many child folders lend their pictures to a card. */
const PIC_FOLDERS = 2;

/** Moodboards and Competitors keep their pictures one folder down. */
function picFolders(
  id: string,
  wall: Wall,
  byId: ReadonlyMap<string, Folder>,
): readonly string[] {
  if (id === wall.media) return [wall.mediaImages];
  if (id === wall.brandKit || id === wall.rules || id === wall.reviews)
    return [];
  if (id === wall.moodboards || id === wall.competitors)
    return [...byId.values()]
      .filter((f) => f.parentId === id && f.counts.refs > 0)
      .slice(0, PIC_FOLDERS)
      .map((f) => f.id);
  return [id];
}

/** The wall: the brand's own folders in order, then every top folder a person made. */
export function wallCards(
  wall: Wall,
  top: readonly Folder[],
  byId: ReadonlyMap<string, Folder>,
): WallCard[] {
  const card = (id: string, slug: string, name: string, h: Held): WallCard => ({
    id,
    slug,
    href: `/f/${encodeURIComponent(slug)}`,
    name,
    emoji: folderEmoji(slug),
    inside: insideOf(h),
    held: Math.max(h.files, h.folders),
    files: h.files,
    empty: h.files + h.folders === 0,
    pics: h.files + h.folders > 0 ? picFolders(id, wall, byId) : [],
  });
  const own = wallFolders(wall).flatMap((f) => {
    const id = wall[f.slot];
    if (!id) return [];
    const h = f.slot === "media" ? mediaHeld(wall, byId) : held(byId.get(id));
    return [card(id, f.id, f.name, h)];
  });
  const fixed = new Set(wallFolderIds(wall));
  const made = top
    .filter((f) => !fixed.has(f.id) && f.wallSlot === null)
    .map((f) => card(f.id, f.id, f.name, held(f)));
  return [...own, ...made];
}

/** What a screen reader hears for a card. */
export const cardLabel = (c: Pick<WallCard, "name" | "inside">): string =>
  `${c.name}: ${c.inside}`;

/** Files on their way into a card's folder. */
export function filingIn(
  id: string,
  wall: Wall,
  counts: Readonly<Record<string, number>>,
): number {
  const n = counts[id] ?? 0;
  if (id !== wall.media) return n;
  return n + (counts[wall.mediaImages] ?? 0) + (counts[wall.mediaVideos] ?? 0);
}

/** GET /workspace answered 403 read_only: a view-only brand with no wall yet. */
export function isNotSetUp(e: unknown): boolean {
  return (
    typeof e === "object" &&
    e !== null &&
    "status" in e &&
    e.status === 403 &&
    "code" in e &&
    e.code === "read_only"
  );
}
