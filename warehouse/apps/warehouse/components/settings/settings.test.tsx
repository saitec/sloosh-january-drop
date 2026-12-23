import { afterEach, beforeEach, describe, expect, it, mock } from "bun:test";
import type { ReactNode } from "react";
import type { SiteImport } from "@/lib/contract";
import type { People, Person } from "./contract";

// ---- Clerk and Next stand-ins ----

let segment: string | null = "people";
const pushed: string[] = [];
const userUpdates: unknown[] = [];
let signedOutTo: string | null = null;

mock.module("@clerk/nextjs", () => ({
  useAuth: () => ({ orgId: "org_harbor", isLoaded: true, isSignedIn: true }),
  useUser: () => ({
    isLoaded: true,
    user: {
      fullName: "Mira Shah",
      primaryEmailAddress: { emailAddress: "mira@harbor.example" },
      update: (v: unknown) => {
        userUpdates.push(v);
        return Promise.resolve();
      },
    },
  }),
  useClerk: () => ({
    signOut: (o: { redirectUrl: string }) => {
      signedOutTo = o.redirectUrl;
      return Promise.resolve();
    },
  }),
  useOrganization: () => ({
    organization: { name: "Harbor Home", reload: () => Promise.resolve() },
  }),
}));
mock.module("next/navigation", () => ({
  useRouter: () => ({
    push: (href: string) => {
      pushed.push(href);
    },
    replace: () => undefined,
    prefetch: () => undefined,
  }),
  usePathname: () => `/settings/${segment ?? ""}`,
  useSelectedLayoutSegment: () => segment,
}));
mock.module("next/link", () => ({
  default: ({
    href,
    children,
    className,
  }: {
    href: string;
    children: ReactNode;
    className?: string;
  }) => (
    <a href={href} className={className}>
      {children}
    </a>
  ),
}));

const { act, cleanup, fireEvent, render, waitFor } =
  await import("@testing-library/react");
const { QueryClientProvider } = await import("@tanstack/react-query");
const { makeQueryClient } = await import("@/lib/hooks");
const { getUi, markReadActive, resetUi, toggleMenu } =
  await import("@/lib/store");
const { getSubject, resetSubject } =
  await import("@/components/dialogs/subject");
const { SettingsFrame } = await import("./SettingsFrame");
const { PersonRow, PeopleSection } = await import("./PeopleSection");
const { AccountSection } = await import("./AccountSection");
const { ReadList, WarehouseSection } = await import("./WarehouseSection");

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
  segment = "people";
  pushed.length = 0;
  userUpdates.length = 0;
  signedOutTo = null;
  calls = [];
  routes = {};
  localStorage.clear();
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
});

function mount(node: ReactNode) {
  const client = makeQueryClient();
  const wrap = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  return render(node, { wrapper: wrap });
}

const button = (root: ParentNode, text: string): HTMLButtonElement => {
  const b = [...root.querySelectorAll("button")].find(
    (x) => x.textContent === text,
  );
  if (!b) throw new Error(`no button "${text}"`);
  return b;
};

const person = (p: Partial<Person> & Pick<Person, "id">): Person => ({
  kind: "member",
  name: "Dev Rao",
  email: "dev@harbor.example",
  role: "member",
  you: false,
  canEdit: true,
  ...p,
});

const noop = () => undefined;

// ---- the frame ----

describe("SettingsFrame", () => {
  it("renders the back link, heading and four tabs with the current one selected", () => {
    segment = "apps";
    const { container } = mount(
      <SettingsFrame>
        <p>body</p>
      </SettingsFrame>,
    );
    const back = container.querySelector("main nav a");
    expect(back?.getAttribute("href")).toBe("/");
    expect(back?.textContent).toBe("Warehouse");
    expect(container.querySelector("main h1")?.textContent).toBe("Settings");
    const list = container.querySelector("main [role=tablist]");
    expect(list?.getAttribute("aria-label")).toBe("Settings");
    const tabs = [...(list?.querySelectorAll("button[role=tab]") ?? [])];
    expect(tabs.map((t) => t.textContent)).toEqual([
      "People",
      "Warehouse",
      "Apps",
      "Account",
    ]);
    expect(tabs.map((t) => t.getAttribute("aria-selected"))).toEqual([
      "false",
      "false",
      "true",
      "false",
    ]);
    expect(container.querySelector("main p")?.textContent).toBe("body");
  });

  it("closes a menu and goes to the tab's page", () => {
    act(() => toggleMenu("limit"));
    const view = mount(
      <SettingsFrame>
        <p>people</p>
      </SettingsFrame>,
    );
    fireEvent.click(button(view.container, "Account"));
    expect(getUi().menu).toBeNull();
    expect(pushed).toEqual(["/settings/account"]);
  });

  it("does nothing for the tab already open", () => {
    const { container } = mount(
      <SettingsFrame>
        <p>people</p>
      </SettingsFrame>,
    );
    fireEvent.click(button(container, "People"));
    expect(pushed).toEqual([]);
  });
});

