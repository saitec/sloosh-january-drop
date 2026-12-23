import { z } from "zod";

// The Warehouse site wire contract (PLAN 3.0). It mirrors memory-service
// apps/memory-service/src/routes/site/dto.ts field for field; change both together.
// The request bodies at the end follow u1 §8 and the plan's endpoint list.

export const SITE_ERROR_CODES = [
  "site_disabled",
  "forbidden_origin",
  "not_enabled",
  "read_only",
  "owner_only",
  "unknown_role",
  "insufficient_credits",
  "not_found",
  "conflict",
  "read_running",
  "wall_folder",
  "folder_in_trash",
  "rate_limited",
  "invalid_input",
  "unauthorized",
  "workspace_changed",
  "too_large",
  "internal",
] as const;
export type SiteErrorCode = (typeof SITE_ERROR_CODES)[number];

export const SITE_ERROR_STATUS = {
  site_disabled: 503,
  forbidden_origin: 403,
  not_enabled: 403,
  read_only: 403,
  owner_only: 403,
  unknown_role: 403,
  insufficient_credits: 402,
  not_found: 404,
  conflict: 409,
  read_running: 409,
  wall_folder: 409,
  folder_in_trash: 409,
  rate_limited: 429,
  invalid_input: 400,
  unauthorized: 401,
  workspace_changed: 409,
  too_large: 413,
  internal: 500,
} as const satisfies Record<SiteErrorCode, number>;

/** Service refusals the site passes through with their own code and status. */
export const SITE_PASSTHROUGH_STATUS = {
  cap_reached: 422,
  page_not_rendered: 422,
  rights_forbidden: 403,
  not_approved: 403,
  voice_already_approved: 409,
  memory_unavailable: 503,
} as const;
export type SitePassthroughCode = keyof typeof SITE_PASSTHROUGH_STATUS;

export const isSiteErrorCode = (code: string): code is SiteErrorCode =>
  (SITE_ERROR_CODES as readonly string[]).includes(code);

export const ErrorEnvelopeSchema = z.object({
  error: z.object({
    code: z.string(),
    message: z.string(),
    details: z.record(z.string(), z.unknown()).optional(),
  }),
});
export type ErrorEnvelope = z.infer<typeof ErrorEnvelopeSchema>;

export const InvalidInputIssueSchema = z.object({
  path: z.string(),
  message: z.string(),
});
export type InvalidInputIssue = z.infer<typeof InvalidInputIssueSchema>;

export const listSchema = <T extends z.ZodType>(item: T) =>
  z.object({ items: z.array(item), nextCursor: z.string().nullable() });

export interface ListPage<T> {
  items: T[];
  nextCursor: string | null;
}

const id = z.string().min(1);
const isoTime = z.string().min(1);
const count = z.number().int().nonnegative();
const tags = z.array(z.string());

// memory-service src/schemas/memory_v2.ts
export const FOLDER_USAGES = ["chats", "search"] as const;
export type FolderUsage = (typeof FOLDER_USAGES)[number];
export const REF_MEDIA_TYPES = [
  "image",
  "pdf",
  "text",
  "voice",
  "audio",
  "video",
  "file",
] as const;
export type RefMediaType = (typeof REF_MEDIA_TYPES)[number];
export const REF_ROLES = ["good", "bad", "reference"] as const;
export type RefRole = (typeof REF_ROLES)[number];
export const REF_APPROVALS = ["pending", "approved", "rejected"] as const;
export type RefApproval = (typeof REF_APPROVALS)[number];
export const AI_USES = ["allowed", "forbidden", "unknown"] as const;
export type AiUse = (typeof AI_USES)[number];
/** memory-service src/services/site_wall.ts (the plan's slot list). */
export const WALL_SLOTS = [
  "brandKit",
  "media",
  "mediaImages",
  "mediaVideos",
  "ads",
  "competitors",
  "reviews",
  "moodboards",
  "rules",
] as const;
export type WallSlot = (typeof WALL_SLOTS)[number];

export const SITE_ROLES = ["owner", "member"] as const;
export type SiteRole = (typeof SITE_ROLES)[number];

