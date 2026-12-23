import { z } from "zod";
import {
  CompetitorRunSchema,
  DocSchema,
  ErrorEnvelopeSchema,
  FolderSchema,
  KitViewSchema,
  MeSchema,
  NowSchema,
  OnboardingReadSchema,
  OnboardingStartSchema,
  PasteLinkSchema,
  RefItemSchema,
  RefPreviewsSchema,
  RuleItemSchema,
  SearchHitSchema,
  SiteImportsSchema,
  TrashItemSchema,
  UploadTicketSchema,
  WorkspaceSchema,
  listSchema,
  type AddCompetitorInput,
  type CompetitorRun,
  type CreateDocInput,
  type CreateFolderInput,
  type Doc,
  type Folder,
  type ItemType,
  type KitView,
  type ListPage,
  type Me,
  type Now,
  type OnboardingRead,
  type OnboardingStart,
  type PasteLink,
  type PasteLinkInput,
  type RefItem,
  type RefPreviews,
  type RestoreInput,
  type RuleItem,
  type SaveDocVersionInput,
  type SearchHit,
  type SiteImports,
  type StartReadInput,
  type StartUploadInput,
  type TrashItem,
  type UpdateDocInput,
  type UpdateFolderInput,
  type UpdateRefInput,
  type UploadTicket,
  type Workspace,
} from "./contract";

// One typed call per Warehouse endpoint. Every call goes through the BFF at /api/wh/<path>
// (same origin, Clerk cookie) and names the brand it was made for in x-wh-workspace-id, so a
// tab left open on another brand gets 409 workspace_changed instead of the wrong data.

/** A refused or failed call. `code` is the envelope's code, or one of the client codes below. */
export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details: Readonly<Record<string, unknown>> | undefined;

  constructor(
    status: number,
    code: string,
    message: string,
    details?: Readonly<Record<string, unknown>>,
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export const isApiError = (e: unknown): e is ApiError => e instanceof ApiError;

/** Client-side codes: the body was not the envelope, or not the shape the contract says. */
export const BAD_RESPONSE = "bad_response";

export const WORKSPACE_HEADER = "x-wh-workspace-id";
export const WH_BASE = "/api/wh";

export type Method = "GET" | "POST" | "PATCH" | "DELETE";

/** The query keys the BFF forwards; anything else is dropped there too. */
export const QUERY_KEYS = [
  "parentId",
  "cursor",
  "q",
  "type",
  "limit",
  "folderId",
  "app",
] as const;
export type QueryKey = (typeof QUERY_KEYS)[number];
export type Query = Partial<
  Record<QueryKey, string | number | null | undefined>
>;

export interface CallOptions {
  method?: Method;
  query?: Query;
  body?: unknown;
  signal?: AbortSignal;
}

function queryString(query: Query | undefined): string {
  if (!query) return "";
  const p = new URLSearchParams();
  for (const k of QUERY_KEYS) {
    const v = query[k];
    if (v !== undefined && v !== null && v !== "") p.set(k, String(v));
  }
  const s = p.toString();
  return s ? `?${s}` : "";
}

/** Joins path pieces, each URL-encoded, so an id can never add a segment. */
export const pathOf = (...parts: readonly string[]): string =>
  parts.map((p) => encodeURIComponent(p)).join("/");

async function errorFrom(res: Response): Promise<ApiError> {
  const text = await res.text().catch(() => "");
  let parsed: unknown = null;
  try {
    parsed = text ? JSON.parse(text) : null;
  } catch {
    parsed = null;
  }
  const env = ErrorEnvelopeSchema.safeParse(parsed);
  if (env.success)
    return new ApiError(
      res.status,
      env.data.error.code,
      env.data.error.message,
      env.data.error.details,
    );
  return new ApiError(
    res.status,
    BAD_RESPONSE,
    res.statusText || "Request failed",
  );
}

/**
 * Calls a same-origin JSON route and checks the answer against `schema`. Used for /api/wh and for
 * the BFF's own routes (/api/me, /api/orgs, /api/people, /api/mcp).
 */
export async function callJson<T extends z.ZodType>(
  url: string,
  schema: T,
  opts: CallOptions & { workspaceId?: string | null } = {},
): Promise<z.output<T>> {
  const headers: Record<string, string> = { accept: "application/json" };
  if (opts.workspaceId) headers[WORKSPACE_HEADER] = opts.workspaceId;
  if (opts.body !== undefined) headers["content-type"] = "application/json";
  const res = await fetch(`${url}${queryString(opts.query)}`, {
    method: opts.method ?? "GET",
    headers,
    body: opts.body === undefined ? undefined : JSON.stringify(opts.body),
    credentials: "same-origin",
    cache: "no-store",
    signal: opts.signal,
  });
  if (!res.ok) throw await errorFrom(res);
  const text = res.status === 204 ? "" : await res.text();
  let data: unknown = undefined;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      throw new ApiError(res.status, BAD_RESPONSE, "The answer was not JSON.");
    }
  }
  const out = schema.safeParse(data);
  if (!out.success)
    throw new ApiError(
      res.status,
      BAD_RESPONSE,
      "The answer had an unexpected shape.",
    );
  return out.data;
}

