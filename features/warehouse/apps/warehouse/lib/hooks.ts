import { useAuth } from "@clerk/nextjs";
import {
  MutationCache,
  QueryCache,
  QueryClient,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
  type InfiniteData,
} from "@tanstack/react-query";
import * as api from "./api";
import type {
  CompetitorRun,
  Doc,
  Folder,
  ItemType,
  KitStatus,
  KitView,
  ListPage,
  OnboardingRead,
  ReadRow,
  RefItem,
  SearchHit,
  SiteImports,
  StartReadInput,
  TrashItem,
} from "./contract";
import { userError } from "./errors";
import { importFinished, importOpen } from "./imports";
import {
  markReadActive,
  READ_ACTIVE_MS,
  READ_START_GRACE_MS,
  readMarkOf,
  showToast,
  type ReadMark,
} from "./store";

// React Query hooks over lib/api. Every key starts with ["wh", workspaceId], so switching brands
// never shows the last brand's data, and one invalidation refreshes a brand after a write.

/** The active brand: the session's org. Null while signed out or before an org is active. */
export function useWs(): string | null {
  const { orgId } = useAuth({ treatPendingAsSignedOut: false });
  return orgId ?? null;
}

export const qk = {
  /** Every session query; invalidate this after a change to the person's orgs. */
  me: ["me"] as const,
  /** One person's session, so a new sign-in never shows the last person's. */
  session: (userId: string | null) => ["me", userId] as const,
  all: (ws: string) => ["wh", ws] as const,
  workspace: (ws: string) => ["wh", ws, "workspace"] as const,
  folders: (ws: string, parentId: string | null) =>
    ["wh", ws, "folders", parentId] as const,
  refs: (ws: string, folderId: string) => ["wh", ws, "refs", folderId] as const,
  docs: (ws: string, folderId: string) => ["wh", ws, "docs", folderId] as const,
  ref: (ws: string, id: string) => ["wh", ws, "ref", id] as const,
  doc: (ws: string, id: string) => ["wh", ws, "doc", id] as const,
  rules: (ws: string) => ["wh", ws, "rules"] as const,
  search: (ws: string, q: string) => ["wh", ws, "search", q] as const,
  trash: (ws: string, type: ItemType) => ["wh", ws, "trash", type] as const,
  kit: (ws: string) => ["wh", ws, "kit"] as const,
  read: (ws: string) => ["wh", ws, "read"] as const,
  competitors: (ws: string) => ["wh", ws, "competitors"] as const,
  imports: (ws: string) => ["wh", ws, "imports"] as const,
  /** What a chat starting now receives, for the whole Warehouse (null) or one folder. */
  now: (ws: string, folderId: string | null) =>
    ["wh", ws, "now", folderId] as const,
};

function need(ws: string | null): string {
  if (!ws) throw new api.ApiError(401, "unauthorized", "Sign in to continue.");
  return ws;
}

/** No retry for a refusal (4xx); up to two for a failure. */
export const shouldRetry = (count: number, e: unknown): boolean =>
  !(api.isApiError(e) && e.status >= 400 && e.status < 500) && count < 2;

function onWorkspaceChanged(e: unknown): void {
  if (api.isApiError(e) && e.code === "workspace_changed") {
    showToast({
      text: userError(e).text,
      tone: "error",
      action: { label: "Reload", run: () => location.reload() },
    });
  }
}

/** The app's one QueryClient (made once per page in app/providers.tsx). */
export function makeQueryClient(): QueryClient {
  return new QueryClient({
    queryCache: new QueryCache({ onError: onWorkspaceChanged }),
    mutationCache: new MutationCache({ onError: onWorkspaceChanged }),
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        retry: shouldRetry,
        refetchOnWindowFocus: false,
      },
      mutations: { retry: false },
    },
  });
}

/**
 * Another person signed in, or the person signed out (Clerk's userId while loaded: a string, or
 * null). `prev` is undefined before Clerk first loaded.
 */