/**
 * reviews is optional: a read-only org's wall made before the slot, or a brand
 * at the folder cap, has no such folder (memory-service routes/site/dto.ts).
 */
export const WallSchema = z.object({
  brandKit: id,
  media: id,
  mediaImages: id,
  mediaVideos: id,
  ads: id,
  competitors: id,
  reviews: id.optional(),
  moodboards: id,
  rules: id,
});

export const WorkspaceSchema = z.object({
  workspaceId: id,
  role: z.enum(SITE_ROLES),
  setupDone: z.boolean(),
  wall: WallSchema,
});
export type Workspace = z.infer<typeof WorkspaceSchema>;

export const FolderSchema = z.object({
  id,
  name: z.string(),
  parentId: id.nullable(),
  usage: z.enum(FOLDER_USAGES).nullable(),
  effectiveUsage: z.enum(FOLDER_USAGES),
  counts: z.object({ refs: count, docs: count, folders: count }),
  wallSlot: z.enum(WALL_SLOTS).nullable(),
});
export type Folder = z.infer<typeof FolderSchema>;

export const RefItemSchema = z.object({
  id,
  folderId: id.nullable(),
  title: z.string().nullable(),
  mediaType: z.enum(REF_MEDIA_TYPES),
  mime: z.string().nullable(),
  size: count.nullable(),
  approval: z.enum(REF_APPROVALS),
  role: z.enum(REF_ROLES),
  tags,
  /** rights.aiUse; a site No AI use mark sets it to forbidden and its clear back to unknown. */
  aiUse: z.enum(AI_USES),
  /** The brand marked it No AI use: a `no-ai` tag or aiUse forbidden. No AI reads it. */
  noAi: z.boolean(),
  previewUrl: z.string().nullable(),
  createdAt: isoTime,
  createdBy: z.string(),
  revision: z.number().int(),
});
export type RefItem = z.infer<typeof RefItemSchema>;

export const SITE_DOC_KINDS = ["rule", "note"] as const;
export type SiteDocKind = (typeof SITE_DOC_KINDS)[number];
/** The tag that marks a rule as "Read this first"; it protects nothing. */
export const READ_FIRST_TAG = "read-first";
/** The tag of the brand's DESIGN.md, which each read writes (memory_v2.ts DESIGN_MD_TAG). */
export const DESIGN_MD_TAG = "design-md";

export const DocSchema = z.object({
  id,
  kind: z.enum(SITE_DOC_KINDS),
  title: z.string().nullable(),
  description: z.string().nullable(),
  /** The version the description was written for. */
  descriptionVersion: z.number().int().min(1).nullable(),
  /** The description was written for another version than the one shown. */
  descriptionStale: z.boolean(),
  body: z.string(),
  version: z.number().int().min(1),
  folderId: id.nullable(),
  tags,
  readFirst: z.boolean(),
  /** The brand marked it No AI use (a `no-ai` tag). No AI reads it. */
  noAi: z.boolean(),
  /**
   * Only an owner saves a version of it, moves it or deletes it. Optional, unlike dto.ts, until
   * every memory-service sends it; absent, the site treats DESIGN.md as protected (itemOfDoc).
   * Follow-up: make both fields required once shopos-backend-ts#3279 is live on prod.
   */
  protected: z.boolean().optional(),
  /** The older version the AI still reads; null when the AI reads `version`. */
  servedVersion: z.number().int().min(1).nullable().optional(),
  updatedAt: isoTime,
});
export type Doc = z.infer<typeof DocSchema>;

export const RuleItemSchema = DocSchema.extend({
  folderPath: z.array(z.string()),
});
export type RuleItem = z.infer<typeof RuleItemSchema>;

export const UploadTicketSchema = z.object({
  uploadId: id,
  url: z.string().min(1),
  headers: z.record(z.string(), z.string()),
  expiresAt: isoTime,
});
export type UploadTicket = z.infer<typeof UploadTicketSchema>;

export const ITEM_TYPES = ["ref", "doc", "folder"] as const;
export type ItemType = (typeof ITEM_TYPES)[number];

