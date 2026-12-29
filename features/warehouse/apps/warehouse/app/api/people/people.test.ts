import { describe, expect, it } from "bun:test";
import {
  invitePerson,
  listPeople,
  peoplePath,
  sortPeople,
  type Directory,
  type Invite,
  type Member,
  type PeopleDeps,
} from "./handlers";
import {
  canEditRow,
  refuseLastOwner,
  refuseRemoval,
  refuseRoleChange,
} from "./rules";

const APP = "https://memory.local.app.dev.sloosh.ai";
const PRO = "https://pro.example.test";
const ORG = "org_northwind";

const MIRA: Member = {
  userId: "user_mira",
  role: "org:owner",
  firstName: "Mira",
  lastName: "Shah",
  email: "mira@northwind.test",
};
const DEV: Member = {
  userId: "user_dev",
  role: "org:admin",
  firstName: "Dev",
  lastName: "Rao",
  email: "dev@northwind.test",
};
const LENA: Member = {
  userId: "user_lena",
  role: "org:member",
  firstName: "Lena",
  lastName: "Park",
  email: "Lena@Northwind.test",
};
const OMAR_INVITE: Invite = {
  id: "orginv_omar",
  email: "omar@northwind.test",
  role: "org:member",
};

interface Calls {
  setRole: [string, string][];
  removed: string[];
  revoked: string[];
  renamed: string[];
  fetched: { url: string; init: RequestInit }[];
}

function setup(
  opts: {
    caller?: string;
    members?: Member[];
    invites?: Invite[];
    pro?: () => Response;
    appOrigin?: string | null;
  } = {},
) {
  const members = opts.members ?? [MIRA, DEV, LENA];
  let invites = opts.invites ?? [OMAR_INVITE];
  const calls: Calls = {
    setRole: [],
    removed: [],
    revoked: [],
    renamed: [],
    fetched: [],
  };
  const directory: Directory = {
    members: async () => members,
    invites: async () => invites,
    setRole: async (_org, userId, role) => {
      calls.setRole.push([userId, role]);
    },
    removeMember: async (_org, userId) => {
      calls.removed.push(userId);
    },
    revokeInvite: async (_org, id) => {
      calls.revoked.push(id);
      invites = invites.filter((i) => i.id !== id);
    },
    renameOrg: async (_org, name) => {
      calls.renamed.push(name);
      return name;
    },
  };
  const deps: PeopleDeps = {
    session: async () => ({
      userId: opts.caller ?? DEV.userId,
      orgId: ORG,
      getToken: async () => "tok_caller",
    }),
    directory,
    appOrigin: opts.appOrigin === undefined ? APP : opts.appOrigin,
    proBackendOrigin: PRO,
    fetch: async (url, init) => {
      calls.fetched.push({ url, init });
      return opts.pro
        ? opts.pro()
        : Response.json({
            id: "orginv_new",
            email: "juniper@northwind.test",
            role: "org:member",
            status: "pending",
          });
    },
  };
  return { deps, calls };
}

function req(
  method: string,
  path: string,
  body?: unknown,
  headers: Record<string, string> = {},
): Request {
  return new Request(`${APP}/api/people${path}`, {
    method,
    body: body === undefined ? undefined : JSON.stringify(body),
    headers: {
      origin: APP,
      "x-wh-workspace-id": ORG,
      "content-type": "application/json",
      ...headers,
    },
  });
}

async function errorOf(
  res: Response,
): Promise<{ code: string; message: string; details?: unknown }> {
  const body: unknown = await res.json();
  if (
    typeof body === "object" &&
    body !== null &&
    "error" in body &&
    typeof body.error === "object" &&
    body.error !== null &&
    "code" in body.error &&
    typeof body.error.code === "string" &&
    "message" in body.error &&
    typeof body.error.message === "string"
  )
    return {
      code: body.error.code,
      message: body.error.message,
      details: "details" in body.error ? body.error.details : undefined,
    };
  throw new Error("not an error envelope");
}

