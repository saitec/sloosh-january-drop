"use client";

import { useEffect, useMemo } from "react";
import {
  useInfiniteQuery,
  useQueries,
  useQueryClient,
  type InfiniteData,
} from "@tanstack/react-query";
import * as api from "@/lib/api";
import type {
  Doc,
  Folder,
  ListPage,
  RefItem,
  RuleItem,
  Workspace,
} from "@/lib/contract";
import { folderIdForSlug, isWallSlug, type WallSlug } from "@/lib/folders";
import {
  itemsOf,
  PREVIEW_FRESH,
  qk,
  useFolderDocs,
  useFolderRefs,
  useFolders,
  useWorkspace,
  useWs,
} from "@/lib/hooks";
import {
  itemOfDoc,
  itemOfFolder,
  itemOfRef,
  mergeRules,
  type FileItem,
  type Wall,
} from "./files";

// The folder page's reads: the brand's known folders, a folder's items (refs, docs and child
// folders as one list) and their preview pictures.

interface Pager {
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  isError: boolean;
  fetchNextPage: () => Promise<unknown>;
}

/** Keeps fetching the next page until there is none: the prototype shows a folder whole. */
export function useEveryPage(q: Pager): void {
  const { hasNextPage, isFetchingNextPage, isError, fetchNextPage } = q;
  useEffect(() => {
    if (hasNextPage && !isFetchingNextPage && !isError) void fetchNextPage();
  }, [hasNextPage, isFetchingNextPage, isError, fetchNextPage]);
}

export interface KnownFolders {
  workspace: Workspace | null;
  wall: Wall | null;
  /** The brand's top folders (the wall's six and any others, the sleeves). */
  top: Folder[];
  /** Every folder these lists hold, by id. */
  byId: ReadonlyMap<string, Folder>;
  loading: boolean;
  error: unknown;
}

/**
 * The workspace, its top folders and the children of each wall folder (the same queries as the
 * search palette, so they are fetched once).
 */
export function useKnownFolders(): KnownFolders {
  const wsq = useWorkspace();
  const wall = wsq.data?.wall ?? null;
  const top = useFolders(null);
  const brandKit = useFolders(wall?.brandKit ?? null);
  const media = useFolders(wall?.media ?? null);
  const ads = useFolders(wall?.ads ?? null);
  const competitors = useFolders(wall?.competitors ?? null);
  const moodboards = useFolders(wall?.moodboards ?? null);
  const rules = useFolders(wall?.rules ?? null);
  useEveryPage(top);
  const lists = [brandKit, media, ads, competitors, moodboards, rules];
  const topItems = useMemo(() => itemsOf(top.data), [top.data]);
  const datas = lists.map((l) => (wall ? l.data : undefined));
  const [d0, d1, d2, d3, d4, d5] = datas;
  const byId = useMemo(() => {
    const m = new Map<string, Folder>();
    for (const f of topItems) m.set(f.id, f);
    for (const d of [d0, d1, d2, d3, d4, d5])
      for (const f of itemsOf(d)) m.set(f.id, f);
    return m;
  }, [topItems, d0, d1, d2, d3, d4, d5]);
  return {
    workspace: wsq.data ?? null,
    wall,
    top: topItems,
    byId,
    loading: wsq.isPending || top.isPending,
    error: wsq.error ?? top.error ?? null,
  };
}

/** Any folder held in the query cache, for a folder deeper than the wall's children. */
export function useCachedFolder(id: string | null): Folder | null {
  const ws = useWs();
  const qc = useQueryClient();
  if (!ws || !id) return null;
  for (const [, data] of qc.getQueriesData<InfiniteData<ListPage<Folder>>>({
    queryKey: [...qk.all(ws), "folders"],
  })) {
    const hit = itemsOf(data).find((f) => f.id === id);
    if (hit) return hit;
  }
  return null;
}

/** The folder a URL segment names: a wall slug, or a folder id. */
export interface Place {
  folderId: string;
  /** The URL segment. */
  slug: string;
  wallSlug: WallSlug | null;
}

/** A wall slug the brand has no folder for (reviews on an older wall) asks for the slug itself. */
export function placeOf(slug: string, wall: Wall): Place {
  if (isWallSlug(slug))
    return { folderId: folderIdForSlug(slug, wall), slug, wallSlug: slug };
  return { folderId: slug, slug, wallSlug: null };
}

export interface FolderItems {
  items: FileItem[];
  loading: boolean;
  error: unknown;
  refetch: () => void;
}

/** Rules for the Rules folder only; the same key as lib/hooks useRules. */
function useRulesFor(on: boolean) {
  const ws = useWs();
  return useInfiniteQuery({
    queryKey: qk.rules(ws ?? ""),
    queryFn: ({ signal, pageParam }) =>
      api.listRules(ws ?? "", pageParam, signal),
    initialPageParam: null as string | null,
    getNextPageParam: (last: ListPage<RuleItem>) => last.nextCursor,
    enabled: !!ws && on,
  });
}

/**
 * Everything in a folder as items. Media holds its pictures and clips in two child folders; they
 * are shown as Media's own files. Rules lists every rule of the brand (GET /rules) and its notes.
 */
