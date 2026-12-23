import { afterEach, beforeEach, describe, expect, it, spyOn } from "bun:test";
import { MeSchema } from "@/lib/contract";
import type { UserEmails } from "@/components/auth/logic";
import {
  createOrg,
  finishSetup,
  getMe,
  REUSE_WINDOW_MS,
  type OrgMembership,
  type OrgsDeps,
} from "./handlers";

const APP = "https://memory.local.app.dev.sloosh.ai";
const PRO = "https://pro.example.test";

const userWith = (email: string, verified = true): UserEmails => ({
  primaryEmailAddressId: "em_1",
  emailAddresses: [
    { id: "em_0", emailAddress: "mira@northwind.example", verified: true },
    { id: "em_1", emailAddress: email, verified },
  ],
});

const STAFF = userWith("dev.rao@shopos.ai");
const CLIENT = userWith("mira@northwind.example");

const NORTHWIND: OrgMembership = {
  orgId: "org_northwind",
  name: "Northwind Apparel",
  role: "org:admin",
  publicMetadata: { warehouse: { enabled: true, setupDone: false } },
};
const HARBOR: OrgMembership = {
  orgId: "org_harbor",
  name: "Harbor Home",
  role: "org:member",
  publicMetadata: { warehouse: { enabled: true, setupDone: true } },
};
const JUNIPER: OrgMembership = {
  orgId: "org_juniper",
  name: "Juniper Kids",
  role: "org:owner",
  publicMetadata: { other: 1 },
};

interface Fake {
  deps: OrgsDeps;
  fetched: { url: string; init: RequestInit }[];
  merged: { orgId: string; meta: Record<string, unknown> }[];
}

function fake(
  opts: {
    user?: UserEmails;
    userId?: string | null;
    orgId?: string | null;
    memberships?: OrgMembership[];
    pro?: () => Response;
    mergeFails?: number;
  } = {},
): Fake {
  const fetched: Fake["fetched"] = [];
  const merged: Fake["merged"] = [];
  let failsLeft = opts.mergeFails ?? 0;
  const deps: OrgsDeps = {
    session: async () => ({
      userId: opts.userId === undefined ? "user_dev" : opts.userId,
      orgId: opts.orgId === undefined ? null : opts.orgId,
      getToken: async () => "tok_dev",
    }),
    directory: {
      user: async () => opts.user ?? STAFF,
      memberships: async () => opts.memberships ?? [],
      mergeOrgMetadata: async (orgId, meta) => {
        if (failsLeft > 0) {
          failsLeft--;
          throw new Error("clerk down");
        }
        merged.push({ orgId, meta });
      },
    },
    appOrigin: APP,
    proBackendOrigin: PRO,
    fetch: async (url, init) => {
      fetched.push({ url, init });
      return (
        opts.pro ??
        (() =>
          Response.json({
            id: "org_new",
            name: "Northwind Apparel",
            slug: "northwind-apparel",
          }))
      )();
    },
  };
  return { deps, fetched, merged };
}

const post = (body: unknown, origin: string | null = APP): Request =>
  new Request(`${APP}/api/orgs`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      ...(origin ? { origin } : {}),
    },
    body: JSON.stringify(body),
  });

const patch = (
  body: unknown,
  ws: string | null = "org_northwind",
  origin = APP,
): Request =>
  new Request(`${APP}/api/orgs`, {
    method: "PATCH",
    headers: {
      "content-type": "application/json",
      origin,
      ...(ws ? { "x-wh-workspace-id": ws } : {}),
    },
    body: JSON.stringify(body),
  });

const errCode = async (r: Response): Promise<string> => {
  const body: unknown = await r.json();
  if (typeof body === "object" && body !== null && "error" in body) {
    const e = body.error;
    if (typeof e === "object" && e !== null && "code" in e)
      return String(e.code);
  }
  return "";
};