export const SearchHitSchema = z.object({
  kind: z.enum(ITEM_TYPES),
  id,
  folderId: id.nullable(),
  title: z.string().nullable(),
  snippet: z.string(),
  page: z.number().int().min(1).nullable(),
  previewUrl: z.string().nullable(),
});
export type SearchHit = z.infer<typeof SearchHitSchema>;

export const TrashItemSchema = z.object({
  type: z.enum(ITEM_TYPES),
  id,
  title: z.string().nullable(),
  deletedAt: isoTime,
  deletedBy: z.string().nullable(),
  folderId: id.nullable(),
  folderName: z.string().nullable(),
  folderLive: z.boolean(),
});
export type TrashItem = z.infer<typeof TrashItemSchema>;

const imageUrl = z.object({ url: z.string(), name: z.string().nullable() });

export const KIT_STATUSES = ["none", "building", "ready", "failed"] as const;
export type KitStatus = (typeof KIT_STATUSES)[number];

/** memory-service src/lib/site_shots.ts. */
export const SITE_SHOT_DEVICES = ["desktop", "phone"] as const;
export type SiteShotDevice = (typeof SITE_SHOT_DEVICES)[number];

/** One first-screen picture of a page of the brand's site, filed in Brand kit's Website folder. */
export const SitePageSchema = z.object({
  refId: id,
  /** The page's place in the read, from 1; a page's desktop and phone pictures share it. */
  page: z.number().int().min(1),
  label: z.string(),
  url: z.string(),
  device: z.enum(SITE_SHOT_DEVICES),
  previewUrl: z.string().nullable(),
});
export type SitePage = z.infer<typeof SitePageSchema>;

export const KitViewSchema = z.object({
  status: z.enum(KIT_STATUSES),
  name: z.string().nullable(),
  overview: z.string().nullable(),
  tagline: z.string().nullable(),
  voice: z.array(z.object({ voice: z.string(), intensity: z.string() })),
  tone: z.array(z.string()),
  writingStyles: z.array(
    z.object({ type: z.string(), title: z.string(), tones: tags }),
  ),
  vocabulary: z.object({ preferred: tags, forbidden: tags }).nullable(),
  palette: z.array(
    z.object({
      hex: z.string(),
      name: z.string().nullable(),
      group: z.enum(["primary", "secondary", "other"]),
    }),
  ),
  fonts: z.array(
    z.object({
      family: z.string().nullable(),
      weight: z.string().nullable(),
      size: z.string().nullable(),
      fileUrl: z.string().nullable(),
    }),
  ),
  logos: z.array(z.object({ url: z.string(), colors: tags })),
  characters: z.array(imageUrl),
  poses: z.array(imageUrl),
  scenes: z.array(imageUrl),
  siteImages: z.array(z.string()),
  /**
   * The newest read's page pictures, by page, desktop first. Absent when they could not be
   * read; empty before the first read files any.
   */
  sitePages: z.array(SitePageSchema).optional(),
});
export type KitView = z.infer<typeof KitViewSchema>;

/** Where an item stands in what a chat receives. The site shows each one in its own words. */
export const NOW_STATES = [
  "always_read",
  "read_full",
  "read_when_needed",
  "must_open",
  "left_out",
  "not_sent_search_only",
  "not_sent_no_ai",
  "protected_search_only",
] as const;
export type NowState = (typeof NOW_STATES)[number];

/** The chat apps the site previews: ChatGPT reads with the index profile, Claude in full. */
export const NOW_APPS = ["chatgpt", "claude"] as const;
export type NowApp = (typeof NOW_APPS)[number];

/** One working-set item as a chat starting now receives it, or why it does not. */
export const NowItemSchema = z.object({
  type: z.enum(["doc", "ref"]),
  id,
  title: z.string().nullable(),
  state: z.enum(NOW_STATES),
  bytes: count.nullable(),
  /** For a card, only the text the chat gets: null when there was no room for it. */
  about: z.string().nullable(),
  /** The first words of the file; set only when `about` is null. */
  starts: z.string().nullable(),
  aboutStale: z.boolean(),
  protected: z.boolean(),
  noAi: z.boolean(),
});
export type NowItem = z.infer<typeof NowItemSchema>;