describe("people rules", () => {
  it("refuses a member", () => {
    expect(refuseRemoval([MIRA, DEV, LENA], "org:member", DEV)?.code).toBe(
      "owner_only",
    );
  });
  it("refuses an admin acting on an owner", () => {
    expect(
      refuseRoleChange([MIRA, DEV, LENA], "org:admin", MIRA, "org:member")
        ?.status,
    ).toBe(403);
    expect(refuseRemoval([MIRA, DEV, LENA], "org:admin", MIRA)?.status).toBe(
      403,
    );
  });
  it("lets an owner act on an owner when another owner stays", () => {
    expect(
      refuseRoleChange([MIRA, DEV, LENA], "org:owner", MIRA, "org:member"),
    ).toBeNull();
  });
  it("refuses leaving no owner", () => {
    expect(refuseLastOwner([DEV, LENA], DEV.userId, "org:member")?.code).toBe(
      "invalid_input",
    );
    expect(refuseLastOwner([DEV, LENA], DEV.userId, null)).not.toBeNull();
    expect(refuseLastOwner([DEV, LENA], LENA.userId, null)).toBeNull();
    expect(refuseLastOwner([DEV, LENA], LENA.userId, "org:admin")).toBeNull();
  });
  it("only sets org:admin or org:member", () => {
    expect(
      refuseRoleChange([MIRA, DEV, LENA], "org:owner", LENA, "org:owner")
        ?.message,
    ).toBe("Pick Owner or Can edit.");
  });
  it("hides the menu on your own row and on an owner for an admin", () => {
    expect(canEditRow("org:admin", "org:member", true)).toBe(false);
    expect(canEditRow("org:admin", "org:owner", false)).toBe(false);
    expect(canEditRow("org:owner", "org:owner", false)).toBe(true);
    expect(canEditRow("org:member", "org:member", false)).toBe(false);
  });
});

describe("GET /api/people", () => {
  it("lists owners, then people who can edit, then invites", async () => {
    const { deps } = setup();
    const res = await listPeople(req("GET", ""), deps);
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toBe("no-store");
    const body: unknown = await res.json();
    expect(body).toEqual({
      viewer: { userId: "user_dev", role: "owner", canManage: true },
      people: [
        {
          id: "user_dev",
          kind: "member",
          name: "Dev Rao",
          email: "dev@northwind.test",
          role: "owner",
          you: true,
          canEdit: false,
        },
        {
          id: "user_mira",
          kind: "member",
          name: "Mira Shah",
          email: "mira@northwind.test",
          role: "owner",
          you: false,
          canEdit: false,
        },
        {
          id: "user_lena",
          kind: "member",
          name: "Lena Park",
          email: "lena@northwind.test",
          role: "member",
          you: false,
          canEdit: true,
        },
        {
          id: "orginv_omar",
          kind: "invite",
          name: null,
          email: "omar@northwind.test",
          role: "member",
          you: false,
          canEdit: true,
        },
      ],
    });
  });

  it("shows a member the people but no invites", async () => {
    const { deps } = setup({ caller: LENA.userId });
    const res = await listPeople(req("GET", ""), deps);
    const body: unknown = await res.json();
    expect(body).toMatchObject({
      viewer: { role: "member", canManage: false },
    });
    expect(JSON.stringify(body)).not.toContain("orginv_omar");
  });

  it("answers 409 when the tab names another brand", async () => {
    const { deps } = setup();
    const res = await listPeople(
      req("GET", "", undefined, { "x-wh-workspace-id": "org_harbor" }),
      deps,
    );
    expect(res.status).toBe(409);
    expect((await errorOf(res)).code).toBe("workspace_changed");
  });
});