export const userChanged = (
  prev: string | null | undefined,
  next: string | null | undefined,
): boolean => prev !== undefined && next !== undefined && prev !== next;

/**
 * Drops what the last person saw. A query no screen shows goes; one on show is reset, not
 * removed: reset tells its screen (a removed query, or clear(), leaves the old data on show), and
 * an enabled one loads again for the new person.
 */
export function forgetUser(qc: QueryClient): void {
  qc.getMutationCache().clear();
  qc.removeQueries({ predicate: (q) => q.getObserversCount() === 0 });
  void qc.resetQueries();
}

// ---- the session ----

export function useMe() {
  const { isSignedIn, userId } = useAuth({ treatPendingAsSignedOut: false });
  return useQuery({
    queryKey: qk.session(userId ?? null),
    queryFn: ({ signal }) => api.getMe(signal),
    enabled: isSignedIn === true,
    staleTime: 60_000,
  });
}

export function useWorkspace() {
  const ws = useWs();
  return useQuery({
    queryKey: qk.workspace(ws ?? ""),
    queryFn: ({ signal }) => api.getWorkspace(need(ws), signal),
    enabled: !!ws,
  });
}

// ---- folders and what is in them ----

const nextCursor = <T>(last: ListPage<T>): string | null => last.nextCursor;

/** Child folders of `parentId` (top level when null), every page. */
export function useFolders(parentId: string | null) {
  const ws = useWs();
  return useInfiniteQuery({
    queryKey: qk.folders(ws ?? "", parentId),
    queryFn: ({ signal, pageParam }) =>
      api.listFolders(need(ws), { parentId, cursor: pageParam }, signal),
    initialPageParam: null as string | null,
    getNextPageParam: nextCursor<Folder>,
    enabled: !!ws,
  });
}

export function useFolderRefs(folderId: string | null) {
  const ws = useWs();
  return useInfiniteQuery({
    queryKey: qk.refs(ws ?? "", folderId ?? ""),
    queryFn: ({ signal, pageParam }) =>
      api.listFolderRefs(need(ws), folderId ?? "", pageParam, signal),
    initialPageParam: null as string | null,
    getNextPageParam: nextCursor<RefItem>,
    enabled: !!ws && !!folderId,
  });
}

export function useFolderDocs(folderId: string | null) {
  const ws = useWs();
  return useInfiniteQuery({
    queryKey: qk.docs(ws ?? "", folderId ?? ""),
    queryFn: ({ signal, pageParam }) =>
      api.listFolderDocs(need(ws), folderId ?? "", pageParam, signal),
    initialPageParam: null as string | null,
    getNextPageParam: nextCursor<Doc>,
    enabled: !!ws && !!folderId,
  });
}

/** Flattens infinite pages into one list. */
export const itemsOf = <T>(data: InfiniteData<ListPage<T>> | undefined): T[] =>
  data ? data.pages.flatMap((p) => p.items) : [];

// The service signs preview URLs for 15 minutes. Refresh them every 10, and on return to the tab
// once they are that old, so a lazy thumb that first scrolls into view never loads an expired URL.
const PREVIEW_STALE_MS = 10 * 60_000;
export const PREVIEW_FRESH = {
  staleTime: PREVIEW_STALE_MS,
  refetchInterval: PREVIEW_STALE_MS,
  refetchOnWindowFocus: true,
} as const;

/** One ref; kept fresh, so the drawer's Download never opens an expired preview URL. */
export function useRefItem(id: string | null) {
  const ws = useWs();
  return useQuery({
    queryKey: qk.ref(ws ?? "", id ?? ""),
    queryFn: ({ signal }) => api.getRef(need(ws), id ?? "", signal),
    enabled: !!ws && !!id,
    ...PREVIEW_FRESH,
  });
}

export function useDoc(id: string | null) {
  const ws = useWs();
  return useQuery({
    queryKey: qk.doc(ws ?? "", id ?? ""),
    queryFn: ({ signal }) => api.getDoc(need(ws), id ?? "", signal),
    enabled: !!ws && !!id,
  });
}