/** GET /now: what a ChatGPT chat gets at the start, measured in characters. */
export const NowSchema = z.object({
  items: z.array(NowItemSchema),
  budget: z.object({
    used: count,
    total: count,
    fixed: count,
    full: count,
    cards: count,
    free: count,
  }),
  kitCut: z.boolean(),
  flags: z.object({
    protectedInSearchOnly: z.boolean(),
    notSentCut: z.boolean(),
  }),
});
export type Now = z.infer<typeof NowSchema>;

/** GET /now/input: the exact text memory_preflight returns to that app. */
export const NowInputSchema = z.object({
  app: z.enum(NOW_APPS),
  text: z.string(),
  chars: count,
  bytes: count,
  snapshotId: id.nullable(),
});
export type NowInput = z.infer<typeof NowInputSchema>;

export const READ_SOURCES = [
  "website",
  "instagram",
  "youtube",
  "meta_ads",
] as const;
export type ReadSource = (typeof READ_SOURCES)[number];
export const READ_STATES = [
  "queued",
  "running",
  "done",
  "failed",
  "skipped",
] as const;
export type ReadState = (typeof READ_STATES)[number];

export const ReadRowSchema = z.object({
  source: z.enum(READ_SOURCES),
  state: z.enum(READ_STATES),
  counts: z.record(z.string(), count),
  notSeen: z.array(z.string()),
});
export type ReadRow = z.infer<typeof ReadRowSchema>;

// ---- The BFF's own routes (not memory-service) ----

/** GET /api/me: who is signed in, the orgs they can open, and the active one. */
export const MeSchema = z.object({
  userId: id,
  email: z.string().nullable(),
  isStaff: z.boolean(),
  activeOrgId: z.string().nullable(),
  orgs: z.array(
    z.object({
      id,
      name: z.string(),
      role: z.enum(SITE_ROLES),
      setupDone: z.boolean(),
    }),
  ),
});
export type Me = z.infer<typeof MeSchema>;

// ---- Responses beyond the plain DTOs ----

/** POST /refs/previews: one entry per asked id; a missing or hidden id has a null url. */
export const RefPreviewsSchema = z.object({
  items: z.array(z.object({ id, previewUrl: z.string().nullable() })),
});
export type RefPreviews = z.infer<typeof RefPreviewsSchema>;

/** POST /onboarding/read. */
export const OnboardingStartSchema = z.object({
  kit: z.object({ status: z.enum(KIT_STATUSES) }),
  research: z
    .object({ key: z.string(), quoteCredits: z.number().nonnegative() })
    .nullable(),
});
export type OnboardingStart = z.infer<typeof OnboardingStartSchema>;

/**
 * GET /onboarding/read. `running` is true while the brand's latest own run is running or its kit
 * is building. Optional, unlike dto.ts, until every memory-service sends it; absent, the site
 * keeps its own mark rule. Follow-up: make it required and drop the READ_ACTIVE_MS fallback in
 * readLive once shopos-backend-ts#3245 is live on prod.
 */
export const OnboardingReadSchema = z.object({
  rows: z.array(ReadRowSchema),
  running: z.boolean().optional(),
});
export type OnboardingRead = z.infer<typeof OnboardingReadSchema>;

export const CompetitorRunSchema = z.object({
  name: z.string(),
  folderId: id.nullable(),
  state: z.enum(READ_STATES),
  rows: z.array(ReadRowSchema),
});
export type CompetitorRun = z.infer<typeof CompetitorRunSchema>;

// ---- Imports and Paste a link (memory_v2.ts REF_IMPORT_*, dto.ts SiteImportSchema) ----