describe("POST /api/people (invite)", () => {
  it("invites through pro-backend with redirect=warehouse", async () => {
    const { deps, calls } = setup();
    const res = await invitePerson(
      req("POST", "", { email: " Juniper@Northwind.test ", role: "member" }),
      deps,
    );
    expect(res.status).toBe(201);
    expect(await res.json()).toEqual({
      id: "orginv_new",
      email: "juniper@northwind.test",
      role: "member",
    });
    const call = calls.fetched[0];
    if (!call) throw new Error("no pro-backend call");
    const url = new URL(call.url);
    expect(url.origin).toBe(PRO);
    expect(url.pathname).toBe(`/workspaces/${ORG}/invite`);
    expect(url.searchParams.get("email")).toBe("juniper@northwind.test");
    expect(url.searchParams.get("role")).toBe("org:member");
    expect(url.searchParams.get("redirect")).toBe("warehouse");
    expect(call.init.redirect).toBe("error");
    const headers = new Headers(call.init.headers);
    expect(headers.get("authorization")).toBe("Bearer tok_caller");
    expect(headers.get("origin")).toBeNull();
    expect(headers.get("cookie")).toBeNull();
  });

  it("invites an Owner as org:admin", async () => {
    const { deps, calls } = setup();
    await invitePerson(
      req("POST", "", { email: "harbor@northwind.test", role: "owner" }),
      deps,
    );
    expect(new URL(calls.fetched[0]?.url ?? PRO).searchParams.get("role")).toBe(
      "org:admin",
    );
  });

  it("refuses a member with 403 and calls nothing", async () => {
    const { deps, calls } = setup({ caller: LENA.userId });
    const res = await invitePerson(
      req("POST", "", { email: "harbor@northwind.test", role: "member" }),
      deps,
    );
    expect(res.status).toBe(403);
    expect((await errorOf(res)).code).toBe("owner_only");
    expect(calls.fetched).toHaveLength(0);
  });

  it("refuses a foreign origin with 403", async () => {
    const { deps, calls } = setup();
    const res = await invitePerson(
      req(
        "POST",
        "",
        { email: "harbor@northwind.test", role: "member" },
        { origin: "https://evil.example.test" },
      ),
      deps,
    );
    expect(res.status).toBe(403);
    expect((await errorOf(res)).code).toBe("forbidden_origin");
    expect(calls.fetched).toHaveLength(0);
  });

  it("refuses someone already here, member or invited", async () => {
    const { deps, calls } = setup();
    for (const email of ["lena@northwind.test", "OMAR@northwind.test"]) {
      const res = await invitePerson(
        req("POST", "", { email, role: "member" }),
        deps,
      );
      expect(res.status).toBe(422);
      expect((await errorOf(res)).message).toBe("They’re already here.");
    }
    expect(calls.fetched).toHaveLength(0);
  });

  it("refuses a bad email or extra keys", async () => {
    const { deps } = setup();
    const bad = await invitePerson(
      req("POST", "", { email: "lena", role: "member" }),
      deps,
    );
    expect(bad.status).toBe(422);
    const extra = await invitePerson(
      req("POST", "", {
        email: "harbor@northwind.test",
        role: "member",
        orgId: "org_harbor",
      }),
      deps,
    );
    expect(extra.status).toBe(422);
  });

  it("passes SEAT_LIMIT_REACHED through as 409 with the seat counts", async () => {
    const { deps } = setup({
      pro: () =>
        Response.json(
          {
            detail: {
              code: "SEAT_LIMIT_REACHED",
              message: "All seats are used.",
              seats: 3,
              members: 3,
              pending_invitations: 0,
            },
          },
          { status: 409 },
        ),
    });
    const res = await invitePerson(
      req("POST", "", { email: "harbor@northwind.test", role: "member" }),
      deps,
    );
    expect(res.status).toBe(409);
    expect(await errorOf(res)).toEqual({
      code: "SEAT_LIMIT_REACHED",
      message: "All seats are taken. Ask ShopOS for more.",
      details: { seats: 3, members: 3, pendingInvitations: 0 },
    });
  });

  it("says the seats are taken when pro-backend answers 402", async () => {
    const answers = [
      Response.json(
        { detail: { code: "SUBSCRIPTION_NOT_ACTIVE" } },
        { status: 402 },
      ),
      Response.json(
        { detail: { code: "ENTITLEMENT_EXCEEDED", message: "Upgrade." } },
        { status: 402 },
      ),
      Response.json({ detail: "Payment Required" }, { status: 402 }),
    ];
    for (const answer of answers) {
      const { deps } = setup({ pro: () => answer });
      const res = await invitePerson(
        req("POST", "", { email: "harbor@northwind.test", role: "member" }),
        deps,
      );
      expect(res.status).toBe(409);
      expect(await errorOf(res)).toEqual({
        code: "SEAT_LIMIT_REACHED",
        message: "All seats are taken. Ask ShopOS for more.",
      });
    }
  });

  it("maps other pro-backend failures", async () => {
    const cases: [Response, number, string][] = [
      [Response.json({ detail: "no" }, { status: 403 }), 403, "owner_only"],
      [Response.json({ detail: [] }, { status: 422 }), 422, "invalid_input"],
      [
        Response.json({ detail: "Internal Server Error" }, { status: 500 }),
        502,
        "upstream_unavailable",
      ],
    ];
    for (const [answer, status, code] of cases) {
      const { deps } = setup({ pro: () => answer });
      const res = await invitePerson(
        req("POST", "", { email: "harbor@northwind.test", role: "member" }),
        deps,
      );
      expect(res.status).toBe(status);
      expect((await errorOf(res)).code).toBe(code);
    }
  });
});

