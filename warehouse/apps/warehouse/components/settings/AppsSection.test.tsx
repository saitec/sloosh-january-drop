import { afterEach, beforeEach, describe, expect, it, mock } from "bun:test";
import type { ReactNode } from "react";

// Settings > Apps: one row per app, "Other app" rows, Disconnect and Connect, and the limit.

mock.module("@clerk/nextjs", () => ({
  useAuth: () => ({ orgId: "org_harbor", isLoaded: true, isSignedIn: true }),
}));
mock.module("next/navigation", () => ({
  useRouter: () => ({
    push: () => undefined,
    replace: () => undefined,
    prefetch: () => undefined,
  }),
  usePathname: () => "/settings/apps",
  useSelectedLayoutSegment: () => "apps",
}));

const { act, cleanup, fireEvent, render, waitFor } =
  await import("@testing-library/react");
const { QueryClientProvider } = await import("@tanstack/react-query");
const { makeQueryClient } = await import("@/lib/hooks");
const { getUi, resetUi } = await import("@/lib/store");
const { resetSubject } = await import("@/components/dialogs/subject");
const { DialogHost } = await import("@/components/dialogs/DialogHost");
const { AppsSection } = await import("./AppsSection");

// ---- fetch stub ----

interface Call {
  method: string;
  path: string;
  body: unknown;
  headers: Headers;
}

const json = (body: unknown, status = 200): Response =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });

let calls: Call[];
let routes: Record<string, () => Response>;

const realFetch = globalThis.fetch;
beforeEach(() => {
  calls = [];
  routes = {};
  const stub = (input: RequestInfo | URL, init?: RequestInit) => {
    const raw =
      typeof input === "string"
        ? input
        : input instanceof URL
          ? input.href
          : input.url;
    const url = new URL(raw, "https://memory.local.app.dev.sloosh.ai");
    const method = init?.method ?? "GET";
    calls.push({
      method,
      path: url.pathname,
      body: typeof init?.body === "string" ? JSON.parse(init.body) : undefined,
      headers: new Headers(init?.headers),
    });
    const r = routes[`${method} ${url.pathname}`];
    return r ? Promise.resolve(r().clone()) : new Promise<Response>(() => {});
  };
  globalThis.fetch = Object.assign(stub, realFetch) as typeof fetch;
});

afterEach(() => {
  cleanup();
  act(() => {
    resetUi();
    resetSubject();
  });
  globalThis.fetch = realFetch;
  document.getElementById("modal")?.remove();
});

function mount(node: ReactNode) {
  const client = makeQueryClient();
  const wrap = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  return render(node, { wrapper: wrap });
}

const byLabel = (root: ParentNode, label: string): HTMLButtonElement => {
  const b = root.querySelector<HTMLButtonElement>(
    `button[aria-label="${label}"]`,
  );
  if (!b) throw new Error(`no button "${label}"`);
  return b;
};

const button = (root: ParentNode, text: string): HTMLButtonElement => {
  const b = [...root.querySelectorAll("button")].find(
    (x) => x.textContent === text,
  );
  if (!b) throw new Error(`no button "${text}"`);
  return b;
};

// ---- fixtures ----

const CLAUDE = "https://claude.ai/oauth/mcp-oauth-client-metadata";
const CLAUDE_CODE = "https://claude.ai/oauth/claude-code-client-metadata";
const CHATGPT = "https://chatgpt.com/oauth/9f2c1e";

const policy = (over: Record<string, unknown> = {}) => ({
  configured: true,
  unit: "millicredits",
  dailyLimitUnits: 100_000,
  confirmationThresholdUnits: 20_000,
  settledTodayUnits: 0,
  outstandingUnits: 0,
  remainingUnits: 100_000,
  resetsAt: "2026-12-17T00:00:00.000Z",
  ...over,
});