// ---- a person ----

describe("PersonRow", () => {
  it("shows a member the viewer may change, with the role menu", () => {
    const removed: string[] = [];
    const roles: string[] = [];
    const { container } = mount(
      <ul>
        <PersonRow
          person={person({ id: "user_dev" })}
          onRole={(p, r) => roles.push(`${p.id}:${r}`)}
          onResend={noop}
          onRemove={(p) => removed.push(p.id)}
        />
      </ul>,
    );
    const li = container.querySelector("li");
    expect(li?.querySelector(".avatar")?.textContent).toBe("DR");
    expect(li?.querySelector("b")?.textContent).toBe("Dev Rao");
    expect(li?.querySelector("small")?.textContent).toBe("dev@harbor.example");
    const trigger = li?.querySelector<HTMLButtonElement>(
      ".has-pop > button[aria-haspopup=menu]",
    );
    expect(trigger?.getAttribute("aria-label")).toBe("Dev Rao: Can edit");
    expect(trigger?.getAttribute("aria-expanded")).toBe("false");
    if (!trigger) throw new Error("no trigger");
    fireEvent.click(trigger);
    expect(getUi().menu).toBe("m:user_dev");
    expect(li?.classList.contains("is-menu")).toBe(true);
    const menu = li?.querySelector("[role=menu]");
    const radios = [...(menu?.querySelectorAll("[role=menuitemradio]") ?? [])];
    expect(radios.map((r) => r.textContent)).toEqual(["Owner", "Can edit"]);
    expect(radios.map((r) => r.getAttribute("aria-checked"))).toEqual([
      "false",
      "true",
    ]);
    expect(menu?.querySelector("[role=menuitem].is-danger")?.textContent).toBe(
      "Remove from the Warehouse",
    );
    if (!menu) throw new Error("no menu");
    fireEvent.click(button(menu, "Owner"));
    expect(roles).toEqual(["user_dev:owner"]);
    expect(getUi().menu).toBeNull();
  });

  it("gives an invite resend and cancel", () => {
    const resent: string[] = [];
    const { container } = mount(
      <ul>
        <PersonRow
          person={person({
            id: "inv_lena",
            kind: "invite",
            name: null,
            email: "lena@harbor.example",
          })}
          onRole={noop}
          onResend={(p) => resent.push(p.id)}
          onRemove={noop}
        />
      </ul>,
    );
    expect(container.querySelector(".avatar svg")).not.toBeNull();
    expect(container.querySelector("li b")?.textContent).toBe(
      "lena@harbor.example",
    );
    expect(container.querySelector(".sl-badge")?.textContent).toBe("Invited");
    // The email is the name, so it is not said twice.
    expect(container.querySelector("li small")).toBeNull();
    act(() => toggleMenu("m:inv_lena"));
    const items = [...container.querySelectorAll("[role=menuitem]")].map(
      (x) => x.textContent,
    );
    expect(items).toEqual(["Send the invite again", "Cancel the invite"]);
    fireEvent.click(button(container, "Send the invite again"));
    expect(resent).toEqual(["inv_lena"]);
  });

  it("shows the role as text when the viewer may not change it", () => {
    const { container } = mount(
      <ul>
        <PersonRow
          person={person({
            id: "user_mira",
            name: "Mira Shah",
            role: "owner",
            you: true,
            canEdit: false,
          })}
          onRole={noop}
          onResend={noop}
          onRemove={noop}
        />
      </ul>,
    );
    expect(container.querySelector(".sl-badge")?.textContent).toBe("You");
    expect(container.querySelector("li")?.lastElementChild?.textContent).toBe(
      "Owner",
    );
    expect(container.querySelector("button")).toBeNull();
  });
});

// ---- People ----

