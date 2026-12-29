// Pure helpers ported from the prototype's app.js (u5 §11). No DOM, no React.


/** "1 file", "3 files", "2 people" (app.js:73). */
export const plural = (n: number, one: string, many?: string): string =>
  `${n} ${n === 1 ? one : many || `${one}s`}`;

/** "just now", "5 min ago", "2 hours ago", "yesterday", "4 days ago" (app.js:76-84). */
export function ago(
  d: Date | number | string,
  now: number = Date.now(),
): string {
  const t =
    d instanceof Date ? d.getTime() : typeof d === "string" ? Date.parse(d) : d;
  const m = Math.round((now - t) / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m} min ago`;
  const hh = Math.round(m / 60);
  if (hh < 24) return `${hh} hour${hh > 1 ? "s" : ""} ago`;
  const dd = Math.round(hh / 24);
  return dd < 2 ? "yesterday" : `${dd} days ago`;
}

/** "940 KB", "2.4 MB" (app.js:1470). */
export const sizeOf = (n: number): string =>
  n > 1048576
    ? `${(n / 1048576).toFixed(1)} MB`
    : `${Math.max(1, Math.round(n / 1024))} KB`;

/** HTML escape (app.js:14). Only for text that ends up in markup strings. */
export const h = (s: unknown): string =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ESC[c] ?? c);
const ESC: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

export interface HlSegment {
  text: string;
  mark: boolean;
}

/** The first word of the query, marked where it first shows in the text (app.js:725). For JSX. */
export function hl(text: string, q: string): HlSegment[] {
  const word = q ? (q.split(/\s+/)[0] ?? "") : "";
  const i = q ? text.toLowerCase().indexOf(word) : -1;
  if (i < 0) return [{ text, mark: false }];
  const n = word.length;
  return [
    { text: text.slice(0, i), mark: false },
    { text: text.slice(i, i + n), mark: true },
    { text: text.slice(i + n), mark: false },
  ];
}

/**
 * The little Markdown the Warehouse's documents use (app.js:1266-1279): headings, lists, **bold**,
 * `code`, and front matter or a fenced block shown as code. Every piece of text is escaped first,
 * so the result is safe for dangerouslySetInnerHTML.
 */
export function md(text: string): string {
  const inl = (t: string) =>
    h(t)
      .replace(/\*\*(.+?)\*\*/g, "<b>$1</b>")
      .replace(/`([^`]+)`/g, "<code>$1</code>");
  const out: string[] = [];
  let code: string[] | null = null;
  for (const l of text
    .replace(/^---\n([\s\S]*?)\n---\n/, "```\n$1\n```\n")
    .split("\n")) {
    if (/^```/.test(l)) {
      if (code) {
        out.push(`<pre class="doc__code">${h(code.join("\n"))}</pre>`);
        code = null;
      } else code = [];
      continue;
    }
    if (code) {
      code.push(l);
      continue;
    }
    if (/^# /.test(l)) out.push(`<h3>${inl(l.slice(2))}</h3>`);
    else if (/^## /.test(l)) out.push(`<h4>${inl(l.slice(3))}</h4>`);
    else if (/^(- |\d+\. )/.test(l))
      out.push(`<p class="li">${inl(l.replace(/^- /, "• "))}</p>`);
    else if (l.trim()) out.push(`<p>${inl(l)}</p>`);
  }
  return out.join("");
}

export interface OtpCell {
  char: string;
  next: boolean;
}

/** The six code boxes; the next one to fill is marked (app.js:501). */
export const otpCells = (v: string): OtpCell[] =>
  Array.from({ length: 6 }, (_, i) => ({
    char: v[i] ?? "",
    next: i === Math.min(v.length, 5),
  }));

/** The code field keeps digits only, six at most (app.js:2091). */
export const cleanOtp = (v: string): string => v.replace(/\D/g, "").slice(0, 6);

/** "3 files", or "3 skills" for a folder that counts its own kind (app.js:159). */
export const count = (f: { one?: string }, n: number): string =>
  f.one ? plural(n, f.one) : plural(n, "file");

export type FileKind = "image" | "video" | "audio" | "pdf" | "doc";

/** What a dropped or picked file is, by MIME type, then extension (app.js:1475). */
export function fileKind(file: { type?: string; name: string }): FileKind {
  const type = file.type ?? "";
  if (type.startsWith("image/")) return "image";
  if (type.startsWith("video/")) return "video";
  if (type.startsWith("audio/")) return "audio";
  if (/\.pdf$/i.test(file.name)) return "pdf";
  return "doc";
}

/** What the hidden file input (#file) offers: pictures, clips, logos, documents and reviews. */
export const FILE_ACCEPT = "image/*,video/*,.svg,.pdf,.md,.txt,.csv,.json";

/** A CSV or JSON file: customer reviews, never a rule. */
export const isReviewsFile = (name: string): boolean =>
  /\.(csv|json)$/i.test(name);

/**
 * Where a file goes (app.js:1476): the open folder, else by kind. A logo (svg) goes to Brand kit,
 * pictures, clips and voice-overs to Media, a CSV or JSON to Customer reviews, everything else to
 * Rules. Returns a wall slug or the given folder.
 */
export function fileTarget(
  kind: FileKind,
  name: string,
  here: string | null,
): string {
  if (here) return here;
  if (kind === "image") return /\.svg$/i.test(name) ? "brand-kit" : "images";
  if (kind === "video" || kind === "audio") return "images";
  if (isReviewsFile(name)) return "reviews";
  return "playbook";
}

/** A rule's file name from its title (app.js:1954-1964). */
export const ruleSlug = (name: string): string =>
  `${name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")}.md`;

/** The prompt a user pastes into their AI assistant to export what it knows (app.js:603). */
export const impPrompt = (brand: string): string =>
  `I’m setting up Warehouse, where my AI tools keep what they know about ${brand}. Write down everything you remember about ${brand}, in Markdown, under these headings: ## Voice and tone, ## Rules we follow, ## Products, ## People and partners, ## Work in progress. Use my own words where you have them. Leave out passwords, logins and anything private.`;

export type BadgeTone = "success" | "error" | "gray" | "brand";

/** The tags behind the Winner, Good example and Bad example badges (memory-service's mark tags). */
export const WINNER_TAG = "winner";
export const GOOD_TAG = "good example";
export const BAD_TAG = "bad example";

/**
 * A file's mark. The ref's role stands in for the good and bad example tags. Winner is a good
 * example that the owner also marked as a winner; it is never set on its own.
 */
export type Mark = "winner" | "good" | "bad";

/** A mark's name on its badge. */
export const MARK_NAMES: Readonly<Record<Mark, string>> = {
  winner: "Winner",
  good: "Good example",
  bad: "Bad example",
};

/** A mark's badge tone: green for Winner and Good example, red for Bad example. */
const MARK_TONES: Readonly<Record<Mark, BadgeTone>> = {
  winner: "success",
  good: "success",
  bad: "error",
};

export interface MarkInput {
  tags: readonly string[];
  role?: "good" | "bad" | "reference" | null;
}

/** True when the tags carry the winner tag, in any case and with spaces (memory-service hasWinnerTag). */
export const hasWinnerTag = (tags: readonly string[]): boolean =>
  tags.some((t) => t.trim().toLowerCase() === WINNER_TAG);

/**
 * A file's mark, as memory-service reads it. The role comes first: Winner is role good plus the
 * winner tag (in any case and with spaces), the AI's Winner rule; role bad is Bad example. Without
 * a good or bad role, only the exact good or bad example tag gives a badge, and never Winner.
 */
export function markOf(x: MarkInput): Mark | null {
  if (x.role === "good") return hasWinnerTag(x.tags) ? "winner" : "good";
  if (x.role === "bad") return "bad";
  if (x.tags.includes(GOOD_TAG)) return "good";
  if (x.tags.includes(BAD_TAG)) return "bad";
  return null;
}

export interface BadgeInput extends MarkInput {
  /** Licensed: kept for people, never given to Claude or ChatGPT. */
  noAi?: boolean;
}

/**
 * A tile's badge (app.js:1166-1169): No AI use, then Winner, Good example or Bad example. Winner
 * is the owner's mark (role good + the winner tag); a research rank such as tier:winner is not.
 */
export function badgeOf(x: BadgeInput): [BadgeTone, string] | null {
  if (x.noAi) return ["gray", "No AI use"];
  const mark = markOf(x);
  return mark ? [MARK_TONES[mark], MARK_NAMES[mark]] : null;
}

/** The tag a research ad carries while it still runs (memory-service research). */
export const ACTIVE_TAG = "active";

/** A machine date tag: started:, ended: or seen:, then a UTC day (memory-service research). */
const DAY_TAG = /^(started|ended|seen):(\d{4})-(\d{2})-(\d{2})$/;
const DAY_MS = 86_400_000;

/** The research ranks of an ad (memory-service KeepTier). tier:winner is not the owner's Winner. */
const TIERS: ReadonlySet<string> = new Set([
  "winner",
  "running",
  "ended",
  "top",
  "middle",
  "bottom",
  "fresh",
  "unranked",
]);

/**
 * A tag research owns and rewrites on every run: a date tag, `active` or `tier:<tier>`. The same
 * test as memory-service's isMachineTag (src/research/ad_dates.ts).
 */
export function isMachineTag(tag: string): boolean {
  if (tag === ACTIVE_TAG || DAY_TAG.test(tag)) return true;
  return tag.startsWith("tier:") && TIERS.has(tag.slice("tier:".length));
}

/** The UTC day of the first `key:` date tag, in ms; null when it is missing or not a real day. */
function dayOf(
  tags: readonly string[],
  key: "started" | "ended" | "seen",
): number | null {
  // Only a tag in the machine shape counts: a brand's own "seen: in store" is not a date.
  const m = tags.map((t) => DAY_TAG.exec(t)).find((x) => x?.[1] === key);
  if (!m) return null;
  const day = `${m[2]}-${m[3]}-${m[4]}`;
  const t = Date.parse(`${day}T00:00:00.000Z`);
  // Date.parse rolls 2026-02-30 over to March: a day that does not round-trip is not a real day.
  return Number.isFinite(t) && new Date(t).toISOString().slice(0, 10) === day
    ? t
    : null;
}

/**
 * How long a research ad ran, from its date tags, where the prototype shows ROAS. "Running for N
 * days" while it is active (N = seen: minus started:, at least 1), "Ran for N days" once it ended
 * (N = ended: minus started:). Null when started: or the end day is missing, or a day is bad. It
 * never says Winner: only an owner marks a winner.
 */
export function longevityOf(tags: readonly string[]): string | null {
  const start = dayOf(tags, "started");
  if (start === null) return null;
  const active = tags.includes(ACTIVE_TAG);
  const end = dayOf(tags, active ? "seen" : "ended");
  if (end === null || end < start) return null;
  const n = Math.round((end - start) / DAY_MS);
  return active
    ? `Running for ${plural(Math.max(1, n), "day")}`
    : `Ran for ${plural(n, "day")}`;
}

export type FolderUse = "ai" | "search";

/** What a folder is used for: "ai" (Claude and ChatGPT read it) or "search" only (app.js:905). */
export const folderUseOf = (
  usage: "chats" | "search" | null | undefined,
): FolderUse => (usage === "search" ? "search" : "ai");

/** The name of what a rule applies to: a folder, or the whole brand (app.js:906). */
export const appliesName = (folderName: string | null | undefined): string =>
  folderName || "Whole brand";

/**
 * A tile's group inside a folder's tabs (app.js:898). Media: image, video or voice. Rules: rule
 * or note. A moodboard: board. Anything else: ref.
 */
export function groupOf(
  x: { mediaType?: string; kind?: string },
  folderSlug: string,
): string {
  if (folderSlug === "images") {
    if (x.mediaType === "voice" || x.mediaType === "audio") return "voice";
    return x.mediaType === "video" ? "video" : "image";
  }
  if (folderSlug === "playbook") return x.kind || "rule";
  return x.kind === "board" ? "board" : "ref";
}

export type SortKey = "recent" | "name";

export interface Listable {
  name: string;
  /** Milliseconds since the epoch. */
  added: number;
  /** "Read this first": stays at the top. */
  pin?: boolean;
  group: string;
}

/** A folder's list for its tab and sort (app.js:901-903): pinned first, then newest, or by name. */
export function listOf<T extends Listable>(
  items: readonly T[],
  opts: { group: string; sort: SortKey },
): T[] {
  return items
    .filter((x) => opts.group === "all" || x.group === opts.group)
    .sort((a, b) =>
      opts.sort === "name"
        ? a.name.localeCompare(b.name)
        : (b.pin ? 1 : 0) - (a.pin ? 1 : 0) || b.added - a.added,
    );
}
