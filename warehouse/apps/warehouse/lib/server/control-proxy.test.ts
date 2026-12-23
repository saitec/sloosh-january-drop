import { describe, expect, it } from "bun:test";
import {
  controlRoute,
  strictOrigin,
  MCP_WORKSPACE_HEADER,
  type ControlDeps,
  type ControlSession,
} from "./control-proxy";

const APP = "https://memory.local.app.dev.sloosh.ai";
const CONTROL = "https://mcp-control.example.test";
const ORG = "org_northwind";

const POLICY = {
  configured: true,
  unit: "millicredits",
  dailyLimitUnits: 50_000,
  confirmationThresholdUnits: 10_000,
  settledTodayUnits: 0,
  outstandingUnits: 0,
  remainingUnits: 50_000,
  resetsAt: "2026-12-17T00:00:00.000Z",
};
const CONNECTIONS = {
  connections: [
    {
      id: "conn_1",
      product: "sloosh",
      clientId: "client_1",
      resource: "https://mcp.dev.sloosh.ai/mcp",
      scopes: ["mcp"],
      createdAt: "2026-12-01T10:00:00.000Z",
      expiresAt: "2027-01-01T10:00:00.000Z",
      revokedAt: null,
    },
  ],
};

interface Sent {
  url: string;
  init: RequestInit;
}

function setup(
  opts: {
    session?: Partial<ControlSession>;
    upstream?: () => Response;
    appOrigin?: string | null;
    controlOrigin?: string | null;
  } = {},
) {
  const sent: Sent[] = [];
  const deps: ControlDeps = {
    appOrigin: () => (opts.appOrigin === undefined ? APP : opts.appOrigin),
    controlOrigin: () =>
      opts.controlOrigin === undefined ? CONTROL : opts.controlOrigin,
    readSession: async () => ({
      userId: "user_mira",
      sessionId: "sess_1",
      orgId: ORG,
      getToken: async () => "tok_mira",
      ...opts.session,
    }),
    request: async (url, init) => {
      sent.push({ url, init });
      return opts.upstream ? opts.upstream() : Response.json(POLICY);
    },
  };
  return { route: controlRoute(deps), sent };
}

function req(
  method: string,
  path: string,
  init: { body?: string; headers?: Record<string, string> } = {},
): Request {
  return new Request(`${APP}/api/mcp/${path}`, {
    method,
    body: init.body,
    headers: {
      [MCP_WORKSPACE_HEADER]: ORG,
      origin: APP,
      cookie: "__session=secret",
      ...init.headers,
    },
  });
}

async function code(res: Response): Promise<string> {
  const body: unknown = await res.json();
  if (
    typeof body === "object" &&
    body !== null &&
    "error" in body &&
    typeof body.error === "object" &&
    body.error !== null &&
    "code" in body.error &&
    typeof body.error.code === "string"
  )
    return body.error.code;
  return "";
}

describe("strictOrigin", () => {
  it("keeps a bare https origin", () => {
    expect(strictOrigin("https://mcp.example.test")).toBe(
      "https://mcp.example.test",
    );
  });
  it("allows http only on loopback", () => {
    expect(strictOrigin("http://localhost:4100")).toBe("http://localhost:4100");
    expect(strictOrigin("http://mcp.example.test")).toBeNull();
  });
  it("refuses a path, query, user or missing value", () => {
    expect(strictOrigin("https://mcp.example.test/control")).toBeNull();
    expect(strictOrigin("https://mcp.example.test/?a=1")).toBeNull();
    expect(strictOrigin("https://u:p@mcp.example.test")).toBeNull();
    expect(strictOrigin(null)).toBeNull();
    expect(strictOrigin("not a url")).toBeNull();
  });
});

