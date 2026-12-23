import { describe, expect, it } from "bun:test";
import {
  BODY_MAX_BYTES,
  buildQuery,
  checkSegments,
  type BffDeps,
  type BffSession,
  originAllowed,
  proxyWh,
  readCapped,
  upstreamUrl,
} from "./bff";

const APP = "https://memory.local.app.dev.sloosh.ai";
const MEMORY = "https://memory-api.example.test";
const ORG = "org_northwind";

interface Call {
  url: string;
  init: RequestInit | undefined;
}

function deps(over: Partial<BffDeps> = {}, session: Partial<BffSession> = {}) {
  const calls: Call[] = [];
  const fake: typeof fetch = Object.assign(
    async (input: RequestInfo | URL, init?: RequestInit) => {
      calls.push({ url: String(input), init });
      return new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { "content-type": "application/json", "set-cookie": "x=1" },
      });
    },
    { preconnect: () => undefined },
  );
  const d: BffDeps = {
    session: async () => ({
      userId: "user_mira",
      orgId: ORG,
      getToken: async () => "tok_1",
      ...session,
    }),
    memoryOrigin: MEMORY,
    appOrigin: APP,
    fetch: fake,
    ...over,
  };
  return { d, calls };
}

const req = (
  path: string,
  init: RequestInit & { headers?: Record<string, string> } = {},
) =>
  new Request(`${APP}/api/wh/${path}`, {
    ...init,
    headers: {
      "x-wh-workspace-id": ORG,
      ...(init.method && init.method !== "GET" ? { origin: APP } : {}),
      ...init.headers,
    },
  });

const codeOf = async (r: Response): Promise<string> => {
  const j: unknown = await r.json();
  if (
    typeof j === "object" &&
    j !== null &&
    "error" in j &&
    typeof j.error === "object" &&
    j.error !== null &&
    "code" in j.error
  ) {
    return String(j.error.code);
  }
  return "";
};

describe("pure parts", () => {
  it("refuses unsafe path pieces", () => {
    expect(checkSegments(["folders", "f_1", "refs"])).toEqual([
      "folders",
      "f_1",
      "refs",
    ]);
    expect(checkSegments([])).toBeNull();
    expect(checkSegments(undefined)).toBeNull();
    expect(checkSegments([".."])).toBeNull();
    expect(checkSegments(["%2e%2e"])).toBeNull();
    expect(checkSegments(["a/b"])).toBeNull();
    expect(checkSegments(Array.from({ length: 13 }, () => "a"))).toBeNull();
  });
  it("forwards only allowlisted query keys", () => {
    expect(
      buildQuery(new URLSearchParams("q=logo&evil=1&cursor=c2&limit=20")),
    ).toBe("?cursor=c2&q=logo&limit=20");
    expect(buildQuery(new URLSearchParams("evil=1"))).toBe("");
    // GET /now and /now/input take a folder and an app.
    expect(
      buildQuery(new URLSearchParams("app=claude&folderId=f_kit&evil=1")),
    ).toBe("?folderId=f_kit&app=claude");
    expect(buildQuery(new URLSearchParams(`q=${"x".repeat(501)}`))).toBeNull();
  });
  it("builds the upstream URL", () => {
    expect(upstreamUrl(MEMORY, ["folders"], "?q=a")).toBe(
      `${MEMORY}/memory/site/v1/folders?q=a`,
    );
  });
  it("lets reads through and checks the origin of writes", () => {
    expect(originAllowed("GET", null, APP)).toBe(true);
    expect(originAllowed("POST", APP, APP)).toBe(true);
    expect(originAllowed("POST", null, APP)).toBe(false);
    expect(originAllowed("DELETE", "https://evil.test", APP)).toBe(false);
  });
  it("caps a body without a length", async () => {
    const small = await readCapped(new Response("hello").body, 10);
    expect(small.ok && new TextDecoder().decode(small.bytes)).toBe("hello");
    expect((await readCapped(new Response("x".repeat(11)).body, 10)).ok).toBe(
      false,
    );
    const none = await readCapped(null, 10);
    expect(none.ok && none.bytes.byteLength).toBe(0);
  });
});