/** One /api/wh call for the brand `ws`. */
export const wh = <T extends z.ZodType>(
  ws: string,
  path: string,
  schema: T,
  opts: CallOptions = {},
) => callJson(`${WH_BASE}/${path}`, schema, { ...opts, workspaceId: ws });

const FolderList = listSchema(FolderSchema);
const RefList = listSchema(RefItemSchema);
const DocList = listSchema(DocSchema);
const RuleList = listSchema(RuleItemSchema);
const HitList = listSchema(SearchHitSchema);
const TrashList = listSchema(TrashItemSchema);
const CompetitorList = listSchema(CompetitorRunSchema);
/** DELETE and restore answer 204 or a small JSON body; either is fine. */
const Done = z.unknown().transform((): void => undefined);

// ---- The BFF's own routes ----

/** GET /api/me (B owns the route). */
export const getMe = (signal?: AbortSignal): Promise<Me> =>
  callJson("/api/me", MeSchema, { signal });

/** POST /api/sync: the pro-backend users row, once per session. */
export const syncUser = (): Promise<void> =>
  callJson("/api/sync", Done, { method: "POST" });

// ---- /api/wh: memory-service /memory/site/v1 ----

export const getWorkspace = (
  ws: string,
  signal?: AbortSignal,
): Promise<Workspace> => wh(ws, "workspace", WorkspaceSchema, { signal });

export const listFolders = (
  ws: string,
  q: { parentId?: string | null; cursor?: string | null } = {},
  signal?: AbortSignal,
): Promise<ListPage<Folder>> =>
  wh(ws, "folders", FolderList, { query: q, signal });

export const createFolder = (
  ws: string,
  input: CreateFolderInput,
): Promise<Folder> =>
  wh(ws, "folders", FolderSchema, { method: "POST", body: input });

export const updateFolder = (
  ws: string,
  id: string,
  input: UpdateFolderInput,
): Promise<Folder> =>
  wh(ws, pathOf("folders", id), FolderSchema, { method: "PATCH", body: input });

export const deleteFolder = (ws: string, id: string): Promise<void> =>
  wh(ws, pathOf("folders", id), Done, { method: "DELETE" });

export const listFolderRefs = (
  ws: string,
  folderId: string,
  cursor?: string | null,
  signal?: AbortSignal,
): Promise<ListPage<RefItem>> =>
  wh(ws, pathOf("folders", folderId, "refs"), RefList, {
    query: { cursor },
    signal,
  });

export const listFolderDocs = (
  ws: string,
  folderId: string,
  cursor?: string | null,
  signal?: AbortSignal,
): Promise<ListPage<Doc>> =>
  wh(ws, pathOf("folders", folderId, "docs"), DocList, {
    query: { cursor },
    signal,
  });

/** Step 1 of an upload: a signed PUT for the bytes. */
export const startUpload = (
  ws: string,
  input: StartUploadInput,
): Promise<UploadTicket> =>
  wh(ws, "refs/uploads", UploadTicketSchema, { method: "POST", body: input });

/** Step 3 of an upload, after the PUT: the ref exists from here. */
export const completeUpload = (
  ws: string,
  uploadId: string,
): Promise<RefItem> =>
  wh(ws, pathOf("refs", "uploads", uploadId, "complete"), RefItemSchema, {
    method: "POST",
    body: {},
  });

/**
 * Step 2 of an upload: the bytes go straight to storage with the ticket's headers. Not through
 * the BFF, so it carries no cookie and no token.
 */
export async function putUpload(
  ticket: UploadTicket,
  file: Blob,
  signal?: AbortSignal,
): Promise<void> {
  const res = await fetch(ticket.url, {
    method: "PUT",
    headers: ticket.headers,
    body: file,
    credentials: "omit",
    redirect: "error",
    signal,
  });
  if (!res.ok)
    throw new ApiError(res.status, "upload_failed", "The file did not upload.");
}

export const getRef = (
  ws: string,
  id: string,
  signal?: AbortSignal,
): Promise<RefItem> => wh(ws, pathOf("refs", id), RefItemSchema, { signal });

export const updateRef = (
  ws: string,
  id: string,
  input: UpdateRefInput,
): Promise<RefItem> =>
  wh(ws, pathOf("refs", id), RefItemSchema, { method: "PATCH", body: input });