export function useRules() {
  const ws = useWs();
  return useInfiniteQuery({
    queryKey: qk.rules(ws ?? ""),
    queryFn: ({ signal, pageParam }) =>
      api.listRules(need(ws), pageParam, signal),
    initialPageParam: null as string | null,
    getNextPageParam: (last) => last.nextCursor,
    enabled: !!ws,
  });
}

// ---- search and trash ----

/** Runs when the trimmed query is not empty. Debounce the input before passing it here. */
export function useSearch(q: string) {
  const ws = useWs();
  const term = q.trim();
  return useInfiniteQuery({
    queryKey: qk.search(ws ?? "", term),
    queryFn: ({ signal, pageParam }) =>
      api.search(need(ws), term, pageParam, signal),
    initialPageParam: null as string | null,
    getNextPageParam: nextCursor<SearchHit>,
    enabled: !!ws && term.length > 0,
    staleTime: 10_000,
  });
}

export function useTrash(type: ItemType) {
  const ws = useWs();
  return useInfiniteQuery({
    queryKey: qk.trash(ws ?? "", type),
    queryFn: ({ signal, pageParam }) =>
      api.listTrash(need(ws), type, pageParam, signal),
    initialPageParam: null as string | null,
    getNextPageParam: nextCursor<TrashItem>,
    enabled: !!ws,
  });
}

// ---- brand kit, the brand read and competitors ----

export const POLL_MS = 4000;

/** The longest the kit is polled in one build; a build stuck past it shows again on reload. */
export const KIT_POLL_MS = 15 * 60_000;

// When this tab first saw each brand's kit building, to stop polling a stuck build.
const kitBuildingSince = new Map<string, number>();

/** The kit is building, and has been for less than KIT_POLL_MS. */
export const kitPolling = (
  status: KitStatus | undefined,
  since: number | undefined,
  at: number,
): boolean =>
  status === "building" && (since === undefined || at - since < KIT_POLL_MS);

/** Whether the kit carries website pictures, whose preview URLs expire like a ref's. */
const hasSitePages = (kit: Pick<KitView, "sitePages"> | undefined): boolean =>
  (kit?.sitePages?.length ?? 0) > 0;

/** How often a ready kit is checked for the website pictures that its read files later. */
export const PICTURES_POLL_MS = 15_000;

/**
 * The read files its website pictures minutes after the kit turns ready (bts queueSiteShots in
 * ScraperService.complete). So a ready kit without pictures is due a check while this tab's
 * `mark` of the read is less than READ_ACTIVE_MS old at `at`.
 */
export const picturesDue = (
  kit: Pick<KitView, "status" | "sitePages"> | undefined,
  mark: ReadMark | null,
  at: number,
): boolean =>
  kit?.status === "ready" &&
  !hasSitePages(kit) &&
  mark !== null &&
  at - mark.at < READ_ACTIVE_MS;

/**
 * useKit's refetchInterval: POLL_MS while the kit builds; else PREVIEW_STALE_MS while it carries
 * website pictures (PREVIEW_FRESH), so the Website tab never loads an expired URL; else
 * PICTURES_POLL_MS while the pictures are due (picturesDue); else none.
 */
export const kitRefetchMs = (
  kit: Pick<KitView, "status" | "sitePages"> | undefined,
  since: number | undefined,
  at: number,
  mark: ReadMark | null = null,
): number | false =>
  kitPolling(kit?.status, since, at)
    ? POLL_MS
    : hasSitePages(kit)
      ? PREVIEW_STALE_MS
      : picturesDue(kit, mark, at)
        ? PICTURES_POLL_MS
        : false;

/** useKit refetches on return to the tab once its website pictures' URLs are PREVIEW_STALE_MS old. */
export const kitRefocus = (
  kit: Pick<KitView, "sitePages"> | undefined,
  at: number,
  now: number,
): boolean => hasSitePages(kit) && now - at >= PREVIEW_STALE_MS;