const team = (canManage: boolean): People => ({
  viewer: {
    userId: "user_mira",
    role: canManage ? "owner" : "member",
    canManage,
  },
  people: [
    person({
      id: "user_mira",
      name: "Mira Shah",
      email: "mira@harbor.example",
      role: "owner",
      you: true,
      canEdit: false,
    }),
    person({ id: "user_dev", canEdit: canManage }),
  ],
});

describe("PeopleSection", () => {
  it("lists everyone with a count and the invite form for an owner", async () => {
    routes["GET /api/people"] = () => json(team(true));
    const { container } = mount(<PeopleSection />);
    await waitFor(() =>
      expect(container.querySelectorAll("li")).toHaveLength(2),
    );
    const secs = [...container.querySelectorAll("section > h2")];
    expect(secs.map((h) => h.firstChild?.textContent)).toEqual([
      "Invite someone",
      "People",
    ]);
    expect(container.querySelector("h2 > .tab__n")?.textContent).toBe("2");
    expect(container.querySelector("form #in-inv")).not.toBeNull();
    expect(
      container
        .querySelector("form button[aria-haspopup=menu]")
        ?.getAttribute("aria-label"),
    ).toBe("They can edit");
    expect(calls[0]?.headers.get("x-wh-workspace-id")).toBe("org_harbor");
  });

  it("hides the invite form from someone who can only edit", async () => {
    routes["GET /api/people"] = () => json(team(false));
    const { container } = mount(<PeopleSection />);
    await waitFor(() =>
      expect(container.querySelectorAll("li")).toHaveLength(2),
    );
    expect(container.querySelector("form")).toBeNull();
    // Every role is text: nothing to press.
    expect(
      [...container.querySelectorAll("li")].map(
        (li) => li.lastElementChild?.textContent,
      ),
    ).toEqual(["Owner", "Can edit"]);
    expect(container.querySelector("li button")).toBeNull();
  });

  it("checks the email before it sends", async () => {
    routes["GET /api/people"] = () => json(team(true));
    const { container } = mount(<PeopleSection />);
    await waitFor(() =>
      expect(container.querySelector("#in-inv")).not.toBeNull(),
    );
    fireEvent.click(button(container, "Send invite"));
    expect(container.querySelector("#note-inv")?.textContent).toBe(
      "Enter an email.",
    );
    const input = container.querySelector<HTMLInputElement>("#in-inv");
    if (!input) throw new Error("no input");
    fireEvent.change(input, { target: { value: "DEV@harbor.example" } });
    fireEvent.click(button(container, "Send invite"));
    expect(container.querySelector("#note-inv")?.textContent).toBe(
      "They’re already here.",
    );
    expect(calls.filter((c) => c.method === "POST")).toHaveLength(0);
  });

  it("sends the invite with the picked role, then shows it as new", async () => {
    routes["GET /api/people"] = () => json(team(true));
    routes["POST /api/people"] = () =>
      json(
        { id: "inv_omar", email: "omar@harbor.example", role: "owner" },
        201,
      );
    const { container } = mount(<PeopleSection />);
    await waitFor(() =>
      expect(container.querySelector("#in-inv")).not.toBeNull(),
    );
    const input = container.querySelector<HTMLInputElement>("#in-inv");
    if (!input) throw new Error("no input");
    fireEvent.change(input, { target: { value: " Omar@Harbor.example " } });
    fireEvent.click(button(container, "Can edit"));
    expect(getUi().menu).toBe("inv-role");
    fireEvent.click(button(container, "Owner"));
    fireEvent.click(button(container, "Send invite"));
    await waitFor(() =>
      expect(getUi().toast?.text).toBe("Invite sent to omar@harbor.example"),
    );
    expect(getUi().toast?.action?.label).toBe("Undo");
    const post = calls.find((c) => c.method === "POST");
    expect(post?.body).toEqual({ email: "omar@harbor.example", role: "owner" });
    expect(input.value).toBe("");
  });

  it("shows a full brand on the field", async () => {
    routes["GET /api/people"] = () => json(team(true));
    routes["POST /api/people"] = () =>
      json(
        {
          error: {
            code: "SEAT_LIMIT_REACHED",
            message: "All seats are taken. Ask ShopOS for more.",
          },
        },
        409,
      );
    const { container } = mount(<PeopleSection />);
    await waitFor(() =>
      expect(container.querySelector("#in-inv")).not.toBeNull(),
    );
    const input = container.querySelector<HTMLInputElement>("#in-inv");
    if (!input) throw new Error("no input");
    fireEvent.change(input, { target: { value: "lena@harbor.example" } });
    fireEvent.click(button(container, "Send invite"));
    await waitFor(() =>
      expect(container.querySelector("#note-inv")?.textContent).toBe(
        "All seats are taken. Ask ShopOS for more.",
      ),
    );
  });

  it("changes a member's role, with Undo", async () => {
    routes["GET /api/people"] = () => json(team(true));
    routes["PATCH /api/people/members/user_dev"] = () =>
      json({ id: "user_dev", role: "owner" });
    const { container } = mount(<PeopleSection />);
    await waitFor(() =>
      expect(
        container.querySelector("[aria-label='Dev Rao: Can edit']"),
      ).not.toBeNull(),
    );
    act(() => toggleMenu("m:user_dev"));
    fireEvent.click(button(container, "Owner"));
    await waitFor(() =>
      expect(getUi().toast?.text).toBe("Dev Rao is now an owner"),
    );
    expect(getUi().toast?.action?.label).toBe("Undo");
    expect(calls.find((c) => c.method === "PATCH")?.body).toEqual({
      role: "owner",
    });
  });

  it("toasts a refusal from the server", async () => {
    routes["GET /api/people"] = () => json(team(true));
    routes["DELETE /api/people/members/user_dev"] = () =>
      json(
        {
          error: { code: "owner_only", message: "Only an owner can do this." },
        },
        403,
      );
    const { container } = mount(<PeopleSection />);
    await waitFor(() =>
      expect(
        container.querySelector("[aria-label='Dev Rao: Can edit']"),
      ).not.toBeNull(),
    );
    act(() => toggleMenu("m:user_dev"));
    fireEvent.click(button(container, "Remove from the Warehouse"));
    await waitFor(() => expect(getUi().toast?.tone).toBe("error"));
    expect(getUi().toast?.text).toBe("Only an owner can do this.");
  });
});

