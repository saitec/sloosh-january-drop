import { describe, expect, it } from "bun:test";
import {
  CODEX_SCOPES,
  CONNECT_APP_IDS,
  CONNECT_APPS,
  connectSteps,
  isConnectApp,
  NO_LINK_TEXT,
} from "./connect-steps";

const LINK = "https://mcp.example.test/mcp";

describe("connect apps", () => {
  it("puts the agents you talk to first, and any app last", () => {
    expect(CONNECT_APP_IDS.slice(0, 5).map((id) => CONNECT_APPS[id])).toEqual([
      "Claude",
      "ChatGPT",
      "Muse",
      "Grok Bot",
      "Instinct",
    ]);
    expect(CONNECT_APP_IDS.at(-1)).toBe("other");
    expect(Object.keys(CONNECT_APPS)).toEqual([...CONNECT_APP_IDS]);
  });

  it("knows its own ids only", () => {
    for (const id of CONNECT_APP_IDS) expect(isConnectApp(id)).toBe(true);
    for (const v of ["notepad", "Claude", "", null, undefined, 3])
      expect(isConnectApp(v)).toBe(false);
  });
});

describe("connectSteps", () => {
  it("Claude: one click, or copy the link into a custom connector", () => {
    const steps = connectSteps("claude", LINK);
    expect(steps.first.copy).toEqual([LINK]);
    expect(steps.second.label).toContain("Add custom connector");
    const one = new URL(steps.oneClick ?? "");
    expect(one.origin).toBe("https://claude.ai");
    expect(one.searchParams.get("connectorUrl")).toBe(LINK);
    expect(one.searchParams.get("connectorName")).toBe("Sloosh");
  });

  it("the agents you message get one message with the address in it", () => {
    for (const id of ["muse", "grok", "instinct"] as const) {
      const { first, oneClick } = connectSteps(id, LINK);
      expect(first.copy).toHaveLength(1);
      expect(first.copy[0]).toContain(LINK);
      expect(oneClick).toBeUndefined();
    }
  });

  it("every config is JSON that names the server and the address", () => {
    for (const id of ["cursor", "vscode", "windsurf", "lmstudio"] as const) {
      const config = connectSteps(id, LINK).first.copy[0] ?? "";
      const [servers] = Object.values(
        JSON.parse(config) as Record<string, Record<string, unknown>>,
      );
      expect(Object.keys(servers ?? {})).toEqual(["sloosh"]);
      expect(config).toContain(LINK);
    }
  });

  it("one-click links carry the address and nothing else", () => {
    const cursor = new URL(connectSteps("cursor", LINK).oneClick ?? "");
    expect(JSON.parse(atob(cursor.searchParams.get("config") ?? ""))).toEqual({
      url: LINK,
    });
    const vscode = connectSteps("vscode", LINK).oneClick ?? "";
    expect(JSON.parse(decodeURIComponent(vscode.split("?")[1] ?? ""))).toEqual({
      name: "sloosh",
      type: "http",
      url: LINK,
    });
    for (const id of CONNECT_APP_IDS)
      expect(connectSteps(id, "").oneClick).toBeUndefined();
  });

  it("Claude Code: one terminal command, then /mcp", () => {
    expect(connectSteps("claude-code", LINK)).toEqual({
      first: {
        label: "Run this in your terminal",
        copy: [`claude mcp add --transport http sloosh ${LINK}`],
      },
      second: {
        label: "In Claude Code, run /mcp, pick sloosh and sign in.",
        note: null,
      },
    });
  });

  it("Codex: two commands, add then login with the scopes", () => {
    expect(connectSteps("codex", LINK)).toEqual({
      first: {
        label: "Run these in your terminal",
        copy: [
          `codex mcp add sloosh --url ${LINK}`,
          "codex mcp login sloosh --scopes spacelab:read,spacelab:author,spacelab:execute,user:org:read,offline_access",
        ],
      },
      second: {
        label: "Sign in when the browser opens, then pick your brand.",
        note: null,
      },
    });
    expect(CODEX_SCOPES.split(",")).toEqual([
      "spacelab:read",
      "spacelab:author",
      "spacelab:execute",
      "user:org:read",
      "offline_access",
    ]);
  });

  it("inserts the link as given, trimmed", () => {
    const other = "https://mcp.dev.example.test/mcp";
    expect(connectSteps("claude", `  ${other}\n`).first.copy).toEqual([other]);
    expect(connectSteps("codex", ` ${other} `).first.copy[0]).toBe(
      `codex mcp add sloosh --url ${other}`,
    );
    for (const id of CONNECT_APP_IDS) {
      expect(connectSteps(id, `  ${other}\n`)).toEqual(connectSteps(id, other));
      expect(connectSteps(id, other).first.copy[0]).toContain(other);
    }
  });

  it("copies nothing without a link, in every tab", () => {
    for (const id of CONNECT_APP_IDS) {
      for (const url of ["", "   "]) {
        const steps = connectSteps(id, url);
        expect(steps.first.copy).toEqual([]);
        expect(steps.first.label.length).toBeGreaterThan(0);
        expect(steps.second.label.length).toBeGreaterThan(0);
      }
    }
    expect(NO_LINK_TEXT).toBe(
      "We can’t show the connector link right now. Try again later.",
    );
  });

  it("names the server sloosh, never warehouse, and never says ENT or enterprise", () => {
    for (const id of CONNECT_APP_IDS) {
      const text = JSON.stringify(connectSteps(id, LINK));
      expect(text.toLowerCase()).not.toContain("warehouse");
      expect(text).not.toMatch(/\bENT\b/);
      expect(text.toLowerCase()).not.toContain("enterprise");
    }
    expect(NO_LINK_TEXT.toLowerCase()).not.toContain("warehouse");
  });
});