export const REF_IMPORT_STATUSES = [
  "queued",
  "running",
  "done",
  "failed",
] as const;
export type RefImportStatus = (typeof REF_IMPORT_STATUSES)[number];
export const REF_IMPORT_MEDIA_TYPES = [
  "image",
  "pdf",
  "text",
  "audio",
  "video",
  "file",
] as const;
export type RefImportMediaType = (typeof REF_IMPORT_MEDIA_TYPES)[number];
/** Why an import failed. The server never sends its reason text; the site words each code. */
export const REF_IMPORT_REASON_CODES = [
  "not_expected_type",
  "too_large",
  "too_slow",
  "link_refused",
  "link_status",
  "link_unreachable",
  "too_many_redirects",
  "unreadable_file",
  "cap_reached",
  "folder_gone",
  "writes_disabled",
  "upload_failed",
  "start_failed",
  "expired",
  "internal",
] as const;
export type RefImportReasonCode = (typeof REF_IMPORT_REASON_CODES)[number];

/**
 * GET /imports: one file the brand imports by link. reasonCode is set when status is failed; the
 * site words each code itself. stalled: a repeat paste of the link starts it again.
 */
export const SiteImportSchema = z.object({
  id,
  status: z.enum(REF_IMPORT_STATUSES),
  stalled: z.boolean(),
  mediaType: z.enum(REF_IMPORT_MEDIA_TYPES),
  title: z.string().nullable(),
  folderId: id.nullable(),
  refId: id.nullable(),
  reasonCode: z.enum(REF_IMPORT_REASON_CODES).nullable(),
  createdAt: isoTime,
  updatedAt: isoTime,
});
export type SiteImport = z.infer<typeof SiteImportSchema>;

export const SiteImportsSchema = z.object({ items: z.array(SiteImportSchema) });
export type SiteImports = z.infer<typeof SiteImportsSchema>;

/** The tag that marks a note as a kept link. */
export const LINK_TAG = "link";
/** The file types Paste a link imports; any other link is kept as a link note. */
export const LINK_FILE_TYPES = ["pdf", "image"] as const;
export type LinkFileType = (typeof LINK_FILE_TYPES)[number];

/**
 * POST /links. importing: the file is queued (see GET /imports). already_saved: the brand has
 * the file from this link. link: the link is not a file the site imports, or could not be
 * checked, so it is kept as a link note.
 */
export const PasteLinkSchema = z.discriminatedUnion("result", [
  z.object({
    result: z.literal("importing"),
    importId: id,
    mediaType: z.enum(LINK_FILE_TYPES),
  }),
  z.object({
    result: z.literal("already_saved"),
    refId: id,
    mediaType: z.enum(LINK_FILE_TYPES),
    inTrash: z.boolean(),
  }),
  z.object({ result: z.literal("link"), doc: DocSchema }),
]);
export type PasteLink = z.infer<typeof PasteLinkSchema>;

// ---- Request bodies ----

export interface CreateFolderInput {
  name: string;
  parentId?: string | null;
  usage?: FolderUsage | null;
}

export interface UpdateFolderInput {
  name?: string;
  parentId?: string | null;
  usage?: FolderUsage | null;
}

export interface StartUploadInput {
  folderId: string;
  mimeType: string;
  bytes: number;
  fileName?: string;
  title?: string;
}

export interface UpdateRefInput {
  expectedRevision: number;
  patch: {
    title?: string;
    role?: RefRole;
    folderId?: string;
    tags?: string[];
    notes?: string;
  };
}

export interface CreateDocInput {
  kind: SiteDocKind;
  title?: string;
  body: string;
  folderId?: string | null;
  tags?: string[];
}

export interface UpdateDocInput {
  title?: string;
  /** One plain line, at most 200 characters; null clears it. Anyone who can edit the doc. */
  description?: string | null;
  folderId?: string | null;
  tags?: string[];
}

export interface SaveDocVersionInput {
  expectedVersion: number;
  body: string;
  changeNote?: string;
}

export interface RestoreInput {
  type: ItemType;
  id: string;
}

export interface StartReadInput {
  website: string;
  instagram?: string;
  youtube?: string;
  metaAdLibraryUrl?: string;
  refresh?: boolean;
}

/** POST /links. url is a full http:// or https:// address (at most 4096 characters). */
export interface PasteLinkInput {
  url: string;
  folderId?: string | null;
}

export interface AddCompetitorInput {
  name: string;
  website: string;
  instagram?: string;
  youtube?: string;
  metaAdLibraryUrl?: string;
}