/** useKit's refetchInterval for the brand `ws`: kitRefetchMs with this tab's read mark. */
export const kitPollMs =
  (ws: string | null) =>
  (q: {
    state: {
      data?: Pick<KitView, "status" | "sitePages"> | undefined;
      dataUpdatedAt: number;
    };
  }): number | false =>
    kitRefetchMs(
      q.state.data,
      ws ? kitBuildingSince.get(ws) : undefined,
      q.state.dataUpdatedAt,
      ws ? readMarkOf(ws) : null,
    );

/**
 * Polls every 4 s while the kit is building, for up to 15 minutes. A kit with website pictures
 * refreshes their signed preview URLs as PREVIEW_FRESH does. Just after a read, a ready kit is
 * checked for its pictures (picturesDue).
 */
export function useKit() {
  const ws = useWs();
  return useQuery({
    queryKey: qk.kit(ws ?? ""),
    queryFn: async ({ signal }) => {
      const id = need(ws);
      const kit = await api.getKit(id, signal);
      if (kit.status !== "building") kitBuildingSince.delete(id);
      else if (!kitBuildingSince.has(id)) kitBuildingSince.set(id, Date.now());
      return kit;
    },
    enabled: !!ws,
    refetchInterval: kitPollMs(ws),
    refetchOnWindowFocus: (q) =>
      kitRefocus(q.state.data, q.state.dataUpdatedAt, Date.now()),
  });
}

/** What the read rules need from GET /onboarding/read. */
export interface ReadAnswer {
  rows: readonly ReadRow[];
  running?: boolean | undefined;
}

/** The server says the read runs: its own flag, or a source it is reading now. */
export const serverReading = (read: ReadAnswer | undefined): boolean =>
  read?.running === true ||
  (read?.rows.some((r) => r.state === "running") ?? false);

/**
 * The brand read is under way, as of `read` (undefined before the first answer) fetched at `at`.
 * The server also calls a source that never started "queued", so a queued source alone does not
 * count: it needs this tab's recent `mark`. In a read started without research (`mark.webOnly`),
 * only the website source can still come.
 */
export function readLive(
  read: ReadAnswer | undefined,
  mark: ReadMark | null,
  at: number,
): boolean {
  // Hidden research steps can keep a source queued past any mark, and a reload loses the mark.
  if (serverReading(read)) return true;
  if (!read || !mark) return false;
  // The start grace: see READ_START_GRACE_MS in store.ts. Until every memory-service sends
  // `running`, READ_ACTIVE_MS stands in for it (see OnboardingReadSchema in contract.ts).
  const markWindowMs =
    read.running === false ? READ_START_GRACE_MS : READ_ACTIVE_MS;
  return (
    at - mark.at < markWindowMs &&
    read.rows.some(
      (r) => r.state === "queued" && (!mark.webOnly || r.source === "website"),
    )
  );
}

/** readLive for the brand's last read answer, with this tab's mark. */
export const readUnderWay = (
  ws: string,
  read: ReadAnswer | undefined,
  at: number,
): boolean => readLive(read, readMarkOf(ws), at);

/** useRead's refetchInterval: POLL_MS while the read is under way (readUnderWay), else off. */
export const readPollMs =
  (ws: string | null) =>
  (q: {
    state: { data?: ReadAnswer | undefined; dataUpdatedAt: number };
  }): number | false =>
    ws && readUnderWay(ws, q.state.data, q.state.dataUpdatedAt)
      ? POLL_MS
      : false;

const settled = (r: ReadRow | undefined): boolean =>
  r !== undefined && r.state !== "running" && r.state !== "queued";