describe("/api/mcp proxy", () => {
  it("reads the policy with only authorization and content-type upstream", async () => {
    const { route, sent } = setup();
    const res = await route(req("GET", "policy"), ["policy"]);
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toBe("no-store");
    expect(await res.json()).toEqual(POLICY);
    expect(sent).toHaveLength(1);
    const first = sent[0];
    if (!first) throw new Error("no upstream call");
    expect(first.url).toBe(`${CONTROL}/control/policy`);
    expect(first.init.redirect).toBe("error");
    const headers = new Headers(first.init.headers);
    expect(headers.get("authorization")).toBe("Bearer tok_mira");
    expect(headers.get("origin")).toBeNull();
    expect(headers.get("cookie")).toBeNull();
    expect([...headers.keys()].sort()).toEqual([
      "authorization",
      "content-type",
    ]);
  });

  it("refuses a write from another origin before any upstream call", async () => {
    const { route, sent } = setup();
    const res = await route(
      req("PUT", "policy", {
        body: JSON.stringify({
          dailyLimitUnits: 100_000,
          confirmationThresholdUnits: 0,
        }),
        headers: { origin: "https://evil.example.test" },
      }),
      ["policy"],
    );
    expect(res.status).toBe(403);
    expect(await code(res)).toBe("forbidden_origin");
    expect(sent).toHaveLength(0);
  });

  it("answers 409 workspace_changed when the tab names another brand", async () => {
    const { route, sent } = setup();
    const res = await route(
      req("GET", "connections", {
        headers: { [MCP_WORKSPACE_HEADER]: "org_harbor" },
      }),
      ["connections"],
    );
    expect(res.status).toBe(409);
    expect(await code(res)).toBe("workspace_changed");
    expect(sent).toHaveLength(0);
  });

  it("answers 401 when signed out and 503 when not configured", async () => {
    const out = setup({ session: { userId: null } });
    expect((await out.route(req("GET", "policy"), ["policy"])).status).toBe(
      401,
    );
    const off = setup({ controlOrigin: null });
    const res = await off.route(req("GET", "policy"), ["policy"]);
    expect(res.status).toBe(503);
    expect(await code(res)).toBe("site_disabled");
  });

  it("writes a policy and refuses a threshold over the limit", async () => {
    const { route, sent } = setup();
    const ok = await route(
      req("PUT", "policy", {
        body: JSON.stringify({
          dailyLimitUnits: 100_000,
          confirmationThresholdUnits: 10_000,
        }),
      }),
      ["policy"],
    );
    expect(ok.status).toBe(200);
    const put = sent[0];
    if (!put) throw new Error("no upstream call");
    expect(put.init.method).toBe("PUT");
    expect(put.init.body).toBe(
      JSON.stringify({
        dailyLimitUnits: 100_000,
        confirmationThresholdUnits: 10_000,
      }),
    );

    const bad = await route(
      req("PUT", "policy", {
        body: JSON.stringify({
          dailyLimitUnits: 50_000,
          confirmationThresholdUnits: 60_000,
        }),
      }),
      ["policy"],
    );
    expect(bad.status).toBe(400);
    expect(await code(bad)).toBe("invalid_input");
    expect(sent).toHaveLength(1);
  });

  it("refuses extra keys and a body over 2 KiB", async () => {
    const { route } = setup();
    const extra = await route(
      req("PUT", "policy", {
        body: JSON.stringify({
          dailyLimitUnits: 1,
          confirmationThresholdUnits: 0,
          workspaceId: "org_harbor",
        }),
      }),
      ["policy"],
    );
    expect(extra.status).toBe(400);
    const big = await route(req("PUT", "policy", { body: "x".repeat(3000) }), [
      "policy",
    ]);
    expect(big.status).toBe(413);
  });

  it("passes each connection's client id and app name through, and lists older ones without a name", async () => {
    const named = {
      connections: [
        {
          ...CONNECTIONS.connections[0],
          id: "conn_2",
          clientId: "https://claude.ai/oauth/mcp-oauth-client-metadata",
          clientName: "Claude",
        },
        { ...CONNECTIONS.connections[0], id: "conn_3", clientName: null },
        ...CONNECTIONS.connections,
      ],
    };
    const list = setup({ upstream: () => Response.json(named) });
    const res = await list.route(req("GET", "connections"), ["connections"]);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual(named);
  });

  it("lists connections and disconnects one by id", async () => {
    const list = setup({ upstream: () => Response.json(CONNECTIONS) });
    const res = await list.route(req("GET", "connections"), ["connections"]);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual(CONNECTIONS);

    const off = setup({ upstream: () => new Response(null, { status: 204 }) });
    const del = await off.route(req("DELETE", "connections/conn_1"), [
      "connections",
      "conn_1",
    ]);
    expect(del.status).toBe(204);
    expect(off.sent[0]?.url).toBe(`${CONTROL}/control/connections/conn_1`);
    expect(off.sent[0]?.init.method).toBe("DELETE");
  });

  it("refuses an unsafe connection id and unknown paths", async () => {
    const { route, sent } = setup();
    const bad = await route(req("DELETE", "connections/a.b"), [
      "connections",
      "a.b",
    ]);
    expect(bad.status).toBe(400);
    const unknown = await route(req("GET", "claude-connectors"), [
      "claude-connectors",
    ]);
    expect(unknown.status).toBe(404);
    const wrongMethod = await route(req("DELETE", "policy"), ["policy"]);
    expect(wrongMethod.status).toBe(404);
    expect(sent).toHaveLength(0);
  });

  it("keeps 404 and maps other upstream failures to 503", async () => {
    const gone = setup({ upstream: () => new Response("", { status: 404 }) });
    const res = await gone.route(req("DELETE", "connections/conn_1"), [
      "connections",
      "conn_1",
    ]);
    expect(res.status).toBe(404);
    expect(await code(res)).toBe("not_found");

    const down = setup({ upstream: () => new Response("", { status: 500 }) });
    const r2 = await down.route(req("GET", "policy"), ["policy"]);
    expect(r2.status).toBe(503);

    const odd = setup({ upstream: () => Response.json({ nope: true }) });
    const r3 = await odd.route(req("GET", "policy"), ["policy"]);
    expect(r3.status).toBe(503);
    expect(await code(r3)).toBe("control_invalid_response");
  });

  it("answers 503 when the upstream call throws", async () => {
    const { route } = setup({
      upstream: () => {
        throw new TypeError("fetch failed");
      },
    });
    const res = await route(req("GET", "policy"), ["policy"]);
    expect(res.status).toBe(503);
    expect(await code(res)).toBe("upstream_unavailable");
  });
});