// ---- Account ----

describe("AccountSection", () => {
  it("shows the name, email, theme choice and sign out", () => {
    const { container } = mount(<AccountSection />);
    expect(container.querySelector<HTMLInputElement>("#in-uname")?.value).toBe(
      "Mira Shah",
    );
    const email = [...container.querySelectorAll("section")].find(
      (x) => x.querySelector("h2")?.textContent === "Email",
    );
    expect(email?.querySelector("p")?.textContent).toBe("mira@harbor.example");
    const group = container.querySelector("[role=radiogroup]");
    expect(group?.getAttribute("aria-label")).toBe("Appearance");
    const radios = [...(group?.querySelectorAll("button[role=radio]") ?? [])];
    expect(radios.map((r) => r.textContent)).toEqual([
      "Light",
      "Dark",
      "System",
    ]);
    // Dark until the person picks another.
    expect(radios.map((r) => r.getAttribute("aria-checked"))).toEqual([
      "false",
      "true",
      "false",
    ]);
    fireEvent.click(button(container, "Sign out"));
    expect(signedOutTo).toBe("/signin");
  });

  it("saves the theme and moves with the arrow keys", () => {
    const { container } = mount(<AccountSection />);
    fireEvent.click(button(container, "Light"));
    expect(getUi().theme).toBe("light");
    expect(localStorage.getItem("wh-theme")).toBe("light");
    expect(document.documentElement.dataset["theme"]).toBe("light");
    fireEvent.click(button(container, "Dark"));
    expect(getUi().theme).toBe("dark");
    expect(localStorage.getItem("wh-theme")).toBe("dark");
    expect(document.documentElement.dataset["theme"]).toBe("dark");
    const dark = button(container, "Dark");
    expect(dark.getAttribute("aria-checked")).toBe("true");
    fireEvent.keyDown(dark, { key: "ArrowRight" });
    expect(getUi().theme).toBe("system");
    expect(document.activeElement?.textContent).toBe("System");
    fireEvent.keyDown(dark, { key: "Home" });
    expect(getUi().theme).toBe("light");
  });

  it("refuses an empty name and saves a new one with Undo", async () => {
    const { container } = mount(<AccountSection />);
    const input = container.querySelector<HTMLInputElement>("#in-uname");
    if (!input) throw new Error("no input");
    fireEvent.change(input, { target: { value: "  " } });
    fireEvent.click(button(container, "Save"));
    expect(container.querySelector("#note-uname")?.textContent).toBe(
      "Enter your name.",
    );
    fireEvent.change(input, { target: { value: "Mira  Shah Rao" } });
    fireEvent.click(button(container, "Save"));
    await waitFor(() => expect(getUi().toast?.text).toBe("Name saved"));
    expect(userUpdates).toEqual([{ firstName: "Mira", lastName: "Shah Rao" }]);
    expect(getUi().toast?.action?.label).toBe("Undo");
  });
});

