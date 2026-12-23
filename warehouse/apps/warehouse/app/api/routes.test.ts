import {
  afterAll,
  afterEach,
  beforeAll,
  describe,
  expect,
  it,
  mock,
  spyOn,
} from "bun:test";

// The session every route sees; each test sets it.
let signedIn: {
  userId: string | null;
  orgId: string | null;
  token: string | null;
} = {
  userId: "user_dev",
  orgId: "org_juniper",
  token: "tok_dev",
};
mock.module("@clerk/nextjs/server", () => ({
  auth: async () => ({
    userId: signedIn.userId,
    orgId: signedIn.orgId,
    getToken: async () => signedIn.token,
  }),
}));

const APP = "https://memory.local.app.dev.sloosh.ai";
const KEYS = [
  "MEMORY_API_ORIGIN",
  "NEXT_PUBLIC_APP_URL",
  "PRO_BACKEND_URL",
] as const;
const saved = Object.fromEntries(KEYS.map((k) => [k, process.env[k]]));

beforeAll(() => {
  process.env["MEMORY_API_ORIGIN"] = "https://memory-api.example.test";
  process.env["NEXT_PUBLIC_APP_URL"] = APP;
  process.env["PRO_BACKEND_URL"] = "https://pro.example.test/";
});

afterEach(() => {
  signedIn = { userId: "user_dev", orgId: "org_juniper", token: "tok_dev" };
  const f = globalThis.fetch;
  if ("mockRestore" in f && typeof f.mockRestore === "function")
    f.mockRestore();
  process.env["PRO_BACKEND_URL"] = "https://pro.example.test/";
});

afterAll(() => {
  for (const k of KEYS) {
    const v = saved[k];
    if (v === undefined) delete process.env[k];
    else process.env[k] = v;
  }
});

function spyFetch(res: () => Response | Promise<Response>): {
  urls: string[];
  inits: (RequestInit | undefined)[];
} {
  const urls: string[] = [];
  const inits: (RequestInit | undefined)[] = [];
  const fake = async (
    input: RequestInfo | URL,
    init?: RequestInit,
  ): Promise<Response> => {
    urls.push(String(input));
    inits.push(init);
    return res();
  };
  spyOn(globalThis, "fetch").mockImplementation(
    Object.assign(fake, { preconnect: () => undefined }),
  );
  return { urls, inits };
}

describe("/api/wh/[...path]", () => {
  it("proxies with the session's token", async () => {
    const { GET } = await import("./wh/[...path]/route");
    const seen = spyFetch(() => Response.json({ items: [], nextCursor: null }));
    const r = await GET(
      new Request(`${APP}/api/wh/folders?parentId=f_1`, {
        headers: { "x-wh-workspace-id": "org_juniper" },
      }),
      {
        params: Promise.resolve({ path: ["folders"] }),
      },
    );
    expect(r.status).toBe(200);
    expect(seen.urls).toEqual([
      "https://memory-api.example.test/memory/site/v1/folders?parentId=f_1",
    ]);
    expect(seen.inits[0]?.headers).toEqual({ authorization: "Bearer tok_dev" });
  });
  it("refuses a signed-out call before any fetch", async () => {
    const { GET } = await import("./wh/[...path]/route");
    signedIn = { userId: null, orgId: null, token: null };
    const seen = spyFetch(() => Response.json({}));
    const r = await GET(new Request(`${APP}/api/wh/folders`), {
      params: Promise.resolve({ path: ["folders"] }),
    });
    expect(r.status).toBe(401);
    expect(seen.urls).toHaveLength(0);
  });
});

describe("/api/sync", () => {
  const syncReq = (origin: string | null = APP): Request =>
    new Request(`${APP}/api/sync`, {
      method: "POST",
      headers: origin ? { origin } : {},
    });
  it("posts to pro-backend with the token", async () => {
    const { POST } = await import("./sync/route");
    const seen = spyFetch(() => new Response(null, { status: 200 }));
    const r = await POST(syncReq());
    expect(r.status).toBe(200);
    expect(seen.urls).toEqual([
      "https://pro.example.test/auth/sync?app=sloosh",
    ]);
    expect(seen.inits[0]?.headers).toEqual({ authorization: "Bearer tok_dev" });
  });
  it("answers 502 sync_failed when pro-backend fails", async () => {
    const { POST } = await import("./sync/route");
    spyFetch(() => new Response(null, { status: 500 }));
    const r = await POST(syncReq());
    expect(r.status).toBe(502);
    expect(await r.json()).toMatchObject({ error: { code: "sync_failed" } });
  });
  it("answers 401 signed out and 503 unconfigured", async () => {
    const { POST } = await import("./sync/route");
    signedIn = { userId: null, orgId: null, token: null };
    expect((await POST(syncReq())).status).toBe(401);
    signedIn = { userId: "user_dev", orgId: null, token: "tok_dev" };
    delete process.env["PRO_BACKEND_URL"];
    expect((await POST(syncReq())).status).toBe(503);
  });
  it("answers 403 to a post from another site, and calls nothing", async () => {
    const { POST } = await import("./sync/route");
    const seen = spyFetch(() => new Response(null, { status: 200 }));
    const r = await POST(syncReq("https://evil.example.test"));
    expect(r.status).toBe(403);
    expect(await r.json()).toMatchObject({
      error: { code: "forbidden_origin" },
    });
    expect((await POST(syncReq(null))).status).toBe(403);
    expect(seen.urls).toHaveLength(0);
  });
});

describe("/api/health", () => {
  it("is ok", async () => {
    const { GET } = await import("./health/route");
    const r = GET();
    expect(r.status).toBe(200);
    expect(await r.json()).toEqual({ ok: true });
  });
});
