// What the search palette shows (u5 §6.3, §9), as pure functions: the folder list, the groups of
// rows, the snippet marks and the screen-reader count. No DOM, no React.

import type { Folder, SearchHit, Workspace } from "@/lib/contract";
import { folderIcon, slugForFolder, wallFolders } from "@/lib/folders";
import { plural, type HlSegment } from "@/lib/helpers";

export type Wall = Workspace["wall"];

/** A folder the palette can jump to. */
export interface PalFolder {
  /** The API id; null for a wall folder before the workspace loads. */
  id: string | null;
  /** The URL slug: /f/{slug}. */
  slug: string;
  name: string;
  /** An icon key. */
  icon: string;
  /** What a wall folder holds (its blurb), searched with the name. */
  about: string | null;
  /** The parent's name, for "Folder in {parent}". */
  parentName: string | null;
  /** Files directly in it (refs and docs); null until known. */
  files: number | null;
  /** Folders directly in it; null until known. */
  folders: number | null;
  /** On the top level: listed under "Jump to a folder". */
  top: boolean;
}

/** A page the palette opens that is not a folder. */
export interface PalPage {
  id: "settings" | "trash";
  href: string;
  name: string;
  meta: string;
  icon: string;
  /** More words it answers to, beside its name and line. */
  words: string;
}

export type PalRow =
  | { kind: "folder"; key: string; href: string; folder: PalFolder }
  | { kind: "page"; key: string; href: string; page: PalPage }
  | {
      kind: "file";
      key: string;
      href: string;
      hit: SearchHit;
      /** The folder it is in; null when that folder is not one the palette knows. */
      folder: PalFolder | null;
    };

export interface PalGroup {
  key: string;
  title: string;
  rows: PalRow[];
}

export const JUMP_TITLE = "Jump to a folder";
export const PAGES_TITLE = "Go to";
export const FOLDERS_TITLE = "Folders";
export const OTHER_TITLE = "Other folders";
export const PLACEHOLDER = "Search files and folders…";

export const PAL_PAGES: readonly PalPage[] = [
  {
    id: "settings",
    href: "/settings",
    name: "Settings",
    meta: "People, brand and apps",
    icon: "settings",
    words: "account members invite connect claude chatgpt",
  },
  {
    id: "trash",
    href: "/trash",
    name: "Trash",
    meta: "Put things back",
    icon: "trash",
    words: "deleted restore bin",
  },
];

/** The words of a query, lower case. */
export const wordsOf = (q: string): string[] =>
  q.toLowerCase().split(/\s+/).filter(Boolean);

const folderSlug = (id: string, wall: Wall | null): string =>
  wall ? slugForFolder(id, wall) : id;

/** /f/{folder}: a wall folder by its slug, any other by its id. */
export const folderHref = (slug: string): string =>
  `/f/${encodeURIComponent(slug)}`;

/** /f/{folder}/{file}?type=ref|doc: the drawer's URL, so it need not guess the file's type. */
export const fileHref = (
  folderSlugText: string,
  fileId: string,
  type?: "ref" | "doc",
): string =>
  `${folderHref(folderSlugText)}/${encodeURIComponent(fileId)}${
    type ? `?type=${type}` : ""
  }`;

/**
 * Every folder the palette knows: the wall's in wall order (named even before the API answers),
 * then the other top-level folders, then the children of each wall folder. Later lists drop
 * folders already listed.
 */