describe("GET /api/me", () => {
  it("lists every workspace with its site role; one with no Warehouse record is ready", async () => {
    const f = fake({
      user: CLIENT,
      orgId: "org_harbor",
      memberships: [NORTHWIND, JUNIPER, HARBOR],
    });
    const r = await getMe(new Request(`${APP}/api/me`), f.deps);
    expect(r.status).toBe(200);
    expect(r.headers.get("cache-control")).toBe("no-store");
    const me = MeSchema.parse(await r.json());
    expect(me).toEqual({
      userId: "user_dev",
      email: "mira@northwind.example",
      isStaff: false,
      activeOrgId: "org_harbor",
      orgs: [
        {
          id: "org_harbor",
          name: "Harbor Home",
          role: "member",
          setupDone: true,
        },
        {
          id: "org_juniper",
          name: "Juniper Kids",
          role: "owner",
          setupDone: true,
        },
        {
          id: "org_northwind",
          name: "Northwind Apparel",
          role: "owner",
          setupDone: false,
        },
      ],
    });
  });

  it("marks staff only for a verified @shopos.ai primary email", async () => {
    const staff = await getMe(new Request(`${APP}/api/me`), fake().deps);
    expect(MeSchema.parse(await staff.json()).isStaff).toBe(true);
    const unverified = fake({ user: userWith("dev.rao@shopos.ai", false) });
    const r = await getMe(new Request(`${APP}/api/me`), unverified.deps);
    expect(MeSchema.parse(await r.json()).isStaff).toBe(false);
  });

  it("answers 401 when signed out, and a pending session has no active org", async () => {
    const out = await getMe(
      new Request(`${APP}/api/me`),
      fake({ userId: null }).deps,
    );
    expect(out.status).toBe(401);
    const pending = await getMe(new Request(`${APP}/api/me`), fake().deps);
    expect(MeSchema.parse(await pending.json()).activeOrgId).toBeNull();
  });

  it("answers 502 when Clerk fails", async () => {
    const f = fake();
    f.deps.directory.memberships = async () => {
      throw new Error("clerk down");
    };
    const r = await getMe(new Request(`${APP}/api/me`), f.deps);
    expect(r.status).toBe(502);
  });
});