// ---- What we read ----

describe("ReadList", () => {
  it("shows each source, with Not added when there is none", () => {
    const { container } = mount(
      <ReadList
        rows={[
          { source: "website", state: "done", counts: {}, notSeen: [] },
          { source: "instagram", state: "failed", counts: {}, notSeen: [] },
        ]}
        live={false}
      />,
    );
    const rows = [...container.querySelectorAll("li")].map((li) => [
      li.querySelector("b")?.textContent,
      li.lastElementChild?.textContent,
    ]);
    expect(rows).toEqual([
      ["Website", "Read"],
      ["Instagram", "Could not read"],
      ["YouTube", "Not added"],
      ["Meta ad library", "Not added"],
    ]);
  });
});

// ---- Settings > Warehouse ----

const WALL = {
  brandKit: "f_kit",
  media: "f_media",
  mediaImages: "f_img",
  mediaVideos: "f_vid",
  ads: "f_ads",
  competitors: "f_comp",
  moodboards: "f_boards",
  rules: "f_rules",
};

const READ_PATH = "/api/wh/onboarding/read";

function warehouseRoutes(
  rows: { source: string; state: string }[],
  imports: SiteImport[] = [],
): void {
  routes["GET /api/wh/workspace"] = () =>
    json({
      workspaceId: "org_harbor",
      role: "owner",
      setupDone: true,
      wall: WALL,
    });
  routes[`GET ${READ_PATH}`] = () =>
    json({ rows: rows.map((r) => ({ ...r, counts: {}, notSeen: [] })) });
  // The import rows name their folder from the wall's folder lists.
  routes["GET /api/wh/folders"] = () =>
    json({
      items: [
        {
          id: "f_boards",
          name: "Moodboards",
          parentId: null,
          usage: null,
          effectiveUsage: "search",
          counts: { refs: 0, docs: 0, folders: 0 },
          wallSlot: "moodboards",
        },
      ],
      nextCursor: null,
    });
  routes["GET /api/wh/imports"] = () => json({ items: imports });
}

const siteImport = (
  p: Partial<SiteImport> & Pick<SiteImport, "id">,
): SiteImport => ({
  status: "failed",
  stalled: false,
  mediaType: "pdf",
  title: null,
  folderId: "f_boards",
  refId: null,
  reasonCode: "too_large",
  createdAt: "2026-12-16T10:00:00.000Z",
  updatedAt: "2026-12-16T10:05:00.000Z",
  ...p,
});

const rowsUnder = (root: ParentNode, title: string): Element[] => {
  const sec = [...root.querySelectorAll("section")].find(
    (x) => x.querySelector("h2")?.textContent === title,
  );
  return [...(sec?.querySelectorAll("li") ?? [])];
};

const readValues = (root: ParentNode): (string | null | undefined)[] =>
  rowsUnder(root, "What we read").map((li) => li.lastElementChild?.textContent);