export function useFolderItems(
  place: Place | null,
  wall: Wall | null,
): FolderItems {
  const id = place?.folderId ?? null;
  const isMedia = !!wall && place?.wallSlug === "images";
  const isRules = !!wall && place?.wallSlug === "playbook";
  const refs = useFolderRefs(id);
  const images = useFolderRefs(isMedia && wall ? wall.mediaImages : null);
  const videos = useFolderRefs(isMedia && wall ? wall.mediaVideos : null);
  const docs = useFolderDocs(id);
  const kids = useFolders(id);
  const rules = useRulesFor(isRules);
  useEveryPage(refs);
  useEveryPage(images);
  useEveryPage(videos);
  useEveryPage(docs);
  useEveryPage(kids);
  useEveryPage(rules);
  const slug = place?.wallSlug ?? place?.slug ?? "";
  const items = useMemo(() => {
    const out: FileItem[] = [];
    const refList: RefItem[] = [
      ...itemsOf(refs.data),
      ...itemsOf(images.data),
      ...itemsOf(videos.data),
    ];
    for (const r of refList) out.push(itemOfRef(r, slug));
    const docList: (Doc | RuleItem)[] = isRules
      ? mergeRules(itemsOf(rules.data), itemsOf(docs.data))
      : itemsOf(docs.data);
    for (const d of docList) out.push(itemOfDoc(d, slug));
    for (const f of itemsOf(kids.data)) {
      if (wall && (f.id === wall.mediaImages || f.id === wall.mediaVideos))
        continue;
      out.push(itemOfFolder(f, slug));
    }
    return out;
  }, [
    refs.data,
    images.data,
    videos.data,
    docs.data,
    kids.data,
    rules.data,
    isRules,
    slug,
    wall,
  ]);
  const all = [refs, docs, kids];
  if (isMedia) all.push(images, videos);
  const loading =
    !place ||
    all.some((q) => q.isPending && q.fetchStatus !== "idle") ||
    (isRules && rules.isPending);
  const error =
    all.find((q) => q.isError)?.error ?? (isRules ? rules.error : null);
  return {
    items,
    loading,
    error: error ?? null,
    refetch: () => {
      for (const q of all) void q.refetch();
      if (isRules) void rules.refetch();
    },
  };
}

/** Splits ids into lists of at most `size`. */
export function chunk<T>(xs: readonly T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < xs.length; i += size) out.push(xs.slice(i, i + size));
  return out;
}

type PreviewPage = Awaited<ReturnType<typeof api.refPreviews>>;

const previewMap = (
  results: readonly { data?: PreviewPage | undefined }[],
): ReadonlyMap<string, string> => {
  const m = new Map<string, string>();
  for (const r of results)
    for (const it of r.data?.items ?? [])
      if (it.previewUrl) m.set(it.id, it.previewUrl);
  return m;
};

/** Signed preview URLs for these refs (POST /refs/previews, 50 at a time), by ref id. */
export function usePreviews(
  ids: readonly string[],
): ReadonlyMap<string, string> {
  const ws = useWs();
  const parts = useMemo(
    () => chunk([...new Set(ids)].sort(), api.MAX_PREVIEW_IDS),
    [ids],
  );
  return useQueries({
    queries: parts.map((part) => ({
      queryKey: [...qk.all(ws ?? ""), "previews", ...part],
      queryFn: ({ signal }: { signal: AbortSignal }) =>
        api.refPreviews(ws ?? "", part, signal),
      enabled: !!ws && part.length > 0,
      ...PREVIEW_FRESH,
    })),
    combine: previewMap,
  });
}

const picLists = (
  results: readonly { data?: string[] | undefined; isError: boolean }[],
): (string[] | undefined)[] =>
  results.map((r) => r.data ?? (r.isError ? [] : undefined));

/** Moodboard tiles' first four pictures: each folder's first refs, with their previews. */
export function useBoardPics(
  folderIds: readonly string[],
): ReadonlyMap<string, readonly string[]> {
  const ws = useWs();
  const lists = useQueries({
    queries: folderIds.map((fid) => ({
      queryKey: [...qk.all(ws ?? ""), "board-pics", fid],
      queryFn: async ({ signal }: { signal: AbortSignal }) => {
        const page = await api.listFolderRefs(ws ?? "", fid, null, signal);
        const pics = page.items
          .filter((r) => r.mediaType === "image")
          .slice(0, 4);
        if (pics.length === 0) return [];
        const pre = await api.refPreviews(
          ws ?? "",
          pics.map((r) => r.id),
          signal,
        );
        return pre.items.flatMap((p) => (p.previewUrl ? [p.previewUrl] : []));
      },
      enabled: !!ws,
      ...PREVIEW_FRESH,
    })),
    combine: picLists,
  });
  return useMemo(() => {
    const m = new Map<string, readonly string[]>();
    folderIds.forEach((fid, i) => {
      const d = lists[i];
      if (d) m.set(fid, d);
    });
    return m;
  }, [folderIds, lists]);
}