export const deleteRef = (ws: string, id: string): Promise<void> =>
  wh(ws, pathOf("refs", id), Done, { method: "DELETE" });

/** Signed preview URLs for up to 50 refs. A read, sent as POST for the id list. */
export const MAX_PREVIEW_IDS = 50;
export function refPreviews(
  ws: string,
  refIds: readonly string[],
  signal?: AbortSignal,
): Promise<RefPreviews> {
  if (refIds.length > MAX_PREVIEW_IDS) {
    return Promise.reject(
      new ApiError(
        400,
        "invalid_input",
        `At most ${MAX_PREVIEW_IDS} ids at a time.`,
      ),
    );
  }
  return wh(ws, "refs/previews", RefPreviewsSchema, {
    method: "POST",
    body: { refIds },
    signal,
  });
}

export const createDoc = (ws: string, input: CreateDocInput): Promise<Doc> =>
  wh(ws, "docs", DocSchema, { method: "POST", body: input });

export const getDoc = (
  ws: string,
  id: string,
  signal?: AbortSignal,
): Promise<Doc> => wh(ws, pathOf("docs", id), DocSchema, { signal });

export const updateDoc = (
  ws: string,
  id: string,
  input: UpdateDocInput,
): Promise<Doc> =>
  wh(ws, pathOf("docs", id), DocSchema, { method: "PATCH", body: input });

export const deleteDoc = (ws: string, id: string): Promise<void> =>
  wh(ws, pathOf("docs", id), Done, { method: "DELETE" });

/** A new body; 409 conflict with details.current when someone saved first. */
export const saveDocVersion = (
  ws: string,
  id: string,
  input: SaveDocVersionInput,
): Promise<Doc> =>
  wh(ws, pathOf("docs", id, "versions"), DocSchema, {
    method: "POST",
    body: input,
  });

export const listRules = (
  ws: string,
  cursor?: string | null,
  signal?: AbortSignal,
): Promise<ListPage<RuleItem>> =>
  wh(ws, "rules", RuleList, { query: { cursor }, signal });

export const search = (
  ws: string,
  q: string,
  cursor?: string | null,
  signal?: AbortSignal,
): Promise<ListPage<SearchHit>> =>
  wh(ws, "search", HitList, { query: { q, cursor }, signal });

export const listTrash = (
  ws: string,
  type: ItemType,
  cursor?: string | null,
  signal?: AbortSignal,
): Promise<ListPage<TrashItem>> =>
  wh(ws, "trash", TrashList, { query: { type, cursor }, signal });

/** 409 folder_in_trash when the parent folder is still in the trash. */
export const restore = (ws: string, input: RestoreInput): Promise<void> =>
  wh(ws, "trash/restore", Done, { method: "POST", body: input });

export const getKit = (ws: string, signal?: AbortSignal): Promise<KitView> =>
  wh(ws, "kit", KitViewSchema, { signal });

/**
 * What a chat starting now receives, for the whole Warehouse (null) or one folder. Read only for
 * every member; 503 memory_unavailable when the service cannot build it.
 */
export const getNow = (
  ws: string,
  folderId: string | null,
  signal?: AbortSignal,
): Promise<Now> => wh(ws, "now", NowSchema, { query: { folderId }, signal });

/** Starts the brand read (kit and research). 402 insufficient_credits before anything starts. */
export const startRead = (
  ws: string,
  input: StartReadInput,
): Promise<OnboardingStart> =>
  wh(ws, "onboarding/read", OnboardingStartSchema, {
    method: "POST",
    body: input,
  });

export const getRead = (
  ws: string,
  signal?: AbortSignal,
): Promise<OnboardingRead> =>
  wh(ws, "onboarding/read", OnboardingReadSchema, { signal });

export const addCompetitor = (
  ws: string,
  input: AddCompetitorInput,
): Promise<CompetitorRun> =>
  wh(ws, "competitors", CompetitorRunSchema, { method: "POST", body: input });

export const listCompetitors = (
  ws: string,
  signal?: AbortSignal,
): Promise<ListPage<CompetitorRun>> =>
  wh(ws, "competitors", CompetitorList, { signal });

/**
 * Paste a link: the server fetches a PDF or an image as a ref (importing, or already_saved), and
 * keeps any other link as a link note (link). 422 cap_reached when the brand or its import queue
 * is full.
 */
export const pasteLink = (
  ws: string,
  input: PasteLinkInput,
): Promise<PasteLink> =>
  wh(ws, "links", PasteLinkSchema, { method: "POST", body: input });

/** Every import of the brand: each one not done, and each done in the last hour (at most 50). */
export const listImports = (
  ws: string,
  signal?: AbortSignal,
): Promise<SiteImports> => wh(ws, "imports", SiteImportsSchema, { signal });