describe("WarehouseSection", () => {
  it("opens the brand kit's read-again dialog, not set-up", async () => {
    warehouseRoutes([{ source: "website", state: "done" }]);
    const { container } = mount(<WarehouseSection />);
    const again = await waitFor(() =>
      button(container, "Read the brand again"),
    );
    await waitFor(() => expect(readValues(container)[0]).toBe("Read"));
    expect(again.disabled).toBe(false);
    act(() => {
      toggleMenu("me");
      fireEvent.click(again);
    });
    expect(getUi().modal).toBe("kit-refresh");
    expect(getUi().menu).toBeNull();
    expect(getSubject().here).toBeNull();
    expect(pushed).toEqual([]);
  });

  it("says a source no read started is not read yet, and stops asking", async () => {
    warehouseRoutes([
      { source: "website", state: "done" },
      { source: "instagram", state: "queued" },
    ]);
    const { container } = mount(<WarehouseSection />);
    await waitFor(() =>
      expect(readValues(container)).toEqual([
        "Read",
        "Not read yet",
        "Not added",
        "Not added",
      ]),
    );
    expect(button(container, "Read the brand again").disabled).toBe(false);
  });

  it("says Reading… while a read this tab started is on its way", async () => {
    markReadActive("org_harbor");
    warehouseRoutes([
      { source: "website", state: "done" },
      { source: "instagram", state: "queued" },
    ]);
    const { container } = mount(<WarehouseSection />);
    await waitFor(() => expect(readValues(container)[1]).toBe("Reading…"));
    // A second read cannot start while one runs.
    expect(button(container, "Read the brand again").disabled).toBe(true);
  });

  it("lists the brand's imports after the two ways in, and Skip hides a failed one", async () => {
    warehouseRoutes(
      [],
      [
        siteImport({ id: "i_lookbook", title: "Spring lookbook" }),
        siteImport({
          id: "i_banner",
          status: "done",
          mediaType: "image",
          reasonCode: null,
          refId: "r_banner",
        }),
      ],
    );
    const { container } = mount(<WarehouseSection />);
    await waitFor(() => expect(rowsUnder(container, "Import")).toHaveLength(4));
    const rows = rowsUnder(container, "Import");
    expect(rows.map((r) => r.getAttribute("data-state"))).toEqual([
      "idle",
      "idle",
      "fail",
      "done",
    ]);
    await waitFor(() =>
      expect(rows[2]?.querySelector("small")?.textContent).toBe(
        "The file is too big to save.",
      ),
    );
    expect(
      rows[3]?.querySelector("[role=img]")?.getAttribute("aria-label"),
    ).toBe("Done");
    const skip = container.querySelector(
      'button[aria-label="Skip Spring lookbook"]',
    );
    if (!(skip instanceof HTMLButtonElement)) throw new Error("no Skip");
    act(() => {
      fireEvent.click(skip);
    });
    expect(rowsUnder(container, "Import")).toHaveLength(3);
    expect(localStorage.getItem("wh-import-skips:org_harbor")).toBe(
      JSON.stringify(["i_lookbook@2026-12-16T10:05:00.000Z"]),
    );
  });

  it("says which folder a finished import went to", async () => {
    warehouseRoutes(
      [],
      [
        siteImport({
          id: "i_banner",
          status: "done",
          mediaType: "image",
          reasonCode: null,
          refId: "r_banner",
        }),
      ],
    );
    const { container } = mount(<WarehouseSection />);
    await waitFor(() => expect(rowsUnder(container, "Import")).toHaveLength(3));
    await waitFor(() =>
      expect(rowsUnder(container, "Import")[2]?.textContent).toContain(
        "Image in Moodboards",
      ),
    );
  });

  it("uploads every file it can, and says how many did not", async () => {
    warehouseRoutes([]);
    let started = 0;
    routes["POST /api/wh/refs/uploads"] = () => {
      started += 1;
      return started === 1
        ? json({
            uploadId: "up_1",
            url: "https://uploads.example/up_1",
            headers: {},
            expiresAt: "2026-12-16T11:00:00.000Z",
          })
        : json({ error: { code: "file_too_large", message: "Too big." } }, 413);
    };
    routes["PUT /up_1"] = () => new Response(null, { status: 200 });
    routes["POST /api/wh/refs/uploads/up_1/complete"] = () =>
      json({
        id: "r_lookbook",
        folderId: "f_media",
        title: "lookbook.pdf",
        mediaType: "pdf",
        mime: "application/pdf",
        size: 4,
        approval: "approved",
        role: "reference",
        tags: [],
        aiUse: "unknown",
        noAi: false,
        previewUrl: null,
        createdAt: "2026-12-16T10:00:00.000Z",
        createdBy: "Mira Shah",
        revision: 1,
      });
    const { container } = mount(<WarehouseSection />);
    // The owner's name form shows once the workspace, and with it the wall, has loaded.
    await waitFor(() => expect(container.querySelector("form")).not.toBeNull());
    const picker = container.querySelector("#imp-files");
    if (!(picker instanceof HTMLInputElement)) throw new Error("no picker");
    const files = [
      new File(["lookbook"], "lookbook.pdf", { type: "application/pdf" }),
      new File(["catalogue"], "catalogue.pdf", { type: "application/pdf" }),
    ];
    fireEvent.change(picker, { target: { files } });
    await waitFor(() => expect(getUi().toast?.tone).toBe("error"));
    expect(getUi().toast?.text.startsWith("1 file didn’t upload. ")).toBe(true);
    expect(calls.filter((c) => c.path === "/api/wh/refs/uploads")).toHaveLength(
      2,
    );
    expect(
      calls.some((c) => c.path === "/api/wh/refs/uploads/up_1/complete"),
    ).toBe(true);
  });
});
