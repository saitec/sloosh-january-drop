// What each agent's connect tab says: pure, so the dialog, set-up and Settings share one source.
// Steps, commands and one-click links follow Sloosh's own: apps/sloosh/components/mcp/mcp-clients.ts,
// which the Warehouse may not import, and, for Instinct and Grok Bot, the /mcp page of the design
// system. Every link carries the server address only; sign-in is each agent's own.

/** The agents the connect dialog walks through: the ones you talk to, then the ones that code. */
export const CONNECT_APP_IDS = [
  "claude",
  "chatgpt",
  "muse",
  "grok",
  "instinct",
  "claude-code",
  "codex",
  "cursor",
  "vscode",
  "gemini",
  "windsurf",
  "lmstudio",
  "other",
] as const;

export type ConnectApp = (typeof CONNECT_APP_IDS)[number];

export const CONNECT_APPS: Readonly<Record<ConnectApp, string>> = {
  claude: "Claude",
  chatgpt: "ChatGPT",
  muse: "Muse",
  grok: "Grok Bot",
  instinct: "Instinct",
  "claude-code": "Claude Code",
  codex: "Codex",
  cursor: "Cursor",
  vscode: "VS Code",
  gemini: "Gemini CLI",
  windsurf: "Windsurf",
  lmstudio: "LM Studio",
  other: "Any app",
};

export const isConnectApp = (v: unknown): v is ConnectApp =>
  typeof v === "string" && (CONNECT_APP_IDS as readonly string[]).includes(v);

/** The MCP server's name in every command and config. Never "warehouse". */
export const SERVER_NAME = "sloosh";

/** What `codex mcp login` asks for: the Sloosh tool scopes, the org and a refresh token. */
export const CODEX_SCOPES =
  "spacelab:read,spacelab:author,spacelab:execute,user:org:read,offline_access";

/** Shown in place of the copy rows when the site was built without NEXT_PUBLIC_MCP_URL. */
export const NO_LINK_TEXT =
  "We can’t show the connector link right now. Try again later.";

export interface ConnectSteps {
  first: {
    label: string;
    /** One copy row each, in order. Empty when there is no link. */
    copy: readonly string[];
  };
  second: {
    label: string;
    /** A muted line under the label, or null. */
    note: string | null;
  };
  /** One click in place of the first step, where the agent has a link for it. */
  oneClick?: string;
}

const enc = encodeURIComponent;
const SIGN_IN = "Sign in when the browser opens.";

/**
 * The two steps of one agent's tab for the connector link `url`. With no link there is nothing to
 * copy, so no one copies a command that names no server.
 */
export function connectSteps(app: ConnectApp, url: string): ConnectSteps {
  const link = url.trim();
  const steps = (
    first: string,
    copy: readonly string[],
    second: string,
    note: string | null = null,
    oneClick?: string,
  ): ConnectSteps => ({
    first: { label: first, copy: link ? copy : [] },
    second: { label: second, note },
    ...(oneClick && link ? { oneClick } : {}),
  });
  const RUN = "Run this in your terminal";
  switch (app) {
    case "claude":
      return steps(
        "Copy the connector link",
        [link],
        "In Claude, open Customize › Connectors › Add custom connector",
        "Paste the link and sign in.",
        `https://claude.ai/customize/connectors?modal=add-custom-connector&connectorName=Sloosh&connectorUrl=${enc(link)}`,
      );
    case "chatgpt":
      return steps(
        "Copy the connector link",
        [link],
        "In ChatGPT on the web, open Plugins › + › Add custom MCP server",
        "Paste the link, pick OAuth and sign in.",
      );
    case "muse":
      return steps(
        "Send this in a new Muse chat",
        [
          `Add this MCP server as a custom connector called Sloosh: ${link}\nIt is a public HTTPS server that speaks Streamable HTTP and signs in with OAuth.`,
        ],
        "Allow it, then choose Connect on the Sloosh card.",
        SIGN_IN,
      );
    case "grok":
      return steps(
        "Open a Bot and send this",
        [
          `Add a custom remote MCP server. Name: ${SERVER_NAME}. SERVER: ${link}. Sign in with OAuth.`,
        ],
        "Check the card shows this address, then save it.",
        SIGN_IN,
      );
    case "instinct":
      return steps(
        "Text this to Instinct",
        [`Connect Sloosh. The MCP server is ${link}`],
        "Open the link it texts back.",
        "Sign in and pick your brand.",
      );
    case "claude-code":
      return steps(
        RUN,
        [`claude mcp add --transport http ${SERVER_NAME} ${link}`],
        `In Claude Code, run /mcp, pick ${SERVER_NAME} and sign in.`,
      );
    case "codex":
      return steps(
        "Run these in your terminal",
        [
          `codex mcp add ${SERVER_NAME} --url ${link}`,
          `codex mcp login ${SERVER_NAME} --scopes ${CODEX_SCOPES}`,
        ],
        "Sign in when the browser opens, then pick your brand.",
      );
    case "cursor":
      return steps(
        "Add this to .cursor/mcp.json, or to your global MCP file",
        [JSON.stringify({ mcpServers: { [SERVER_NAME]: { url: link } } })],
        `In Cursor, connect ${SERVER_NAME}. ${SIGN_IN}`,
        null,
        `cursor://anysphere.cursor-deeplink/mcp/install?name=${SERVER_NAME}&config=${enc(btoa(JSON.stringify({ url: link })))}`,
      );
    case "vscode":
      return steps(
        "Add this to .vscode/mcp.json",
        [
          JSON.stringify({
            servers: { [SERVER_NAME]: { type: "http", url: link } },
          }),
        ],
        `Run MCP: List Servers and start ${SERVER_NAME}.`,
        SIGN_IN,
        `vscode:mcp/install?${enc(JSON.stringify({ name: SERVER_NAME, type: "http", url: link }))}`,
      );
    case "gemini":
      return steps(
        RUN,
        [`gemini mcp add --transport http ${SERVER_NAME} ${link}`],
        `In Gemini CLI, run /mcp auth ${SERVER_NAME}.`,
        SIGN_IN,
      );
    case "windsurf":
      return steps(
        "Add this to mcp_config.json",
        [
          JSON.stringify({
            mcpServers: { [SERVER_NAME]: { serverUrl: link } },
          }),
        ],
        "In Windsurf’s MCP settings, refresh the servers.",
        SIGN_IN,
      );
    case "lmstudio":
      return steps(
        "Add this to LM Studio’s mcp.json",
        [
          JSON.stringify({
            mcpServers: {
              [SERVER_NAME]: {
                command: "npx",
                args: [
                  "-y",
                  "mcp-remote@0.14.3",
                  link,
                  "--transport",
                  "http-only",
                ],
              },
            },
          }),
        ],
        "Allow the server in LM Studio.",
        SIGN_IN,
      );
    case "other":
      return steps(
        "Copy the connector link",
        [link],
        "Paste it where your app adds an MCP server.",
        "Pick OAuth if it asks, then sign in.",
      );
  }
}
