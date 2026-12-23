import { describe, expect, it } from "bun:test";
import { appOf, appRows, connectedAt, otherName, rowKey } from "./apps-logic";
import type { Connection } from "./contract";

const CLAUDE = "https://claude.ai/oauth/mcp-oauth-client-metadata";
const CLAUDE_CODE = "https://claude.ai/oauth/claude-code-client-metadata";
const CHATGPT = "https://chatgpt.com/oauth/9f2c1e";
const CODEX = "https://chatgpt.com/oauth/codex/7ab3";

describe("appOf", () => {
  it("names the apps with fixed client ids", () => {
    expect(appOf({ clientId: CLAUDE })).toBe("claude");
    expect(appOf({ clientId: CLAUDE_CODE })).toBe("claude-code");
    expect(appOf({ clientId: CHATGPT })).toBe("chatgpt");
    expect(appOf({ clientId: CODEX })).toBe("codex");
  });

  it("names the apps by their metadata host and path", () => {
    expect(
      appOf({ clientId: "https://www.anthropic.com/oauth/metadata.json" }),
    ).toBe("claude");
    expect(appOf({ clientId: "https://claude.com/claude-code/metadata" })).toBe(
      "claude-code",
    );
    expect(appOf({ clientId: "https://platform.openai.com/mcp/client" })).toBe(
      "chatgpt",
    );
    expect(appOf({ clientId: "https://openai.com/codex/client" })).toBe(
      "codex",
    );
    expect(appOf({ clientId: "https://cursor.com/oauth/metadata" })).toBe(
      "cursor",
    );
    expect(appOf({ clientId: "https://www.cursor.sh/mcp" })).toBe("cursor");
  });

  it("names Cursor and Codex CLI by the name they send, when the id names nothing", () => {
    for (const name of ["Cursor", "cursor-vscode", "Cursor MCP Availability"])
      expect(appOf({ clientId: "dyn_1", clientName: name })).toBe("cursor");
    expect(appOf({ clientId: "dyn_1", clientName: "codex-mcp-client" })).toBe(
      "codex",
    );
  });

  it("shows the Codex app on ChatGPT's id as ChatGPT, unless its name says Codex", () => {
    expect(appOf({ clientId: CHATGPT, clientName: "openai-mcp" })).toBe(
      "chatgpt",
    );
    expect(appOf({ clientId: CHATGPT, clientName: null })).toBe("chatgpt");
    expect(appOf({ clientId: CHATGPT, clientName: "openai-mcp (Codex)" })).toBe(
      "codex",
    );
  });

  it("lets the fixed id win over the name", () => {
    expect(appOf({ clientId: CLAUDE, clientName: "Cursor" })).toBe("claude");
    expect(appOf({ clientId: CLAUDE_CODE, clientName: "claude-ai" })).toBe(
      "claude-code",
    );
    expect(appOf({ clientId: CODEX, clientName: "openai-mcp" })).toBe("codex");
  });

  it("never fills Claude, Claude Code or ChatGPT from a name alone", () => {
    for (const name of [
      "claude-ai",
      "Anthropic/ClaudeAI",
      "claude-code",
      "ChatGPT",
      "openai-mcp",
      "openai-mcp (Codex)",
      "Codex",
    ])
      expect(appOf({ clientId: "dyn_1", clientName: name })).toBeNull();
  });

  it("is an Other app for an unknown id or name, and for look-alike hosts", () => {
    expect(appOf({ clientId: "dyn_1", clientName: "zapier" })).toBeNull();
    expect(appOf({ clientId: "dyn_1", clientName: null })).toBeNull();
    expect(appOf({ clientId: "dyn_1" })).toBeNull();
    expect(appOf({})).toBeNull();
    expect(appOf({ clientId: null, clientName: null })).toBeNull();
    expect(appOf({ clientId: "https://notclaude.ai/oauth/x" })).toBeNull();
    expect(appOf({ clientId: "https://claude.ai.example.test/x" })).toBeNull();
    expect(appOf({ clientId: "http://claude.ai/oauth/x" })).toBeNull();
    expect(appOf({ clientId: "https://vscode.dev/redirect" })).toBeNull();
    expect(appOf({ clientId: "https://example.test/cursor" })).toBeNull();
  });
});