export function palFolders(
  wall: Wall | null,
  top: readonly Folder[],
  children: readonly Folder[],
): PalFolder[] {
  const known = new Map<string, Folder>();
  for (const f of [...top, ...children])
    if (!known.has(f.id)) known.set(f.id, f);
  const used = new Set<string>();
  const out = wallFolders(wall).map((wf): PalFolder => {
    const wid = wall?.[wf.slot];
    const api =
      (wid ? known.get(wid) : undefined) ??
      top.find((f) => f.wallSlot === wf.slot);
    const id = api?.id ?? wid ?? null;
    if (id) used.add(id);
    return {
      id,
      slug: wf.id,
      name: wf.name,
      icon: wf.icon,
      about: wf.blurb,
      parentName: null,
      files: api ? api.counts.refs + api.counts.docs : null,
      folders: api ? api.counts.folders : null,
      top: true,
    };
  });
  const nameOf = (id: string | null): string | null => {
    if (!id) return null;
    return out.find((p) => p.id === id)?.name ?? known.get(id)?.name ?? null;
  };
  for (const f of [...top, ...children]) {
    if (used.has(f.id)) continue;
    used.add(f.id);
    out.push({
      id: f.id,
      slug: folderSlug(f.id, wall),
      name: f.name,
      icon: folderIcon(f.id),
      about: null,
      parentName: f.parentId ? nameOf(f.parentId) : null,
      files: f.counts.refs + f.counts.docs,
      folders: f.counts.folders,
      top: f.parentId === null,
    });
  }
  return out;
}

/** Folders whose name (and, for a wall folder, what it holds) has every word of the query. */
export function matchFolders(
  folders: readonly PalFolder[],
  q: string,
): PalFolder[] {
  const words = wordsOf(q);
  if (!words.length) return [];
  return folders.filter((f) => {
    const hay = `${f.name} ${f.about ?? ""}`.toLowerCase();
    return words.every((w) => hay.includes(w));
  });
}

/** The line under a folder's name (app.js:745). */
export const folderMeta = (f: Pick<PalFolder, "parentName">): string =>
  f.parentName ? `In ${f.parentName}` : "";

const pageRow = (p: PalPage): PalRow => ({
  kind: "page",
  key: `page:${p.id}`,
  href: p.href,
  page: p,
});

/** The pages whose name, line or extra words have every word of the query. */
export function matchPages(q: string): PalPage[] {
  const words = wordsOf(q);
  if (!words.length) return [];
  return PAL_PAGES.filter((p) => {
    const hay = `${p.name} ${p.meta} ${p.words}`.toLowerCase();
    return words.every((w) => hay.includes(w));
  });
}

const folderRow = (f: PalFolder): PalRow => ({
  kind: "folder",
  key: `folder:${f.slug}`,
  href: folderHref(f.slug),
  folder: f,
});

/** A folder the search found that the palette did not know: no counts. */
function foundFolder(hit: SearchHit, wall: Wall | null): PalFolder {
  return {
    id: hit.id,
    slug: folderSlug(hit.id, wall),
    name: hit.title?.trim() || "Untitled folder",
    icon: folderIcon(hit.id),
    about: null,
    parentName: null,
    files: null,
    folders: null,
    top: false,
  };
}

export interface PalResult {
  groups: PalGroup[];
  /** File hits with no folder: the palette has nowhere to open them. */
  dropped: number;
}

/**
 * The palette's groups. Nothing typed: the top-level folders to jump to, then the pages. A
 * query: the folders that match it (here, then any the search found), the pages that match it,
 * then the file hits grouped by folder in the order the search ranked them.
 */