describe("proxyWh", () => {
  it("forwards a read with the bearer token and no cookies", async () => {
    const { d, calls } = deps();
    const r = await proxyWh(
      req("folders?parentId=f_1&x=1", { headers: { cookie: "__session=abc" } }),
      ["folders"],
      d,
    );
    expect(r.status).toBe(200);
    expect(r.headers.get("cache-control")).toBe("no-store");
    expect(r.headers.get("set-cookie")).toBeNull();
    expect(calls).toHaveLength(1);
    expect(calls[0]?.url).toBe(`${MEMORY}/memory/site/v1/folders?parentId=f_1`);
    expect(calls[0]?.init?.headers).toEqual({ authorization: "Bearer tok_1" });
    expect(calls[0]?.init?.redirect).toBe("error");
  });
  it("forwards a write's body and type", async () => {
    const { d, calls } = deps();
    const r = await proxyWh(
      req("folders", {
        method: "POST",
        body: JSON.stringify({ name: "Harbor Home" }),
        headers: { "content-type": "application/json" },
      }),
      ["folders"],
      d,
    );
    expect(r.status).toBe(200);
    const sent = calls[0]?.init;
    expect(sent?.method).toBe("POST");
    expect(sent?.headers).toEqual({
      authorization: "Bearer tok_1",
      "content-type": "application/json",
    });
    expect(
      sent?.body instanceof Uint8Array && new TextDecoder().decode(sent.body),
    ).toBe('{"name":"Harbor Home"}');
  });
  it("forwards the import list and Paste a link without a path allowlist", async () => {
    const { d, calls } = deps();
    const list = await proxyWh(req("imports?cursor=c1"), ["imports"], d);
    expect(list.status).toBe(200);
    expect(calls[0]?.url).toBe(`${MEMORY}/memory/site/v1/imports?cursor=c1`);
    expect(calls[0]?.init?.method).toBe("GET");
    const url = "https://cdn.harborhome.com/lookbook.pdf";
    const paste = await proxyWh(
      req("links", {
        method: "POST",
        body: JSON.stringify({ url, folderId: "f_boards" }),
        headers: { "content-type": "application/json" },
      }),
      ["links"],
      d,
    );
    expect(paste.status).toBe(200);
    const sent = calls[1];
    expect(sent?.url).toBe(`${MEMORY}/memory/site/v1/links`);
    expect(sent?.init?.method).toBe("POST");
    expect(
      sent?.init?.body instanceof Uint8Array &&
        new TextDecoder().decode(sent.init.body),
    ).toBe(JSON.stringify({ url, folderId: "f_boards" }));
  });
  it("refuses a pasted link from another site", async () => {
    const { d, calls } = deps();
    const r = await proxyWh(
      req("links", {
        method: "POST",
        body: JSON.stringify({ url: "https://harborhome.com" }),
        headers: {
          "content-type": "application/json",
          origin: "https://evil.example.test",
        },
      }),
      ["links"],
      d,
    );
    expect(r.status).toBe(403);
    expect(calls).toHaveLength(0);
  });
  it("refuses in the documented order", async () => {
    const { d, calls } = deps();
    expect(
      (
        await proxyWh(
          req("folders", { method: "PUT", body: "{}" }),
          ["folders"],
          d,
        )
      ).status,
    ).toBe(405);
    expect((await proxyWh(req("x"), [".."], d)).status).toBe(400);
    expect(
      (await proxyWh(req(`folders?q=${"x".repeat(501)}`), ["folders"], d))
        .status,
    ).toBe(400);
    const off = await proxyWh(
      req("folders"),
      ["folders"],
      deps({ memoryOrigin: null }).d,
    );
    expect([off.status, await codeOf(off)]).toEqual([503, "site_disabled"]);
    const cross = await proxyWh(
      req("folders", {
        method: "POST",
        body: "{}",
        headers: { origin: "https://evil.test" },
      }),
      ["folders"],
      d,
    );
    expect([cross.status, await codeOf(cross)]).toEqual([
      403,
      "forbidden_origin",
    ]);
    const big = await proxyWh(
      req("folders", {
        method: "POST",
        body: "{}",
        headers: { "content-length": String(BODY_MAX_BYTES + 1) },
      }),
      ["folders"],
      d,
    );
    expect(big.status).toBe(413);
    const longBody = await proxyWh(
      req("folders", { method: "POST", body: "x".repeat(BODY_MAX_BYTES + 1) }),
      ["folders"],
      d,
    );
    expect([longBody.status, await codeOf(longBody)]).toEqual([
      413,
      "too_large",
    ]);
    expect(calls).toHaveLength(0);
  });
  it("needs a session with an org, and the same org as the tab", async () => {
    expect(
      (await proxyWh(req("folders"), ["folders"], deps({}, { userId: null }).d))
        .status,
    ).toBe(401);
    expect(
      (await proxyWh(req("folders"), ["folders"], deps({}, { orgId: null }).d))
        .status,
    ).toBe(401);
    expect(
      (
        await proxyWh(
          req("folders"),
          ["folders"],
          deps({}, { getToken: async () => null }).d,
        )
      ).status,
    ).toBe(401);
    const moved = await proxyWh(
      req("folders", { headers: { "x-wh-workspace-id": "org_harbor" } }),
      ["folders"],
      deps().d,
    );
    expect([moved.status, await codeOf(moved)]).toEqual([
      409,
      "workspace_changed",
    ]);
  });
  it("maps upstream failures", async () => {
    const down = deps({
      fetch: Object.assign(
        async () => Promise.reject(new TypeError("refused")),
        { preconnect: () => undefined },
      ),
    });
    const r1 = await proxyWh(req("folders"), ["folders"], down.d);
    expect([r1.status, await codeOf(r1)]).toEqual([
      502,
      "upstream_unavailable",
    ]);
    const slow = deps({
      timeoutMs: 5,
      fetch: Object.assign(
        (_: RequestInfo | URL, init?: RequestInit) =>
          new Promise<Response>((_res, rej) =>
            init?.signal?.addEventListener("abort", () =>
              rej(init.signal?.reason),
            ),
          ),
        { preconnect: () => undefined },
      ),
    });
    const r2 = await proxyWh(req("folders"), ["folders"], slow.d);
    expect([r2.status, await codeOf(r2)]).toEqual([504, "upstream_timeout"]);
  });
  it("passes the upstream status and an empty 204 through", async () => {
    const gone = deps({
      fetch: Object.assign(async () => new Response(null, { status: 204 }), {
        preconnect: () => undefined,
      }),
    });
    const r = await proxyWh(
      req("refs/r1", { method: "DELETE" }),
      ["refs", "r1"],
      gone.d,
    );
    expect(r.status).toBe(204);
    expect(await r.text()).toBe("");
  });
});