describe("POST /api/orgs", () => {
  it("refuses a caller who is not staff, before pro-backend", async () => {
    const f = fake({ user: CLIENT });
    const r = await createOrg(post({ name: "Northwind Apparel" }), f.deps);
    expect(r.status).toBe(403);
    expect(await errCode(r)).toBe("staff_only");
    expect(f.fetched).toHaveLength(0);
    expect(f.merged).toHaveLength(0);
  });

  it("refuses a write from another origin", async () => {
    const f = fake();
    const r = await createOrg(
      post({ name: "Northwind Apparel" }, "https://evil.example"),
      f.deps,
    );
    expect(r.status).toBe(403);
    expect(await errCode(r)).toBe("forbidden_origin");
    const none = await createOrg(
      post({ name: "Northwind Apparel" }, null),
      f.deps,
    );
    expect(none.status).toBe(403);
    expect(f.fetched).toHaveLength(0);
  });

  it("makes the org in pro-backend, then marks its set-up as not done", async () => {
    const f = fake();
    const r = await createOrg(post({ name: "  Northwind Apparel " }), f.deps);
    expect(r.status).toBe(201);
    expect(await r.json()).toEqual({
      id: "org_new",
      name: "Northwind Apparel",
    });
    expect(f.fetched.map((x) => x.url)).toEqual([
      `${PRO}/workspaces?name=Northwind%20Apparel&app=sloosh`,
    ]);
    expect(f.fetched[0]?.init.method).toBe("POST");
    expect(f.fetched[0]?.init.headers).toEqual({
      authorization: "Bearer tok_dev",
    });
    expect(f.merged).toEqual([
      {
        orgId: "org_new",
        meta: { warehouse: { enabled: true, setupDone: false } },
      },
    ]);
  });

  it("retries the metadata once, then reports enable_failed", async () => {
    const once = fake({ mergeFails: 1 });
    const ok = await createOrg(post({ name: "Harbor Home" }), once.deps);
    expect(ok.status).toBe(201);
    expect(once.merged).toHaveLength(1);
    const twice = fake({ mergeFails: 2 });
    const bad = await createOrg(post({ name: "Harbor Home" }), twice.deps);
    expect(bad.status).toBe(502);
    const body = await bad.json();
    expect(body.error.code).toBe("enable_failed");
    // Try again is safe now (it reuses the brand), so the copy says so.
    expect(body.error.message).toContain("Try again");
    expect(body.error.message).not.toContain("ShopOS");
    expect(twice.fetched).toHaveLength(1);
  });

  describe("a retry after a brand was made", () => {
    const NOW = Date.UTC(2026, 11, 16, 9, 0, 0);
    // The brand a first try made: pro-backend answered, the metadata write failed.
    const made = (over: Partial<OrgMembership> = {}): OrgMembership => ({
      orgId: "org_made",
      name: "Harbor Home",
      role: "org:admin",
      publicMetadata: {},
      createdAt: NOW - 60_000,
      createdBy: "user_dev",
      ...over,
    });
    const at = (memberships: OrgMembership[]): Fake => {
      const f = fake({ memberships });
      f.deps.now = () => NOW;
      return f;
    };

    it("marks that brand instead of making another", async () => {
      const f = at([NORTHWIND, made()]);
      const r = await createOrg(post({ name: " harbor home " }), f.deps);
      expect(r.status).toBe(201);
      expect(await r.json()).toEqual({ id: "org_made", name: "Harbor Home" });
      expect(f.fetched).toHaveLength(0);
      expect(f.merged).toEqual([
        {
          orgId: "org_made",
          meta: { warehouse: { enabled: true, setupDone: false } },
        },
      ]);
    });

    it("reuses a brand marked but not set up, newest first", async () => {
      const f = at([
        made({ orgId: "org_older", createdAt: NOW - 120_000 }),
        made({
          publicMetadata: { warehouse: { enabled: true, setupDone: false } },
        }),
      ]);
      const r = await createOrg(post({ name: "Harbor Home" }), f.deps);
      expect(await r.json()).toEqual({ id: "org_made", name: "Harbor Home" });
      expect(f.fetched).toHaveLength(0);
    });

    it("makes a new brand when the old one is not a fresh, unfinished one of the caller's", async () => {
      for (const other of [
        made({ createdBy: "user_lena" }),
        made({ createdBy: null }),
        made({ createdAt: NOW - REUSE_WINDOW_MS }),
        made({ createdAt: undefined }),
        made({ name: "Juniper Kids" }),
        made({ role: "org:member" }),
        made({
          publicMetadata: { warehouse: { enabled: true, setupDone: true } },
        }),
      ]) {
        const f = at([other]);
        const r = await createOrg(post({ name: "Harbor Home" }), f.deps);
        expect(r.status).toBe(201);
        expect(await r.json()).toEqual({
          id: "org_new",
          name: "Northwind Apparel",
        });
        expect(f.fetched).toHaveLength(1);
      }
    });
  });

  describe("when pro-backend fails", () => {
    const logged: string[] = [];
    let spy: ReturnType<typeof spyOn> | null = null;
    beforeEach(() => {
      logged.length = 0;
      spy = spyOn(console, "error").mockImplementation(
        (line: unknown) => void logged.push(String(line)),
      );
    });
    afterEach(() => spy?.mockRestore());

    it("says a timed-out create may still finish, and logs it", async () => {
      const f = fake();
      f.deps.fetch = async () => {
        throw new DOMException("The operation timed out.", "TimeoutError");
      };
      const r = await createOrg(post({ name: "Harbor Home" }), f.deps);
      expect(r.status).toBe(504);
      const body = await r.json();
      expect(body.error.code).toBe("create_failed");
      expect(body.error.message).toContain("Wait a minute");
      expect(f.merged).toHaveLength(0);
      expect(logged).toEqual([
        "[warehouse] POST /api/orgs answered 504: TimeoutError",
      ]);
    });

    it("logs a network failure without its message", async () => {
      const f = fake();
      f.deps.fetch = async () => {
        throw new TypeError("fetch failed for mira@northwind.example");
      };
      const r = await createOrg(post({ name: "Harbor Home" }), f.deps);
      expect(r.status).toBe(502);
      expect(await errCode(r)).toBe("create_failed");
      expect(logged).toEqual([
        "[warehouse] POST /api/orgs answered 502: TypeError",
      ]);
    });
  });

  it("maps pro-backend's limits", async () => {
    const limit = fake({
      pro: () =>
        Response.json({ code: "org_creation_limit_exceeded" }, { status: 409 }),
    });
    const a = await createOrg(post({ name: "Juniper Kids" }), limit.deps);
    expect(a.status).toBe(409);
    expect(await errCode(a)).toBe("org_limit");
    const plan = fake({
      pro: () =>
        Response.json({ code: "FEATURE_NOT_ALLOWED" }, { status: 402 }),
    });
    const b = await createOrg(post({ name: "Juniper Kids" }), plan.deps);
    expect(b.status).toBe(403);
    expect(await errCode(b)).toBe("brand_limit");
    expect(plan.merged).toHaveLength(0);
    const down = fake({ pro: () => new Response("", { status: 500 }) });
    const c = await createOrg(post({ name: "Juniper Kids" }), down.deps);
    expect(c.status).toBe(502);
    expect(await errCode(c)).toBe("create_failed");
  });

  it("checks the name", async () => {
    const f = fake();
    for (const body of [
      {},
      { name: "  " },
      { name: "x".repeat(101) },
      {
        name: "Harbor Home",
        extra: 1,
      },
    ]) {
      const r = await createOrg(post(body), f.deps);
      expect(r.status).toBe(422);
    }
    expect(f.fetched).toHaveLength(0);
  });

  it("answers 503 when pro-backend is not configured", async () => {
    const f = fake();
    f.deps.proBackendOrigin = null;
    const r = await createOrg(post({ name: "Harbor Home" }), f.deps);
    expect(r.status).toBe(503);
  });
});