const connection = (
  id: string,
  clientId: string,
  over: {
    clientName?: string | null;
    createdAt?: string;
    revokedAt?: string | null;
  } = {},
) => ({
  id,
  product: "sloosh",
  clientId,
  clientName: over.clientName ?? null,
  resource: "https://mcp.dev.sloosh.ai/mcp",
  scopes: ["memory"],
  createdAt: over.createdAt ?? "2026-12-03T10:00:00.000Z",
  expiresAt: "2027-12-03T10:00:00.000Z",
  revokedAt: over.revokedAt ?? null,
});

const partOf = (root: ParentNode, title: string): Element | undefined =>
  [...root.querySelectorAll("section")].find(
    (x) => x.querySelector("h2")?.textContent === title,
  );
const rowsOf = (root: ParentNode) => [
  ...(partOf(root, "Apps")?.querySelectorAll("li") ?? []),
];
const nameOf = (li: Element) => li.querySelector("b")?.textContent;
const limitOf = (root: ParentNode) =>
  partOf(root, "Daily limit")?.querySelector("p b");
const rowNamed = (root: ParentNode, name: string): Element => {
  const li = rowsOf(root).find((x) => nameOf(x) === name);
  if (!li) throw new Error(`no row "${name}"`);
  return li;
};

describe("AppsSection", () => {
  it("shows the five apps in order, the connected ones with the newest date, then other apps", async () => {
    routes["GET /api/mcp/connections"] = () =>
      json({
        connections: [
          connection("c1", CLAUDE),
          connection("c2", CLAUDE, { createdAt: "2026-12-05T10:00:00.000Z" }),
          // A revoked grant neither dates the row nor keeps it connected.
          connection("c3", CLAUDE, {
            createdAt: "2026-12-09T10:00:00.000Z",
            revokedAt: "2026-12-10T10:00:00.000Z",
          }),
          connection("c4", CLAUDE_CODE),
          connection("c5", "dyn_cursor_1", { clientName: "Cursor" }),
          connection("c6", "dyn_zap_1", {
            clientName: "zapier",
            createdAt: "2026-12-04T10:00:00.000Z",
          }),
          connection("c7", "dyn_old_1"),
        ],
      });
    routes["GET /api/mcp/policy"] = () => json(policy());
    const { container } = mount(<AppsSection />);
    await waitFor(() => expect(rowsOf(container)).toHaveLength(8));
    expect(rowsOf(container).map(nameOf)).toEqual([
      "Claude",
      "ChatGPT",
      "Claude Code",
      "Cursor",
      "Codex",
      "Other app",
      "Other app",
      "Any other agent",
    ]);

    const claude = rowNamed(container, "Claude");
    expect(claude.querySelector("small")?.textContent).toBe(
      "Connected 5 Dec 2026",
    );
    expect(claude.getAttribute("data-state")).toBe("done");
    expect(byLabel(claude, "Disconnect Claude").textContent).toBe("Disconnect");
    // Every row leads with its app's mark.
    for (const li of rowsOf(container))
      expect(li.firstElementChild?.tagName.toLowerCase()).toMatch(
        /^(svg|img)$/,
      );
    expect(
      rowNamed(container, "Cursor").querySelector("small")?.textContent,
    ).toBe("Connected 3 Dec 2026");

    const chatgpt = rowNamed(container, "ChatGPT");
    expect(chatgpt.querySelector("small")).toBeNull();
    expect(chatgpt.hasAttribute("data-state")).toBe(false);
    const connect = byLabel(chatgpt, "Connect ChatGPT");
    expect(connect.textContent).toBe("Connect");
    expect(connect.querySelector("svg")).not.toBeNull();

    const others = rowsOf(container).slice(5, 7);
    expect(others.map((li) => li.querySelector("small")?.textContent)).toEqual([
      "Connected 4 Dec 2026 · zapier",
      "Connected 3 Dec 2026",
    ]);
    expect(byLabel(others[0] as Element, "Disconnect Other app zapier")).toBe(
      others[0]?.querySelector("button") as HTMLButtonElement,
    );
    expect(container.querySelector(".copyrow")).toBeNull();
    expect(container.textContent).not.toContain("Sloosh MCP");
    expect(container.textContent).not.toMatch(/\bENT\b|enterprise/i);

    expect(
      [...container.querySelectorAll("section > h2")].map((h) => h.textContent),
    ).toEqual(["Apps", "What they can do", "Daily limit"]);
    await waitFor(() =>
      expect(limitOf(container)?.textContent).toBe("100 credits"),
    );
    const can = [
      ...(partOf(container, "What they can do")?.querySelectorAll("li") ?? []),
    ];
    expect(can.map((li) => li.getAttribute("data-can"))).toEqual([
      "true",
      "true",
      "true",
      "true",
      "false",
    ]);
    expect(can[4]?.textContent).toContain("Delete for good");
    expect(
      calls.every((c) => c.headers.get("x-mcp-workspace-id") === "org_harbor"),
    ).toBe(true);
  });

  it("still shows the five apps, each with Connect, when nothing is connected", async () => {
    routes["GET /api/mcp/connections"] = () => json({ connections: [] });
    routes["GET /api/mcp/policy"] = () => json(policy({ configured: false }));
    const { container } = mount(<AppsSection />);
    await waitFor(() => expect(rowsOf(container)).toHaveLength(6));
    expect(rowsOf(container).map(nameOf)).toEqual([
      "Claude",
      "ChatGPT",
      "Claude Code",
      "Cursor",
      "Codex",
      "Any other agent",
    ]);
    expect(
      rowsOf(container).map((li) => li.querySelector("button")?.textContent),
    ).toEqual(Array(6).fill("Connect"));
    expect(rowsOf(container).some((li) => li.hasAttribute("data-state"))).toBe(
      false,
    );
    expect(container.querySelector(".copyrow")).toBeNull();
  });

  it("opens the connect dialog on the tab of the app picked", async () => {
    routes["GET /api/mcp/connections"] = () => json({ connections: [] });
    routes["GET /api/mcp/policy"] = () => json(policy());
    const { container } = mount(<AppsSection />);
    await waitFor(() => expect(rowsOf(container)).toHaveLength(6));
    const tabs: [string, string][] = [
      ["Claude", "claude"],
      ["ChatGPT", "chatgpt"],
      ["Claude Code", "claude-code"],
      ["Cursor", "cursor"],
      ["Codex", "codex"],
    ];
    for (const [name, tab] of tabs) {
      fireEvent.click(byLabel(container, `Connect ${name}`));
      expect(getUi().modal).toBe("connect");
      expect(getUi().modalArg).toBe(tab);
      act(() => resetUi());
    }
    // Nothing was disconnected, so nothing is reauthorized.
    expect(calls.filter((c) => c.method === "POST")).toEqual([]);
  });

  const revokedAt = "2026-12-10T10:00:00.000Z";
  const disconnected = () => [
    connection("c1", CHATGPT, { revokedAt }),
    connection("c2", CHATGPT, {
      createdAt: "2026-12-08T10:00:00.000Z",
      revokedAt,
    }),
    connection("c3", CLAUDE, {
      createdAt: "2026-12-09T10:00:00.000Z",
      revokedAt,
    }),
  ];
  const reads = () =>
    calls.filter((c) => c.method === "GET" && c.path === "/api/mcp/connections")
      .length;
  const posts = () =>
    calls.filter((c) => c.method === "POST").map((c) => c.path);

  it("lets a disconnected app back in: Connect reauthorizes its newest grant, then opens its tab", async () => {
    let revived = false;
    routes["GET /api/mcp/connections"] = () =>
      json({
        connections: revived
          ? [
              ...disconnected(),
              connection("c9", CHATGPT, {
                createdAt: "2026-12-16T10:00:00.000Z",
              }),
            ]
          : disconnected(),
      });
    routes["GET /api/mcp/policy"] = () => json(policy());
    routes["POST /api/mcp/connections/c2/reauthorize"] = () => {
      revived = true;
      return json({ requiresReconnect: true });
    };
    const { container } = mount(<AppsSection />);
    await waitFor(() => expect(rowsOf(container)).toHaveLength(6));
    expect(reads()).toBe(1);
    fireEvent.click(byLabel(container, "Connect ChatGPT"));
    await waitFor(() => expect(getUi().modal).toBe("connect"));
    expect(getUi().modalArg).toBe("chatgpt");
    // Only ChatGPT's newest revoked grant, with no body; the list was read again first.
    expect(posts()).toEqual(["/api/mcp/connections/c2/reauthorize"]);
    const post = calls.find((c) => c.method === "POST");
    expect(post?.body).toBeUndefined();
    expect(post?.headers.get("content-type")).toBeNull();
    expect(post?.headers.get("x-mcp-workspace-id")).toBe("org_harbor");
    expect(reads()).toBe(2);
    expect(getUi().toast).toBeNull();
    await waitFor(() =>
      expect(byLabel(container, "Disconnect ChatGPT")).toBeTruthy(),
    );
  });

  it("keeps the dialog shut and says why when the app cannot be let back in", async () => {
    routes["GET /api/mcp/connections"] = () =>
      json({ connections: disconnected() });
    routes["GET /api/mcp/policy"] = () => json(policy());
    routes["POST /api/mcp/connections/c3/reauthorize"] = () =>
      json({ error: { code: "internal", message: "boom" } }, 500);
    const { container } = mount(<AppsSection />);
    await waitFor(() => expect(rowsOf(container)).toHaveLength(6));
    fireEvent.click(byLabel(container, "Connect Claude"));
    await waitFor(() => expect(getUi().toast?.tone).toBe("error"));
    expect(getUi().toast?.text).not.toContain("boom");
    expect(getUi().modal).toBeNull();
    expect(posts()).toEqual(["/api/mcp/connections/c3/reauthorize"]);
    await waitFor(() => expect(reads()).toBe(2));
    // The button is free again for another try.
    await waitFor(() =>
      expect(byLabel(container, "Connect Claude").disabled).toBe(false),
    );
  });

  it("opens the dialog when the revoked grant is already gone", async () => {
    routes["GET /api/mcp/connections"] = () =>
      json({ connections: disconnected() });
    routes["GET /api/mcp/policy"] = () => json(policy());
    routes["POST /api/mcp/connections/c3/reauthorize"] = () =>
      json({ error: { code: "not_found", message: "gone" } }, 404);
    const { container } = mount(<AppsSection />);
    await waitFor(() => expect(rowsOf(container)).toHaveLength(6));
    fireEvent.click(byLabel(container, "Connect Claude"));
    await waitFor(() => expect(getUi().modal).toBe("connect"));
    expect(getUi().modalArg).toBe("claude");
    expect(getUi().toast).toBeNull();
  });

  it("shows an app as connected once the connect dialog's check sees it", async () => {
    routes["GET /api/mcp/connections"] = () => json({ connections: [] });
    routes["GET /api/mcp/policy"] = () => json(policy());
    const modal = document.createElement("div");
    modal.id = "modal";
    document.body.append(modal);
    const { container } = mount(
      <>
        <AppsSection />
        <DialogHost />
      </>,
    );
    await waitFor(() => expect(rowsOf(container)).toHaveLength(6));
    fireEvent.click(byLabel(container, "Connect Cursor"));
    routes["GET /api/mcp/connections"] = () =>
      json({
        connections: [connection("c5", "dyn_7d41", { clientName: "Cursor" })],
      });
    fireEvent.click(button(modal, "Check the connection"));
    await waitFor(() =>
      expect(modal.textContent).toContain("Cursor is connected"),
    );
    const reads = calls.filter(
      (c) => c.method === "GET" && c.path === "/api/mcp/connections",
    );
    expect(reads).toHaveLength(2);
    await waitFor(() =>
      expect(byLabel(container, "Disconnect Cursor")).toBeTruthy(),
    );
    expect(rowNamed(container, "Cursor").textContent).toContain(
      "Connected 3 Dec 2026",
    );
  });

  it("Disconnect revokes every grant of that app and no other", async () => {
    routes["GET /api/mcp/connections"] = () =>
      json({
        connections: [
          connection("c1", CLAUDE),
          connection("c2", CLAUDE, { createdAt: "2026-12-05T10:00:00.000Z" }),
          connection("c3", CHATGPT),
          connection("c4", "dyn_zap_1", { clientName: "zapier" }),
        ],
      });
    routes["GET /api/mcp/policy"] = () => json(policy());
    routes["DELETE /api/mcp/connections/c1"] = () =>
      new Response(null, { status: 204 });
    routes["DELETE /api/mcp/connections/c2"] = () =>
      new Response(null, { status: 204 });
    const { container } = mount(<AppsSection />);
    await waitFor(() => expect(rowsOf(container)).toHaveLength(7));
    fireEvent.click(byLabel(container, "Disconnect Claude"));
    await waitFor(() =>
      expect(getUi().toast?.text).toBe("Claude disconnected"),
    );
    expect(
      calls
        .filter((c) => c.method === "DELETE")
        .map((c) => c.path)
        .sort(),
    ).toEqual(["/api/mcp/connections/c1", "/api/mcp/connections/c2"]);
    // The list is read again after the change.
    expect(
      calls.filter(
        (c) => c.method === "GET" && c.path === "/api/mcp/connections",
      ),
    ).toHaveLength(2);
  });

  it("disconnects one other app on its own", async () => {
    routes["GET /api/mcp/connections"] = () =>
      json({
        connections: [
          connection("c4", "dyn_zap_1", { clientName: "zapier" }),
          connection("c5", "dyn_old_1"),
        ],
      });
    routes["GET /api/mcp/policy"] = () => json(policy());
    routes["DELETE /api/mcp/connections/c4"] = () =>
      new Response(null, { status: 204 });
    const { container } = mount(<AppsSection />);
    await waitFor(() => expect(rowsOf(container)).toHaveLength(8));
    fireEvent.click(byLabel(container, "Disconnect Other app zapier"));
    await waitFor(() =>
      expect(getUi().toast?.text).toBe("Other app disconnected"),
    );
    expect(
      calls.filter((c) => c.method === "DELETE").map((c) => c.path),
    ).toEqual(["/api/mcp/connections/c4"]);
  });

  it("says why when a grant cannot be revoked", async () => {
    routes["GET /api/mcp/connections"] = () =>
      json({
        connections: [
          connection("c1", CLAUDE),
          connection("c2", CLAUDE, { createdAt: "2026-12-05T10:00:00.000Z" }),
        ],
      });
    routes["GET /api/mcp/policy"] = () => json(policy());
    routes["DELETE /api/mcp/connections/c1"] = () =>
      new Response(null, { status: 204 });
    routes["DELETE /api/mcp/connections/c2"] = () =>
      json({ error: { code: "internal", message: "boom" } }, 500);
    const { container } = mount(<AppsSection />);
    await waitFor(() => expect(rowsOf(container)).toHaveLength(6));
    fireEvent.click(byLabel(container, "Disconnect Claude"));
    await waitFor(() => expect(getUi().toast?.tone).toBe("error"));
    expect(getUi().toast?.text).not.toContain("disconnected");
  });

  it("offers 50 to 1,000 credits and saves the pick in units", async () => {
    routes["GET /api/mcp/connections"] = () => json({ connections: [] });
    routes["GET /api/mcp/policy"] = () => json(policy());
    routes["PUT /api/mcp/policy"] = () =>
      json(policy({ dailyLimitUnits: 500_000 }));
    const { container } = mount(<AppsSection />);
    await waitFor(() => expect(limitOf(container)).not.toBeNull());
    fireEvent.click(button(container, "Change the limit"));
    const items = [...container.querySelectorAll("[role=menuitemradio]")].map(
      (x) => x.textContent,
    );
    expect(items).toEqual([
      "50 credits",
      "100 credits",
      "500 credits",
      "1,000 credits",
    ]);
    fireEvent.click(button(container, "500 credits"));
    await waitFor(() =>
      expect(getUi().toast?.text).toBe("Daily limit set to 500 credits"),
    );
    expect(calls.find((c) => c.method === "PUT")?.body).toEqual({
      dailyLimitUnits: 500_000,
      confirmationThresholdUnits: 20_000,
    });
    expect(limitOf(container)?.textContent).toBe("500 credits");
  });
});