describe("otherName", () => {
  it("is the app's own name, else its metadata host, else null", () => {
    expect(otherName({ clientId: "dyn_1", clientName: "zapier" })).toBe(
      "zapier",
    );
    expect(otherName({ clientId: "https://Tools.Example.test/meta" })).toBe(
      "tools.example.test",
    );
    expect(otherName({ clientId: "dyn_1", clientName: null })).toBeNull();
    expect(otherName({})).toBeNull();
  });
});

const conn = (id: string, over: Partial<Connection> = {}): Connection => ({
  id,
  clientId: "dyn_1",
  clientName: null,
  createdAt: "2026-12-03T10:00:00.000Z",
  revokedAt: null,
  ...over,
});

describe("appRows", () => {
  it("is the five apps in order, then one Other app row per unnamed connection", () => {
    const rows = appRows([]);
    expect(rows.map((r) => (r.kind === "app" ? r.app : "other"))).toEqual([
      "claude",
      "chatgpt",
      "claude-code",
      "cursor",
      "codex",
    ]);
    expect(
      rows.every(
        (r) => r.kind === "app" && r.connections.length === 0 && !r.revoked,
      ),
    ).toBe(true);
  });

  it("keeps each app's newest revoked connection for Connect to reauthorize", () => {
    const revoked = "2026-12-10T10:00:00.000Z";
    const rows = appRows([
      conn("c1", { clientId: CHATGPT, revokedAt: revoked }),
      conn("c2", {
        clientId: CHATGPT,
        createdAt: "2026-12-08T10:00:00.000Z",
        revokedAt: revoked,
      }),
      conn("c3", {
        clientId: CHATGPT,
        createdAt: "2026-12-05T10:00:00.000Z",
        revokedAt: revoked,
      }),
      conn("c4", { clientId: CLAUDE }),
      conn("c5", { clientName: "zapier", revokedAt: revoked }),
      conn("c6", {
        clientName: "Cursor",
        createdAt: "2026-12-12T10:00:00.000Z",
        revokedAt: revoked,
      }),
    ]);
    const revokedOf = (i: number) => {
      const r = rows[i];
      return r?.kind === "app" ? (r.revoked?.id ?? null) : "x";
    };
    expect(revokedOf(1)).toBe("c2");
    expect(revokedOf(3)).toBe("c6");
    expect(revokedOf(0)).toBeNull();
    // A revoked connection with no app name is no row and no app's.
    expect(rows).toHaveLength(5);
    const chatgpt = rows[1];
    expect(chatgpt?.kind === "app" && chatgpt.connections).toEqual([]);
  });

  it("groups live grants by app, the newest first, and leaves out revoked ones", () => {
    const rows = appRows([
      conn("c1", { clientId: CLAUDE }),
      conn("c2", {
        clientId: CLAUDE,
        createdAt: "2026-12-05T10:00:00.000Z",
      }),
      conn("c3", {
        clientId: CLAUDE,
        createdAt: "2026-12-09T10:00:00.000Z",
        revokedAt: "2026-12-10T10:00:00.000Z",
      }),
      conn("c4", { clientName: "zapier" }),
      conn("c5", { createdAt: "2026-12-06T10:00:00.000Z" }),
      conn("c6", { clientName: "Cursor" }),
    ]);
    const claude = rows[0];
    expect(
      claude?.kind === "app" && claude.connections.map((c) => c.id),
    ).toEqual(["c2", "c1"]);
    expect(claude?.kind === "app" && claude.revoked?.id).toBe("c3");
    expect(claude?.kind === "app" ? connectedAt(claude) : null).toBe(
      "2026-12-05T10:00:00.000Z",
    );
    const cursor = rows[3];
    expect(
      cursor?.kind === "app" && cursor.connections.map((c) => c.id),
    ).toEqual(["c6"]);
    const chatgpt = rows[1];
    expect(chatgpt?.kind === "app" ? connectedAt(chatgpt) : "x").toBeNull();
    expect(
      rows.slice(5).map((r) => r.kind === "other" && [r.connection.id, r.name]),
    ).toEqual([
      ["c5", null],
      ["c4", "zapier"],
    ]);
  });

  it("gives each row its own key, even when a connection id looks like an app", () => {
    const keys = appRows([
      conn("claude"),
      conn("c7", { clientId: CLAUDE }),
    ]).map(rowKey);
    expect(keys).toEqual([
      "app:claude",
      "app:chatgpt",
      "app:claude-code",
      "app:cursor",
      "app:codex",
      "conn:claude",
    ]);
  });
});