/** Polls every 4 s while the read is under way (readLive). */
export function useRead() {
  const ws = useWs();
  const qc = useQueryClient();
  return useQuery({
    queryKey: qk.read(ws ?? ""),
    queryFn: async ({ signal }) => {
      const id = need(ws);
      const read = await api.getRead(id, signal);
      // Keeps watching through the gaps between steps, and a read another tab started. Needed
      // while `running` is optional (see OnboardingReadSchema in contract.ts).
      if (read.rows.some((r) => r.state === "running")) markReadActive(id);
      // The website source builds the kit. Once it settles, a kit still cached as building
      // (its own polling may have hit KIT_POLL_MS) is stale: fetch it again.
      const kit = qc.getQueryData<{ status: KitStatus }>(qk.kit(id));
      if (
        kit?.status === "building" &&
        settled(read.rows.find((r) => r.source === "website"))
      )
        void qc.invalidateQueries({ queryKey: qk.kit(id) });
      return read;
    },
    enabled: !!ws,
    refetchInterval: readPollMs(ws),
  });
}

/** True while the brand read is under way, as of useRead's last answer. */
export function useReadUnderWay(read: {
  data: OnboardingRead | undefined;
  dataUpdatedAt: number;
}): boolean {
  const ws = useWs();
  return ws !== null && readUnderWay(ws, read.data, read.dataUpdatedAt);
}

const busyRun = (r: CompetitorRun): boolean =>
  r.state === "queued" || r.state === "running";

export function useCompetitors() {
  const ws = useWs();
  return useQuery({
    queryKey: qk.competitors(ws ?? ""),
    queryFn: ({ signal }) => api.listCompetitors(need(ws), signal),
    enabled: !!ws,
    refetchInterval: (q) =>
      q.state.data?.items.some(busyRun) ? POLL_MS : false,
  });
}

/**
 * How often the import list is read while every open import has stalled. A stalled import waits
 * up to 36 h for a repeat paste or the sweep, so it is not read every 4 s.
 */
export const STALLED_POLL_MS = 60_000;

/**
 * useImports' refetchInterval: POLL_MS while an open (queued or running) import is on its way,
 * STALLED_POLL_MS while every open import has stalled, else off.
 */
export const importsPollMs = (q: {
  state: { data?: Pick<SiteImports, "items"> | undefined };
}): number | false => {
  const open = q.state.data?.items.filter(importOpen) ?? [];
  if (open.length === 0) return false;
  return open.some((i) => !i.stalled) ? POLL_MS : STALLED_POLL_MS;
};

/**
 * Every import of the brand (GET /imports). Polls every 4 s while one is on its way, once a
 * minute while every open one has stalled; when one finishes, the brand's lists refresh so its
 * file shows. Set-up passes its brand as `pinned`.
 */
export function useImports(pinned?: string) {
  const live = useWs();
  const ws = pinned ?? live;
  const qc = useQueryClient();
  return useQuery({
    queryKey: qk.imports(ws ?? ""),
    queryFn: async ({ signal }) => {
      const id = need(ws);
      const before = qc.getQueryData<SiteImports>(qk.imports(id));
      const next = await api.listImports(id, signal);
      if (importFinished(before?.items, next.items))
        void qc.invalidateQueries({
          queryKey: qk.all(id),
          predicate: (q) => q.queryKey[2] !== "imports",
        });
      return next;
    },
    enabled: !!ws,
    refetchInterval: importsPollMs,
  });
}

// ---- what a chat receives now ----

/** What a chat starting now receives, for the whole Warehouse (null) or one folder. */
export function useNow(folderId: string | null, enabled = true) {
  const ws = useWs();
  return useQuery({
    queryKey: qk.now(ws ?? "", folderId),
    queryFn: ({ signal }) => api.getNow(need(ws), folderId, signal),
    enabled: !!ws && enabled,
  });
}

// ---- writes ----

/** Reads that only decorate a screen: a write refreshes them but never waits for them. */
const SIDE_READS: ReadonlySet<unknown> = new Set(["now", "board-pics"]);

/**
 * A write for the active brand. On success every query of that brand refreshes; that is simple
 * and the lists are small. `fn` gets the brand id first. `pinned` binds the write to one brand:
 * a set-up step passes its own, so a brand switch in the middle gets 409 workspace_changed
 * instead of a write (or a charge) on the brand now active.
 */
