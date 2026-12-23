// Pure logic for brand set-up (app.js:526-608): the steps, the brand form and the read rows.
// No React here, so it is tested on its own.

import type {
  KitView,
  ReadRow,
  ReadSource,
  StartReadInput,
} from "@/lib/contract";
import { FOLDERS, type WallFolder } from "@/lib/folders";
import { brandNameError } from "@/components/auth/logic";

// ---- steps ----

export const SETUP_STEPS = ["brand", "read", "import", "connect"] as const;
export type SetupStep = (typeof SETUP_STEPS)[number];

export const isSetupStep = (s: string): s is SetupStep =>
  SETUP_STEPS.some((x) => x === s);

export const stepIndex = (s: SetupStep): number => SETUP_STEPS.indexOf(s);

export const stepPath = (s: SetupStep): string => `/setup/${s}`;

// ---- the brand form ----

export interface BrandForm {
  name: string;
  website: string;
  instagram: string;
  youtube: string;
  /** The Meta ad library link (the prototype's "ads" field). */
  ads: string;
}

export const EMPTY_BRAND: BrandForm = {
  name: "",
  website: "",
  instagram: "",
  youtube: "",
  ads: "",
};

export type BrandField = keyof BrandForm;
export type BrandErrors = Partial<Record<BrandField, string>>;