export function palGroups(
  q: string,
  folders: readonly PalFolder[],
  hits: readonly SearchHit[],
  wall: Wall | null,
): PalResult {
  if (!wordsOf(q).length) {
    return {
      groups: [
        {
          key: "jump",
          title: JUMP_TITLE,
          rows: folders.filter((f) => f.top).map(folderRow),
        },
        { key: "pages", title: PAGES_TITLE, rows: PAL_PAGES.map(pageRow) },
      ],
      dropped: 0,
    };
  }
  const byId = new Map<string, PalFolder>();
  for (const f of folders) if (f.id) byId.set(f.id, f);
  const groups: PalGroup[] = [];

  const fo = matchFolders(folders, q);
  const listed = new Set(fo.map((f) => f.slug));
  for (const h of hits) {
    if (h.kind !== "folder") continue;
    const f = byId.get(h.id) ?? foundFolder(h, wall);
    if (listed.has(f.slug)) continue;
    listed.add(f.slug);
    fo.push(f);
  }
  if (fo.length)
    groups.push({
      key: "folders",
      title: FOLDERS_TITLE,
      rows: fo.map(folderRow),
    });
  const pages = matchPages(q);
  if (pages.length)
    groups.push({ key: "pages", title: PAGES_TITLE, rows: pages.map(pageRow) });

  const files = new Map<string, PalGroup>();
  const seen = new Set<string>();
  let dropped = 0;
  for (const h of hits) {
    if (h.kind === "folder") continue;
    if (!h.folderId) {
      dropped++;
      continue;
    }
    const key = `${h.kind}:${h.id}:${h.page ?? ""}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const folder = byId.get(h.folderId) ?? null;
    const gk = folder ? `in:${h.folderId}` : "other";
    let g = files.get(gk);
    if (!g) {
      g = { key: gk, title: folder?.name ?? OTHER_TITLE, rows: [] };
      files.set(gk, g);
    }
    g.rows.push({
      kind: "file",
      key,
      href: fileHref(
        folder?.slug ?? folderSlug(h.folderId, wall),
        h.id,
        h.kind,
      ),
      hit: h,
      folder,
    });
  }
  groups.push(...files.values());
  return { groups, dropped };
}

/** "Document", "PDF" (a hit on a page) or "File". */
export function kindLabel(hit: Pick<SearchHit, "kind" | "page">): string {
  if (hit.kind === "doc") return "Document";
  if (hit.kind === "folder") return "Folder";
  return hit.page != null ? "PDF" : "File";
}

/** What the row's small picture is: a preview picture, a PDF page or a paper. */
export function thumbKind(
  hit: Pick<SearchHit, "kind" | "page" | "previewUrl">,
): "image" | "pdf" | "doc" {
  if (hit.previewUrl) return "image";
  if (hit.kind === "ref" && hit.page != null) return "pdf";
  return "doc";
}

const escapeRe = (s: string): string =>
  s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// The search marks each match as [word] (memory-service ts_headline StartSel/StopSel).
const SERVER_MARK = /\[([^[\]\n]{1,80})\]/g;

function push(out: HlSegment[], text: string, mark: boolean): void {
  if (!text) return;
  const last = out[out.length - 1];
  if (last && last.mark === mark) last.text += text;
  else out.push({ text, mark });
}

/**
 * A snippet as plain text and marks, for JSX (never HTML). The search's own [marks] win; with
 * none, every place a query word shows is marked.
 */
export function snippetSegments(snippet: string, q: string): HlSegment[] {
  const text = snippet.replace(/\s+/g, " ").trim();
  const out: HlSegment[] = [];
  if (!text) return out;
  let at = 0;
  let marked = false;
  for (const m of text.matchAll(SERVER_MARK)) {
    const i = m.index;
    push(out, text.slice(at, i), false);
    push(out, m[1] ?? "", true);
    at = i + m[0].length;
    marked = true;
  }
  if (marked) {
    push(out, text.slice(at), false);
    return out;
  }
  const words = [...new Set(wordsOf(q))].sort((a, b) => b.length - a.length);
  if (!words.length) return [{ text, mark: false }];
  const re = new RegExp(words.map(escapeRe).join("|"), "gi");
  for (const m of text.matchAll(re)) {
    push(out, text.slice(at, m.index), false);
    push(out, m[0], true);
    at = m.index + m[0].length;
  }
  push(out, text.slice(at), false);
  return out;
}

/** What a folder row counts: its files, else its folders; null when not known. */
export function folderCount(f: PalFolder): string | null {
  if (f.files === null) return null;
  if (f.files === 0 && f.folders) return plural(f.folders, "folder");
  return plural(f.files, "file");
}

export interface CountInput {
  q: string;
  rows: readonly PalRow[];
  searching: boolean;
  failed: boolean;
}

/** The screen-reader line, #pal-count: "4 results in 2 folders". */
export function countText({ q, rows, searching, failed }: CountInput): string {
  if (!q.trim())
    return `${plural(rows.length, "place")}. Type to search every folder and file.`;
  if (failed) return "Search isn’t working right now";
  if (!rows.length) return searching ? "Searching…" : "No results";
  const where = new Set(
    rows.flatMap((r) => {
      if (r.kind === "page") return [];
      return [r.kind === "folder" ? r.folder.slug : (r.hit.folderId ?? r.key)];
    }),
  );
  const n = plural(rows.length, "result");
  return where.size ? `${n} in ${plural(where.size, "folder")}` : n;
}