describe("/api/people/<path>", () => {
  it("changes a role", async () => {
    const { deps, calls } = setup();
    const res = await peoplePath(
      req("PATCH", "/members/user_lena", { role: "owner" }),
      ["members", "user_lena"],
      deps,
    );
    expect(res.status).toBe(200);
    expect(calls.setRole).toEqual([["user_lena", "org:admin"]]);
  });

  it("refuses a member changing a role (403)", async () => {
    const { deps, calls } = setup({ caller: LENA.userId });
    const res = await peoplePath(
      req("PATCH", "/members/user_dev", { role: "member" }),
      ["members", "user_dev"],
      deps,
    );
    expect(res.status).toBe(403);
    expect(calls.setRole).toHaveLength(0);
  });

  it("refuses an admin acting on an owner (403)", async () => {
    const { deps, calls } = setup();
    const demote = await peoplePath(
      req("PATCH", "/members/user_mira", { role: "member" }),
      ["members", "user_mira"],
      deps,
    );
    expect(demote.status).toBe(403);
    const remove = await peoplePath(
      req("DELETE", "/members/user_mira"),
      ["members", "user_mira"],
      deps,
    );
    expect(remove.status).toBe(403);
    const ownerInvite = setup({
      invites: [
        { id: "orginv_x", email: "x@northwind.test", role: "org:owner" },
      ],
    });
    const cancel = await peoplePath(
      req("DELETE", "/invites/orginv_x"),
      ["invites", "orginv_x"],
      ownerInvite.deps,
    );
    expect(cancel.status).toBe(403);
    expect(calls.setRole).toHaveLength(0);
    expect(calls.removed).toHaveLength(0);
    expect(ownerInvite.calls.revoked).toHaveLength(0);
  });

  it("refuses removing or demoting the last owner", async () => {
    const { deps, calls } = setup({ members: [DEV, LENA] });
    const demote = await peoplePath(
      req("PATCH", "/members/user_dev", { role: "member" }),
      ["members", "user_dev"],
      deps,
    );
    expect(demote.status).toBe(422);
    expect((await errorOf(demote)).message).toBe(
      "A brand needs at least one owner. Make someone else an owner first.",
    );
    const remove = await peoplePath(
      req("DELETE", "/members/user_dev"),
      ["members", "user_dev"],
      deps,
    );
    expect(remove.status).toBe(422);
    expect(calls.setRole).toHaveLength(0);
    expect(calls.removed).toHaveLength(0);
  });

  it("removes a member and cancels an invite", async () => {
    const { deps, calls } = setup();
    const remove = await peoplePath(
      req("DELETE", "/members/user_lena"),
      ["members", "user_lena"],
      deps,
    );
    expect(remove.status).toBe(204);
    expect(calls.removed).toEqual(["user_lena"]);
    const cancel = await peoplePath(
      req("DELETE", "/invites/orginv_omar"),
      ["invites", "orginv_omar"],
      deps,
    );
    expect(cancel.status).toBe(204);
    expect(calls.revoked).toEqual(["orginv_omar"]);
  });

  it("resends an invite as cancel + invite again", async () => {
    const { deps, calls } = setup();
    const res = await peoplePath(
      req("POST", "/invites/orginv_omar/resend", { role: "owner" }),
      ["invites", "orginv_omar", "resend"],
      deps,
    );
    expect(res.status).toBe(201);
    expect(calls.revoked).toEqual(["orginv_omar"]);
    const url = new URL(calls.fetched[0]?.url ?? PRO);
    expect(url.searchParams.get("email")).toBe("omar@northwind.test");
    expect(url.searchParams.get("role")).toBe("org:admin");
  });

  it("renames the brand for an owner only", async () => {
    const owner = setup();
    const ok = await peoplePath(
      req("PATCH", "/brand", { name: "  Harbor Home " }),
      ["brand"],
      owner.deps,
    );
    expect(ok.status).toBe(200);
    expect(await ok.json()).toEqual({ name: "Harbor Home" });
    const member = setup({ caller: LENA.userId });
    const no = await peoplePath(
      req("PATCH", "/brand", { name: "Harbor Home" }),
      ["brand"],
      member.deps,
    );
    expect(no.status).toBe(403);
    expect(member.calls.renamed).toHaveLength(0);
  });

  it("answers 404 for unknown paths and unsafe ids", async () => {
    const { deps } = setup();
    for (const [method, path] of [
      ["GET", ["members"]],
      ["DELETE", ["members", "../x"]],
      ["POST", ["orgs"]],
    ] as const) {
      const res = await peoplePath(req(method, "/x"), path, deps);
      expect(res.status).toBe(404);
    }
  });

  it("refuses a foreign origin before reading anything", async () => {
    const { deps, calls } = setup();
    const res = await peoplePath(
      req("DELETE", "/members/user_lena", undefined, {
        origin: "https://evil.example.test",
      }),
      ["members", "user_lena"],
      deps,
    );
    expect(res.status).toBe(403);
    expect(calls.removed).toHaveLength(0);
  });
});

describe("sortPeople", () => {
  it("sorts by name or email within a tier", () => {
    const sorted = sortPeople([
      {
        id: "b",
        kind: "member",
        name: null,
        email: "omar@northwind.test",
        role: "member",
        you: false,
        canEdit: true,
      },
      {
        id: "a",
        kind: "member",
        name: "Lena Park",
        email: "lena@northwind.test",
        role: "member",
        you: false,
        canEdit: true,
      },
    ]);
    expect(sorted.map((p) => p.id)).toEqual(["a", "b"]);
  });
});