const WEBSITE_SHAPE = /^[^\s.]+\.[^\s]+$/;
const INSTAGRAM_HANDLE = /^[A-Za-z0-9_.]{1,30}$/;
const INSTAGRAM_URL =
  /^(?:https?:\/\/)?(?:www\.)?instagram\.com\/([A-Za-z0-9_.]{1,30})\/?(?:[?#].*)?$/i;
const YOUTUBE_HANDLE = /^@[A-Za-z0-9_.-]{3,30}$/;
const YOUTUBE_URL =
  /^(?:https?:\/\/)?(?:(?:www|m)\.)?youtube\.com\/(@[A-Za-z0-9_.-]{3,30})(?:[/?#].*)?$/i;
const META_PAGE_ID = /^\d{1,30}$/;
const MAX_URL_CHARS = 500;

/** "yourbrand.com" from what was typed: no scheme, no trailing slash. */
export const bareSite = (v: string): string =>
  v
    .trim()
    .replace(/^https?:\/\//i, "")
    .replace(/\/+$/, "");

/** The website as memory-service takes it (https only; a typed http:// or https:// is dropped). */
export function websiteOf(v: string): string | null {
  const bare = bareSite(v);
  if (!WEBSITE_SHAPE.test(bare)) return null;
  const url = `https://${bare}`;
  if (url.length > MAX_URL_CHARS) return null;
  try {
    return new URL(url).hostname.includes(".") ? url : null;
  } catch {
    return null;
  }
}

/** An Instagram handle (with or without @) or profile link, as the bare handle. */
export function instagramOf(v: string): string | null {
  const t = v.trim();
  const handle = t.match(INSTAGRAM_URL)?.[1] ?? t.replace(/^@/, "");
  return INSTAGRAM_HANDLE.test(handle) ? handle : null;
}

/** A YouTube @handle or youtube.com/@handle link, as "@handle". A bare name gets its @. */
export function youtubeOf(v: string): string | null {
  const t = v.trim();
  const fromUrl = t.match(YOUTUBE_URL)?.[1];
  const handle = fromUrl ?? (t.startsWith("@") ? t : `@${t}`);
  return YOUTUBE_HANDLE.test(handle) ? handle : null;
}

/** A Meta ad library link that names the brand's page (`view_all_page_id`), as https. */
export function metaAdsOf(v: string): string | null {
  const t = v.trim();
  if (!t || t.length > MAX_URL_CHARS) return null;
  const withScheme = /^[a-z][a-z0-9+.-]*:/i.test(t) ? t : `https://${t}`;
  let url: URL;
  try {
    url = new URL(withScheme);
  } catch {
    return null;
  }
  const host = url.hostname.toLowerCase();
  const pageId = url.searchParams.get("view_all_page_id") ?? "";
  const facebook = host === "facebook.com" || host.endsWith(".facebook.com");
  return url.protocol === "https:" && facebook && META_PAGE_ID.test(pageId)
    ? url.toString()
    : null;
}

export const BRAND_TEXT = {
  website: "Add the brand’s website.",
  websiteShape: "Enter a website, like yourbrand.com.",
  instagram: "Enter an Instagram handle, like @yourbrand.",
  youtube: "Enter a YouTube handle, like @yourbrand.",
  ads: "Paste the brand’s page link from the Meta ad library.",
} as const;

export interface BrandCheck {
  errors: BrandErrors;
  /** The body for POST /onboarding/read, when there are no errors. */
  input: StartReadInput | null;
}

/** Checks the brand form (app.js setup-read) and builds the read's body. */
export function checkBrand(form: BrandForm): BrandCheck {
  const errors: BrandErrors = {};
  const nameErr = brandNameError(form.name);
  if (nameErr) errors.name = nameErr;

  const website = websiteOf(form.website);
  if (!form.website.trim()) errors.website = BRAND_TEXT.website;
  else if (!website) errors.website = BRAND_TEXT.websiteShape;

  const input: StartReadInput = { website: website ?? "" };
  if (form.instagram.trim()) {
    const v = instagramOf(form.instagram);
    if (v) input.instagram = v;
    else errors.instagram = BRAND_TEXT.instagram;
  }
  if (form.youtube.trim()) {
    const v = youtubeOf(form.youtube);
    if (v) input.youtube = v;
    else errors.youtube = BRAND_TEXT.youtube;
  }
  if (form.ads.trim()) {
    const v = metaAdsOf(form.ads);
    if (v) input.metaAdLibraryUrl = v;
    else errors.ads = BRAND_TEXT.ads;
  }
  return Object.keys(errors).length > 0
    ? { errors, input: null }
    : { errors, input };
}

/** The first field with an error, in the form's order, for focus. */
export function firstError(errors: BrandErrors): BrandField | null {
  const order: readonly BrandField[] = [
    "name",
    "website",
    "instagram",
    "youtube",
    "ads",
  ];
  return order.find((k) => errors[k]) ?? null;
}

// The brand's answers stay in this tab between the steps (the read's Try again sends them again).

const formKey = (orgId: string): string => `wh-setup-brand:${orgId}`;

const asText = (v: unknown): string => (typeof v === "string" ? v : "");

export function loadBrandForm(orgId: string): BrandForm | null {
  try {
    const raw = sessionStorage.getItem(formKey(orgId));
    if (!raw) return null;
    const v: unknown = JSON.parse(raw);
    if (typeof v !== "object" || v === null) return null;
    return {
      name: "name" in v ? asText(v.name) : "",
      website: "website" in v ? asText(v.website) : "",
      instagram: "instagram" in v ? asText(v.instagram) : "",
      youtube: "youtube" in v ? asText(v.youtube) : "",
      ads: "ads" in v ? asText(v.ads) : "",
    };
  } catch {
    return null;
  }
}

export function saveBrandForm(orgId: string, form: BrandForm): void {
  try {
    sessionStorage.setItem(formKey(orgId), JSON.stringify(form));
  } catch {
    // private mode: Try again then sends only the website the server already has
  }
}

// Whether the read ran research (Instagram, YouTube, Meta ads). With research off the start
// answers `research: null` and those rows stay queued for good, so the read step skips them.

const researchKey = (orgId: string): string => `wh-setup-research:${orgId}`;

export function loadResearchOff(orgId: string): boolean {
  try {
    return sessionStorage.getItem(researchKey(orgId)) === "off";
  } catch {
    return false;
  }
}

export function saveResearchOff(orgId: string, off: boolean): void {
  try {
    if (off) sessionStorage.setItem(researchKey(orgId), "off");
    else sessionStorage.removeItem(researchKey(orgId));
  } catch {
    // private mode: the rows then wait as the server reports them
  }
}

// ---- the read ----

/** A source row's state in the prototype's words (`li.src[data-state]`). */
export type SrcState = "wait" | "run" | "done" | "fail" | "skip" | "none";

export interface ReadSourceInfo {
  source: ReadSource;
  name: string;
  icon: string;
  field: Exclude<BrandField, "name">;
}

/** The rows, in order (data.js SOURCES, minus "Writing your rules", which the read has no step for). */
export const READ_INFO: readonly ReadSourceInfo[] = [
  { source: "website", name: "Website", icon: "globe", field: "website" },
  {
    source: "instagram",
    name: "Instagram",
    icon: "m-instagram",
    field: "instagram",
  },
  { source: "youtube", name: "YouTube", icon: "m-youtube", field: "youtube" },
  { source: "meta_ads", name: "Meta ad library", icon: "m-meta", field: "ads" },
];

const STATE_OF: Readonly<Record<ReadRow["state"], SrcState>> = {
  queued: "wait",
  running: "run",
  done: "done",
  failed: "fail",
  skipped: "skip",
};

/** Files a row has filed so far: the sum of its counts. */
export const rowFiles = (row: ReadRow | undefined): number =>
  row
    ? Object.values(row.counts).reduce(
        (a, n) => a + (Number.isFinite(n) ? n : 0),
        0,
      )
    : 0;

/**
 * A row's state. `given`: the brand form named this source. A source not given reads as "Not
 * added", unless the read found it anyway (the website can name the brand's accounts). `skipped`:
 * the user skipped it after it failed.
 */
export function srcState(
  row: ReadRow | undefined,
  given: boolean,
  skipped: boolean,
): SrcState {
  if (skipped) return "skip";
  if (!row) return given ? "wait" : "none";
  const state = STATE_OF[row.state];
  if (!given) return state === "done" && rowFiles(row) > 0 ? "done" : "none";
  return state;
}

/** Files the brand kit holds: logos, font files, the pictures it keeps and the website's pictures. */
export function kitFiles(kit: KitView | undefined): number {
  if (!kit || kit.status !== "ready") return 0;
  return (
    kit.logos.length +
    kit.fonts.filter((f) => f.fileUrl).length +
    kit.characters.length +
    kit.poses.length +
    kit.scenes.length +
    (kit.sitePages?.length ?? 0)
  );
}

/** The read is over when no row waits or runs. */
export const readDone = (states: readonly SrcState[]): boolean =>
  states.length > 0 && states.every((s) => s !== "wait" && s !== "run");

/** What `span.src__meta` says for a row (app.js paintRead). */
export function srcMeta(state: SrcState, value: string, files: number): string {
  switch (state) {
    case "wait":
      return value || "Waiting";
    case "run":
      return files ? `Reading… ${files}` : "Reading…";
    case "done":
      return files === 1 ? "1 file" : `${files} files`;
    case "fail":
      return "Couldn’t read this.";
    case "skip":
      return "Skipped";
    case "none":
      return "Not added";
  }
}

/** The shelf: the wall folders the read fills, in wall order. */
export const SHELF: readonly WallFolder[] = FOLDERS.filter(
  (f) => f.id === "brand-kit" || f.id === "images" || f.id === "ads",
);

const SHELF_OF: Readonly<Record<ReadSource, WallFolder["id"]>> = {
  website: "brand-kit",
  instagram: "images",
  youtube: "images",
  meta_ads: "ads",
};

/** Files per shelf folder, from the rows that are reading or done. */
export function shelfCounts(
  rows: readonly { source: ReadSource; state: SrcState; files: number }[],
): Record<string, number> {
  const out: Record<string, number> = {};
  for (const f of SHELF) out[f.id] = 0;
  for (const r of rows) {
    if (r.state !== "run" && r.state !== "done") continue;
    const id = SHELF_OF[r.source];
    out[id] = (out[id] ?? 0) + r.files;
  }
  return out;
}

/** The lead once the read is done (app.js setupRead). */
export function doneLead(counts: Readonly<Record<string, number>>): string {
  const total = Object.values(counts).reduce((a, n) => a + n, 0);
  const full = Object.values(counts).filter((n) => n > 0).length;
  if (total === 0) return "Nothing to file yet. You can add files next.";
  return `${total === 1 ? "1 file" : `${total} files`} in ${full === 1 ? "1 folder" : `${full} folders`}.`;
}

// ---- import ----

/** memory-service stores a doc body up to 64 KiB; the paste stays under it with room to spare. */
export const PASTE_MAX_BYTES = 60 * 1024;

export const pasteTooLong = (text: string): boolean =>
  new TextEncoder().encode(text).length > PASTE_MAX_BYTES;

/** The assistants a brand may already have taught (app.js IMP_APPS). */
export const IMP_APPS = [
  { id: "chatgpt", name: "ChatGPT" },
  { id: "claude", name: "Claude" },
  { id: "muse", name: "Muse" },
  { id: "instinct", name: "Instinct" },
  { id: "other", name: "Other" },
] as const;
export type ImpApp = (typeof IMP_APPS)[number]["id"];

export const impAppName = (id: ImpApp): string =>
  IMP_APPS.find((a) => a.id === id)?.name ?? "Other";

/** The rule's title for a pasted answer. */
export const impTitle = (app: ImpApp, brand: string): string =>
  app === "other"
    ? `What your assistant knows about ${brand}`
    : `What ${impAppName(app)} knows about ${brand}`;

/** Runs `work` over `items`, `limit` at a time. Returns how many finished without throwing. */
export async function runLimited<T>(
  items: readonly T[],
  limit: number,
  work: (item: T) => Promise<void>,
): Promise<{ ok: number; failed: unknown[] }> {
  let next = 0;
  let ok = 0;
  const failed: unknown[] = [];
  const lane = async (): Promise<void> => {
    while (next < items.length) {
      const item = items[next];
      next += 1;
      if (item === undefined) continue;
      try {
        await work(item);
        ok += 1;
      } catch (e) {
        failed.push(e);
      }
    }
  };
  await Promise.all(
    Array.from({ length: Math.max(1, Math.min(limit, items.length)) }, lane),
  );
  return { ok, failed };
}

// ---- connect ----

/** An active connection as the connect check sees it: its id and the app appOf names, or null. */
export interface CheckedConnection<A extends string> {
  id: string;
  app: A | null;
}

/**
 * The connect check. A connection appOf names passes only its own app's tab. One it cannot name
 * (a new grant before the app sends its name, or an app we do not know) may pass one tab: each
 * check credits it to the open tab. The tab passes when a connection is its own app's or is
 * already credited to it, or when an unnamed one belongs to no tab yet. `credited` maps a
 * connection id to its tab.
 */
export function creditConnection<A extends string>(
  active: readonly CheckedConnection<A>[],
  credited: Readonly<Record<string, A>>,
  app: A,
): { ok: boolean; credited: Record<string, A> } {
  const live: Record<string, A> = {};
  for (const c of active) {
    const owner = credited[c.id];
    if (owner !== undefined && (c.app === null || c.app === owner))
      live[c.id] = owner;
  }
  if (Object.values(live).includes(app)) return { ok: true, credited: live };
  const free = (want: A | null) =>
    active.find((c) => c.app === want && live[c.id] === undefined);
  const pick = free(app) ?? free(null);
  if (pick === undefined) return { ok: false, credited: live };
  return { ok: true, credited: { ...live, [pick.id]: app } };
}
