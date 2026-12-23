import type { ConnectApp } from "@/components/ui/connect-steps";
import type { Connection } from "./contract";

// Which app made a connection, for Settings > Apps and the connect check. Pure.
//
// Ported, because the Warehouse may not import them, from shopos-backend-ts spacelab-mcp
// `clientNameFor` (src/mcp/upload-surface.ts) and `analyticsClientName`
// (src/lib/analytics-client-name.ts), and from apps/sloosh `agentForClientId`
// (components/mcp/mcp-clients.ts). The row rule follows bts#3253: the verified client id names a
// row first. A self-declared clientName may pick only the Cursor row or the Codex row, because any
// dynamically registered client can call itself "Claude" or "ChatGPT".

/** The apps a connection can be told to be. Any other agent shows as an "Other app" row. */
const NAMED = ["claude", "chatgpt", "claude-code", "cursor", "codex"] as const;

/** The fields appOf reads. Both are missing on older answers. */
export type ClientOf = Pick<Connection, "clientId" | "clientName">;

const CLAUDE_AI = "https://claude.ai/oauth/mcp-oauth-client-metadata";
const CLAUDE_CODE = "https://claude.ai/oauth/claude-code-client-metadata";
const CHATGPT = "https://chatgpt.com/oauth/";
const CODEX = "https://chatgpt.com/oauth/codex/";

// Anchored on a label boundary, so a look-alike host (notclaude.ai, claude.ai.attacker.test)
// never borrows a known app.
const ANTHROPIC = /(^|\.)claude\.(ai|com)$|(^|\.)anthropic\.com$/;
const OPENAI = /(^|\.)(chatgpt|openai)\.com$/;
const CURSOR_HOST = /(^|\.)cursor\.(com|sh)$/;

/** Cursor's names: "Cursor", "cursor-vscode" and its "Cursor MCP Availability" probe. */
const CURSOR_NAME = /cursor/i;
/** Codex CLI registers itself on each install, so only this name tells it apart. */
const CODEX_CLI_NAME = "codex-mcp-client";
/** The Codex app presents ChatGPT's client id and calls itself "openai-mcp (Codex)". */
const CODEX_APP_NAME = /\bcodex\b/i;

/** An https client metadata URL, or null for an opaque (dynamically registered) id. */
function metadataUrl(clientId: string): URL | null {
  let url: URL;
  try {
    url = new URL(clientId);
  } catch {
    return null;
  }
  return url.protocol === "https:" && url.hostname ? url : null;
}

/** The app a verified client id names, or null. */
function appOfId(clientId: string): ConnectApp | null {
  if (clientId === CLAUDE_AI) return "claude";
  if (clientId === CLAUDE_CODE) return "claude-code";
  if (clientId.startsWith(CODEX)) return "codex";
  if (clientId.startsWith(CHATGPT)) return "chatgpt";
  const url = metadataUrl(clientId);
  if (!url) return null;
  const host = url.hostname.toLowerCase();
  if (ANTHROPIC.test(host))
    return /claude-code/.test(url.pathname) ? "claude-code" : "claude";
  if (OPENAI.test(host))
    return /codex/.test(url.pathname) ? "codex" : "chatgpt";
  if (CURSOR_HOST.test(host)) return "cursor";
  return null;
}

/**
 * The app row a connection belongs to, or null for an app we cannot name (an "Other app" row).
 * The client id decides first. ChatGPT's id is also the Codex app's, so there a name that says
 * Codex picks Codex. An id that names nothing lets the name pick Cursor or Codex only.
 */
export function appOf(c: ClientOf): ConnectApp | null {
  const name = c.clientName ?? "";
  const byId = c.clientId ? appOfId(c.clientId) : null;
  if (byId === "chatgpt") return CODEX_APP_NAME.test(name) ? "codex" : byId;
  if (byId) return byId;
  if (CURSOR_NAME.test(name)) return "cursor";
  if (name === CODEX_CLI_NAME) return "codex";
  return null;
}

/** What an "Other app" row says it is: the app's own name, else its metadata host, else null. */
export function otherName(c: ClientOf): string | null {
  if (c.clientName) return c.clientName;
  const url = c.clientId ? metadataUrl(c.clientId) : null;
  return url ? url.hostname.toLowerCase() : null;
}

const timeOf = (iso: string): number => {
  const t = Date.parse(iso);
  return Number.isNaN(t) ? 0 : t;
};

/** The newest first. */
const newestFirst = (a: Connection, b: Connection): number =>
  timeOf(b.createdAt) - timeOf(a.createdAt);

export interface KnownAppRow {
  kind: "app";
  app: ConnectApp;
  /** This app's live connections, the newest first. Empty when it is not connected. */
  connections: Connection[];
  /**
   * This app's newest revoked connection, or null. Connect reauthorizes it first: memory's MCP
   * server refuses a new sign-in on a revoked connection until the person allows it again.
   */
  revoked: Connection | null;
}

export interface OtherAppRow {
  kind: "other";
  connection: Connection;
  /** The app's own name or metadata host, or null. */
  name: string | null;
}

export type AppsRow = KnownAppRow | OtherAppRow;

/**
 * Settings > Apps rows: the five apps in the prototype's order (app.js ALL), each with its live
 * connections and its newest revoked one, then one "Other app" row per live connection appOf
 * cannot name, the newest first. A revoked connection never shows as a row.
 */
export function appRows(connections: readonly Connection[]): AppsRow[] {
  const named = [...connections]
    .sort(newestFirst)
    .map((c) => ({ c, app: appOf(c) }));
  const live = named.filter((x) => x.c.revokedAt === null);
  const known: KnownAppRow[] = NAMED.map((app) => ({
    kind: "app",
    app,
    connections: live.filter((x) => x.app === app).map((x) => x.c),
    revoked:
      named.find((x) => x.app === app && x.c.revokedAt !== null)?.c ?? null,
  }));
  const other: OtherAppRow[] = live
    .filter((x) => x.app === null)
    .map(({ c }) => ({ kind: "other", connection: c, name: otherName(c) }));
  return [...known, ...other];
}

/** One key per row, unique across both kinds: its React key and its busy key. */
export const rowKey = (row: AppsRow): string =>
  row.kind === "app" ? `app:${row.app}` : `conn:${row.connection.id}`;

/** The date an app row says it connected: its newest connection's. */
export const connectedAt = (row: KnownAppRow): string | null =>
  row.connections[0]?.createdAt ?? null;