describe("PATCH /api/orgs", () => {
  it("refuses a caller who is not staff", async () => {
    const f = fake({
      user: CLIENT,
      orgId: "org_northwind",
      memberships: [NORTHWIND],
    });
    const r = await finishSetup(patch({ setupDone: true }), f.deps);
    expect(r.status).toBe(403);
    expect(await errCode(r)).toBe("staff_only");
    expect(f.merged).toHaveLength(0);
  });

  it("marks set-up done for the session's brand", async () => {
    const f = fake({ orgId: "org_northwind", memberships: [NORTHWIND] });
    const r = await finishSetup(patch({ setupDone: true }), f.deps);
    expect(r.status).toBe(200);
    expect(f.merged).toEqual([
      { orgId: "org_northwind", meta: { warehouse: { setupDone: true } } },
    ]);
  });

  it("works for a workspace that has no Warehouse record yet", async () => {
    const f = fake({ orgId: "org_juniper", memberships: [JUNIPER] });
    const r = await finishSetup(
      patch({ setupDone: true }, "org_juniper"),
      f.deps,
    );
    expect(r.status).toBe(200);
    expect(f.merged).toEqual([
      { orgId: "org_juniper", meta: { warehouse: { setupDone: true } } },
    ]);
  });

  it("refuses a brand the caller is not in", async () => {
    const f = fake({ orgId: "org_northwind", memberships: [HARBOR] });
    const r = await finishSetup(patch({ setupDone: true }), f.deps);
    expect(r.status).toBe(403);
    expect(await errCode(r)).toBe("workspace_required");
    expect(f.merged).toHaveLength(0);
  });

  it("needs the brand header to match an open brand", async () => {
    const moved = fake({ orgId: "org_northwind", memberships: [NORTHWIND] });
    const a = await finishSetup(
      patch({ setupDone: true }, "org_harbor"),
      moved.deps,
    );
    expect(a.status).toBe(409);
    const none = fake({ orgId: null });
    const c = await finishSetup(patch({ setupDone: true }, null), none.deps);
    expect(c.status).toBe(403);
    expect(moved.merged).toHaveLength(0);
  });

  it("takes only setupDone: true", async () => {
    const f = fake({ orgId: "org_northwind", memberships: [NORTHWIND] });
    const r = await finishSetup(patch({ setupDone: false }), f.deps);
    expect(r.status).toBe(422);
    expect(f.merged).toHaveLength(0);
  });
});