export function useWhMutation<TArgs, TOut>(
  fn: (ws: string, args: TArgs) => Promise<TOut>,
  pinned?: string,
) {
  const live = useWs();
  const ws = pinned ?? live;
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (args: TArgs) => fn(need(ws), args),
    onSuccess: () => {
      if (!ws) return undefined;
      const isSide = (q: { queryKey: readonly unknown[] }): boolean =>
        SIDE_READS.has(q.queryKey[2]);
      void qc.invalidateQueries({ queryKey: qk.all(ws), predicate: isSide });
      return qc.invalidateQueries({
        queryKey: qk.all(ws),
        predicate: (q) => !isSide(q),
      });
    },
  });
}

export const useCreateFolder = () => useWhMutation(api.createFolder);
export const useUpdateFolder = () =>
  useWhMutation(
    (ws, a: { id: string; input: Parameters<typeof api.updateFolder>[2] }) =>
      api.updateFolder(ws, a.id, a.input),
  );
export const useDeleteFolder = () =>
  useWhMutation((ws, id: string) => api.deleteFolder(ws, id));
export const useUpdateRef = () =>
  useWhMutation(
    (ws, a: { id: string; input: Parameters<typeof api.updateRef>[2] }) =>
      api.updateRef(ws, a.id, a.input),
  );
export const useDeleteRef = () =>
  useWhMutation((ws, id: string) => api.deleteRef(ws, id));
/** Set-up passes its brand as `pinned`, so a brand switch mid-save meets 409, not the other brand. */
export const useCreateDoc = (pinned?: string) =>
  useWhMutation(api.createDoc, pinned);
export const useUpdateDoc = () =>
  useWhMutation(
    (ws, a: { id: string; input: Parameters<typeof api.updateDoc>[2] }) =>
      api.updateDoc(ws, a.id, a.input),
  );
export const useSaveDocVersion = () =>
  useWhMutation(
    (ws, a: { id: string; input: Parameters<typeof api.saveDocVersion>[2] }) =>
      api.saveDocVersion(ws, a.id, a.input),
  );
export const useDeleteDoc = () =>
  useWhMutation((ws, id: string) => api.deleteDoc(ws, id));
export const useRestore = () => useWhMutation(api.restore);
/** The server refused a start because the brand's read or kit build already runs (409). */
export const readAlreadyRunning = (e: unknown): boolean =>
  api.isApiError(e) &&
  e.status === 409 &&
  (e.code === "kit_building" || e.code === "read_running");

/**
 * Watches a read this tab started (`webOnly` when it started without research) or found running
 * (keeps the last mark's `webOnly`): marks it, and restarts the kit's polling clock.
 */
function watchRead(ws: string, webOnly?: boolean): void {
  markReadActive(ws, Date.now(), webOnly);
  kitBuildingSince.delete(ws);
}

/**
 * Starts the brand read; a start, or a read already running (readAlreadyRunning), is watched.
 * Set-up passes its brand as `pinned`: a read is charged, so it never follows a brand switch.
 */
export function useStartRead(pinned?: string) {
  const qc = useQueryClient();
  return useWhMutation(async (ws, input: StartReadInput) => {
    try {
      const started = await api.startRead(ws, input);
      watchRead(ws, started.research === null);
      return started;
    } catch (e) {
      if (readAlreadyRunning(e)) {
        watchRead(ws);
        // A refusal refetches nothing, so fetch the read and kit: their polling starts again.
        void qc.invalidateQueries({ queryKey: qk.read(ws) });
        void qc.invalidateQueries({ queryKey: qk.kit(ws) });
      }
      throw e;
    }
  }, pinned);
}
export const useAddCompetitor = () => useWhMutation(api.addCompetitor);
/** Paste a link; a link set-up retries passes its brand as `pinned`. */
export const usePasteLink = (pinned?: string) =>
  useWhMutation(api.pasteLink, pinned);
