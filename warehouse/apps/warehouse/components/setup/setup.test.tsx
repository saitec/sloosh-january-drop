import { afterEach, beforeEach, describe, expect, it, mock } from "bun:test";
import { CONNECT_APP_IDS, CONNECT_APPS } from "@/components/ui/connect-steps";
import type { ReactNode } from "react";

// ---- Clerk and Next stand-ins ----

let pushed: string[];
/** Clerk's active org; a test changes it to switch brand under a step. */
let activeOrg: string;

mock.module("@clerk/nextjs", () => ({
  useAuth: () => ({
    orgId: activeOrg,
    isLoaded: true,
    isSignedIn: true,
    sessionId: "sess_1",
    userId: "user_lena",
  }),
  // The set-up corner's account and brand menus read these.
  useUser: () => ({ isLoaded: true, user: null }),
  useClerk: () => ({}),
}));
mock.module("next/navigation", () => ({
  useRouter: () => ({
    push: (href: string) => {
      pushed.push(href);
    },
    replace: () => undefined,
    prefetch: () => undefined,
  }),
}));

const { act, cleanup, fireEvent, render, waitFor } =
  await import("@testing-library/react");
const { QueryClientProvider } = await import("@tanstack/react-query");
const { makeQueryClient } = await import("@/lib/hooks");
const { getUi, markReadActive, openModal, readMarkOf, resetUi } =
  await import("@/lib/store");
const { readAnswer } = await import("@/lib/read-fixtures");
const { CREDITS_TEXT } = await import("@/lib/errors");
const { BrandStep } = await import("./BrandStep");
const { ConnectStep } = await import("./ConnectStep");
const { IMPORT_AI_MODAL, ImportAiDialog } = await import("./ImportAiDialog");
const { READ_AGAIN_MODAL, ReadStep } = await import("./ReadStep");
const { BRAND_TEXT, loadBrandForm, loadResearchOff, saveBrandForm } =
  await import("./setup-logic");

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
/** A route may answer late: return a promise and resolve it from the test. */
let routes: Record<string, () => Response | Promise<Response>>;
const realFetch = globalThis.fetch;

beforeEach(() => {
  pushed = [];
  activeOrg = "org_harbor";
  calls = [];
  routes = {};
  sessionStorage.clear();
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
    return r
      ? Promise.resolve(r()).then((res) => res.clone())
      : new Promise<Response>(() => {});
  };
  globalThis.fetch = Object.assign(stub, realFetch) as typeof fetch;
});

afterEach(() => {
  cleanup();
  act(() => resetUi());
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
    (x) => x.textContent?.trim() === text,
  );
  if (!b) throw new Error(`no button "${text}"`);
  return b;
};

const type = (root: ParentNode, id: string, value: string): void => {
  const el = root.querySelector(`#in-${id}`);
  if (!(el instanceof HTMLInputElement)) throw new Error(`no #in-${id}`);
  fireEvent.change(el, { target: { value } });
};

const HARBOR = { id: "org_harbor", name: "Harbor Home" };
const READ = "/api/wh/onboarding/read";

/** The BFF's answer when the brand in the header is not the session's. */
const changed = (): Response =>
  json(
    { error: { code: "workspace_changed", message: "The brand changed." } },
    409,
  );

/** Dialogs portal into #modal: a describe that opens one calls this. */
function modalHost(): void {
  beforeEach(() => {
    const host = document.createElement("div");
    host.id = "modal";
    document.body.append(host);
  });
  afterEach(() => {
    document.getElementById("modal")?.remove();
  });
}

const modal = (): HTMLElement => {
  const m = document.getElementById("modal");
  if (!m) throw new Error("no #modal");
  return m;
};

describe("BrandStep", () => {
  it("says what the read does and starts with the brand's name", () => {
    const { container } = mount(<BrandStep org={HARBOR} />);
    expect(container.querySelector("h1 + p")?.textContent).toBe(
      "We read these and fill your Warehouse.",
    );
    const name = container.querySelector("#in-name");
    expect(name instanceof HTMLInputElement && name.value).toBe("Harbor Home");
  });

  it("checks the form before anything is sent", async () => {
    const { container, findByText } = mount(<BrandStep org={HARBOR} />);
    fireEvent.click(button(container, "YouTube"));
    type(container, "youtube", "a");
    fireEvent.click(button(container, "Read the brand"));
    expect(await findByText(BRAND_TEXT.website)).not.toBeNull();
    expect(await findByText(BRAND_TEXT.youtube)).not.toBeNull();
    expect(calls.some((c) => c.method === "POST")).toBe(false);
    await waitFor(() => expect(document.activeElement?.id).toBe("in-website"));

    // Typing in a field clears its error.
    type(container, "website", "harbor.example");
    await waitFor(() =>
      expect(container.textContent).not.toContain(BRAND_TEXT.website),
    );

    // A bad source whose field is put away comes back into view, with focus.
    fireEvent.click(button(container, "YouTube"));
    expect(container.querySelector("#in-youtube")).toBeNull();
    fireEvent.click(button(container, "Read the brand"));
    expect(await findByText(BRAND_TEXT.youtube)).not.toBeNull();
    await waitFor(() => expect(document.activeElement?.id).toBe("in-youtube"));
    expect(calls.some((c) => c.method === "POST")).toBe(false);
  });

  it("starts the read with the cleaned sources, then goes to the read step", async () => {
    routes[`POST ${READ}`] = () =>
      json({ kit: { status: "building" }, research: null });
    const { container } = mount(<BrandStep org={HARBOR} />);
    type(container, "website", "https://harbor.example/");
    fireEvent.click(button(container, "YouTube"));
    type(container, "youtube", "harborhome");
    fireEvent.click(button(container, "Read the brand"));
    await waitFor(() => expect(pushed).toEqual(["/setup/read"]));
    const read = calls.find((c) => c.path === READ);
    expect(read?.method).toBe("POST");
    expect(read?.body).toEqual({
      website: "https://harbor.example",
      youtube: "@harborhome",
    });
    expect(read?.headers.get("x-wh-workspace-id")).toBe("org_harbor");
    // The name did not change, so the brand is not renamed.
    expect(calls.some((c) => c.path.startsWith("/api/people"))).toBe(false);
    expect(loadBrandForm("org_harbor")?.website).toBe(
      "https://harbor.example/",
    );
    expect(loadResearchOff("org_harbor")).toBe(true);
    // The read step and Settings watch the read this tab started.
    expect(readMarkOf("org_harbor")).not.toBeNull();
  });

  it("reads the brand it sets up, even after a switch to another brand", async () => {
    // Staff switched to Northwind (the account menu) while the step was still on screen. A read is
    // charged, so it must go out for Harbor Home and meet the BFF's 409, never charge Northwind.
    activeOrg = "org_north";
    routes[`POST ${READ}`] = changed;
    const { container } = mount(<BrandStep org={HARBOR} />);
    type(container, "website", "harbor.example");
    fireEvent.click(button(container, "Read the brand"));
    await waitFor(() => expect(getUi().toast).not.toBeNull());
    const read = calls.find((c) => c.path === READ);
    expect(read?.headers.get("x-wh-workspace-id")).toBe("org_harbor");
    expect(pushed).toEqual([]);
    expect(readMarkOf("org_north")).toBeNull();
  });

  it("stays where the account menu went when the read answers late", async () => {
    // Staff picked another brand or "Set up a brand" while the read was on its way: the step is gone.
    let answer: (r: Response) => void = () => undefined;
    routes[`POST ${READ}`] = () =>
      new Promise<Response>((resolve) => {
        answer = resolve;
      });
    const { container, unmount } = mount(<BrandStep org={HARBOR} />);
    type(container, "website", "harbor.example");
    fireEvent.click(button(container, "Read the brand"));
    await waitFor(() => expect(calls.some((c) => c.path === READ)).toBe(true));
    unmount();
    answer(json({ kit: { status: "building" }, research: null }));
    await waitFor(() => expect(loadResearchOff("org_harbor")).toBe(true));
    expect(pushed).toEqual([]);
  });

  it("treats a read already running as started", async () => {
    routes[`POST ${READ}`] = () =>
      json(
        { error: { code: "kit_building", message: "Already reading." } },
        409,
      );
    const { container } = mount(<BrandStep org={HARBOR} />);
    type(container, "website", "harbor.example");
    fireEvent.click(button(container, "Read the brand"));
    await waitFor(() => expect(pushed).toEqual(["/setup/read"]));
    expect(readMarkOf("org_harbor")).not.toBeNull();
  });

  it("treats a read the server says still runs as started", async () => {
    routes[`POST ${READ}`] = () =>
      json(
        { error: { code: "read_running", message: "Already reading." } },
        409,
      );
    const { container } = mount(<BrandStep org={HARBOR} />);
    type(container, "website", "harbor.example");
    fireEvent.click(button(container, "Read the brand"));
    await waitFor(() => expect(pushed).toEqual(["/setup/read"]));
    expect(readMarkOf("org_harbor")).not.toBeNull();
  });

  it("asks for credits on a 402 and stays", async () => {
    routes[`POST ${READ}`] = () =>
      json(
        {
          error: {
            code: "insufficient_credits",
            message: "Not enough credits.",
          },
        },
        402,
      );
    const { container } = mount(<BrandStep org={HARBOR} />);
    type(container, "website", "harbor.example");
    fireEvent.click(button(container, "Read the brand"));
    await waitFor(() => expect(getUi().toast?.text).toBe(CREDITS_TEXT));
    expect(pushed).toEqual([]);
    expect(readMarkOf("org_harbor")).toBeNull();
    expect(button(container, "Read the brand").disabled).toBe(false);
  });
});

// ---- the read step ----

const KIT = "/api/wh/kit";

const kitView = (status: string) => ({
  status,
  name: null,
  overview: null,
  tagline: null,
  voice: [],
  tone: [],
  writingStyles: [],
  vocabulary: null,
  palette: [],
  fonts: [],
  logos: [],
  characters: [],
  poses: [],
  scenes: [],
  siteImages: [],
});

/** Serves the kit and the read: rows as [source, state], with the server's flag when it says one. */
function readRoutes(
  kit: string,
  rows: Parameters<typeof readAnswer>[0],
  running?: boolean,
): void {
  routes[`GET ${KIT}`] = () => json(kitView(kit));
  routes[`GET ${READ}`] = () => json(readAnswer(rows, running));
  // The step also shows the pictures filed so far, and a new read waits for them to load again.
  routes["GET /api/wh/workspace"] = () =>
    json({
      workspaceId: "org_harbor",
      role: "owner",
      setupDone: false,
      wall: {
        brandKit: "f_kit",
        media: "f_media",
        mediaImages: "f_img",
        mediaVideos: "f_vid",
        ads: "f_ads",
        competitors: "f_comp",
        moodboards: "f_boards",
        rules: "f_rules",
      },
    });
  for (const id of ["f_img", "f_ads"])
    routes[`GET /api/wh/folders/${id}/refs`] = () =>
      json({ items: [], nextCursor: null });
}

const HARBOR_FORM = {
  name: "Harbor Home",
  website: "harbor.example",
  instagram: "",
  youtube: "",
  ads: "",
};

const srcState = (root: ParentNode, source: string): string | null =>
  root.querySelector(`li[data-src="${source}"]`)?.getAttribute("data-state") ??
  null;

const retryButton = (root: ParentNode): HTMLButtonElement => {
  const b = root.querySelector('button[aria-label="Read Website again"]');
  if (!(b instanceof HTMLButtonElement)) throw new Error("no Try again");
  return b;
};

describe("ReadStep", () => {
  modalHost();

  it("asks before Try again reads the whole brand again", async () => {
    saveBrandForm("org_harbor", HARBOR_FORM);
    readRoutes("failed", [["website", "failed"]]);
    routes[`POST ${READ}`] = () =>
      json({ kit: { status: "building" }, research: null });
    const { container } = mount(<ReadStep org={HARBOR} />);
    await waitFor(() => expect(srcState(container, "website")).toBe("fail"));
    await waitFor(() => expect(retryButton(container).disabled).toBe(false));

    fireEvent.click(retryButton(container));
    expect(getUi().modal).toBe(READ_AGAIN_MODAL);
    expect(calls.some((c) => c.method === "POST")).toBe(false);
    expect(modal().textContent).toContain("We read every source again");
    expect(modal().textContent).toContain("That uses credits.");

    fireEvent.click(button(modal(), "Read it again"));
    await waitFor(() =>
      expect(calls.find((c) => c.method === "POST")?.body).toEqual({
        website: "https://harbor.example",
        refresh: true,
      }),
    );
    await waitFor(() =>
      expect(getUi().modal === null || getUi().closing).toBe(true),
    );
    expect(readMarkOf("org_harbor")).not.toBeNull();
  });

  it("refuses a second read while one runs, and watches the one that runs", async () => {
    saveBrandForm("org_harbor", HARBOR_FORM);
    readRoutes("failed", [["website", "failed"]]);
    routes[`POST ${READ}`] = () =>
      json(
        { error: { code: "read_running", message: "Already reading." } },
        409,
      );
    const { container } = mount(<ReadStep org={HARBOR} />);
    await waitFor(() => expect(retryButton(container).disabled).toBe(false));
    const reads = (): number =>
      calls.filter((c) => c.method === "GET" && c.path === READ).length;
    const before = reads();
    fireEvent.click(retryButton(container));
    fireEvent.click(button(modal(), "Read it again"));
    await waitFor(() =>
      expect(getUi().toast?.text).toBe(
        "We are still reading this brand. Try again when it ends.",
      ),
    );
    expect(readMarkOf("org_harbor")).not.toBeNull();
    // The refusal fetches the read again, so its polling starts.
    await waitFor(() => expect(reads()).toBeGreaterThan(before));
  });

  it("sends nothing when the person cancels", async () => {
    saveBrandForm("org_harbor", HARBOR_FORM);
    readRoutes("failed", [["website", "failed"]]);
    const { container } = mount(<ReadStep org={HARBOR} />);
    await waitFor(() => expect(retryButton(container).disabled).toBe(false));
    fireEvent.click(retryButton(container));
    fireEvent.click(button(modal(), "Cancel"));
    expect(getUi().modal === null || getUi().closing).toBe(true);
    expect(calls.some((c) => c.method === "POST")).toBe(false);
  });

  it("reads the brand it shows, even after a switch to another brand", async () => {
    activeOrg = "org_north";
    saveBrandForm("org_harbor", HARBOR_FORM);
    readRoutes("failed", [["website", "failed"]]);
    routes[`POST ${READ}`] = changed;
    const { container } = mount(<ReadStep org={HARBOR} />);
    await waitFor(() => expect(retryButton(container).disabled).toBe(false));
    fireEvent.click(retryButton(container));
    fireEvent.click(button(modal(), "Read it again"));
    await waitFor(() => expect(getUi().toast).not.toBeNull());
    const read = calls.find((c) => c.method === "POST" && c.path === READ);
    expect(read?.headers.get("x-wh-workspace-id")).toBe("org_harbor");
    expect(readMarkOf("org_north")).toBeNull();
  });

  it("cannot read again while the kit is still building", async () => {
    saveBrandForm("org_harbor", { ...HARBOR_FORM, instagram: "@harborhome" });
    readRoutes("building", [
      ["website", "running"],
      ["instagram", "failed"],
    ]);
    const { container } = mount(<ReadStep org={HARBOR} />);
    await waitFor(() => expect(srcState(container, "instagram")).toBe("fail"));
    const again = container.querySelector(
      'button[aria-label="Read Instagram again"]',
    );
    expect(again instanceof HTMLButtonElement && again.disabled).toBe(true);
  });

  it("cannot read again while the server says the read's steps still run", async () => {
    saveBrandForm("org_harbor", { ...HARBOR_FORM, ads: "Harbor Home" });
    readRoutes(
      "ready",
      [
        ["website", "done"],
        ["meta_ads", "failed"],
      ],
      true,
    );
    const { container } = mount(<ReadStep org={HARBOR} />);
    await waitFor(() => expect(srcState(container, "meta_ads")).toBe("fail"));
    const again = container.querySelector(
      'button[aria-label="Read Meta ad library again"]',
    );
    expect(again instanceof HTMLButtonElement && again.disabled).toBe(true);
  });

  it("without the form, waits only for a source a read is on its way to", async () => {
    readRoutes("ready", [
      ["website", "done"],
      ["instagram", "queued"],
    ]);
    const idle = mount(<ReadStep org={HARBOR} />);
    await waitFor(() =>
      expect(srcState(idle.container, "website")).toBe("done"),
    );
    // A source nobody asked for has no row.
    expect(srcState(idle.container, "instagram")).toBeNull();
    idle.unmount();

    markReadActive("org_harbor");
    const reading = mount(<ReadStep org={HARBOR} />);
    await waitFor(() =>
      expect(srcState(reading.container, "instagram")).toBe("wait"),
    );
  });

  it("counts the website's page pictures in the Website row's files", async () => {
    readRoutes("ready", [["website", "done"]]);
    const shot = (refId: string, device: "desktop" | "phone") => ({
      refId,
      page: 1,
      label: device === "phone" ? "Home on a phone" : "Home",
      url: "https://harbor.example/",
      device,
      previewUrl: null,
    });
    routes[`GET ${KIT}`] = () =>
      json({
        ...kitView("ready"),
        logos: [{ url: "https://cdn.test/logo.svg", colors: [] }],
        sitePages: [shot("mref_d1", "desktop"), shot("mref_p1", "phone")],
      });
    const { container } = mount(<ReadStep org={HARBOR} />);
    await waitFor(() =>
      expect(
        container.querySelector('li[data-src="website"]')?.textContent,
      ).toBe("Website3 files"),
    );
  });

  it("after a reload, waits for a queued source while the server says the read runs", async () => {
    readRoutes(
      "ready",
      [
        ["website", "done"],
        ["instagram", "queued"],
      ],
      true,
    );
    const { container } = mount(<ReadStep org={HARBOR} />);
    await waitFor(() => expect(srcState(container, "website")).toBe("done"));
    await waitFor(() => expect(srcState(container, "instagram")).toBe("wait"));
    expect(readMarkOf("org_harbor")).toBeNull();
  });
});

// ---- the import and connect steps ----

describe("ImportAiDialog", () => {
  modalHost();

  it("files the rule for the brand it shows, even after a switch to another brand", async () => {
    activeOrg = "org_north";
    routes["POST /api/wh/docs"] = changed;
    mount(<ImportAiDialog brand={HARBOR.name} orgId={HARBOR.id} />);
    act(() => openModal(IMPORT_AI_MODAL));
    const ta = document.getElementById("in-imp");
    if (!(ta instanceof HTMLTextAreaElement)) throw new Error("no #in-imp");
    fireEvent.change(ta, {
      target: { value: "## Voice and tone\nWarm, plain." },
    });
    fireEvent.click(button(modal(), "Import"));
    await waitFor(() => expect(getUi().toast).not.toBeNull());
    const save = calls.find((c) => c.method === "POST");
    expect(save?.path).toBe("/api/wh/docs");
    expect(save?.headers.get("x-wh-workspace-id")).toBe("org_harbor");
  });
});

/** The tick on a connected app's tab. */
const CURSOR = CONNECT_APP_IDS.indexOf("cursor");
const CONNECTED = '[role=img][aria-label="connected"]';

describe("ConnectStep", () => {
  it("finishes the brand it shows, even after a switch to another brand", async () => {
    // A click on the step while the account menu switches must never mark the other brand set up.
    activeOrg = "org_north";
    routes["PATCH /api/orgs"] = changed;
    const { container } = mount(<ConnectStep org={HARBOR} />);
    fireEvent.click(button(container, "Open my Warehouse"));
    await waitFor(() => expect(getUi().toast).not.toBeNull());
    const done = calls.find((c) => c.method === "PATCH");
    expect(done?.path).toBe("/api/orgs");
    expect(done?.headers.get("x-wh-workspace-id")).toBe("org_harbor");
    expect(pushed).toEqual([]);
  });

  it("offers every agent, and a check credits the open tab", async () => {
    routes["GET /api/mcp/connections"] = () =>
      json({
        connections: [
          { id: "c1", createdAt: "2026-12-01T10:00:00.000Z", revokedAt: null },
        ],
      });
    const { container, getAllByRole } = mount(<ConnectStep org={HARBOR} />);
    expect(container.querySelector("h1")?.textContent).toBe(
      "Use it with any agent",
    );
    const tabs = getAllByRole("tab");
    expect(tabs.map((t) => t.textContent)).toEqual(Object.values(CONNECT_APPS));
    expect(tabs[0]?.getAttribute("aria-selected")).toBe("true");
    fireEvent.click(tabs[CURSOR] as HTMLElement);
    expect(getAllByRole("tab")[CURSOR]?.getAttribute("aria-selected")).toBe(
      "true",
    );
    expect(container.textContent).toContain(
      "Add this to .cursor/mcp.json, or to your global MCP file",
    );
    fireEvent.click(button(container, "Check the connection"));
    await waitFor(() =>
      expect(container.textContent).toContain("Cursor is connected"),
    );
    const tick = getAllByRole("tab")[CURSOR]?.querySelector(CONNECTED);
    expect(tick).not.toBeNull();
    expect(getAllByRole("tab")[0]?.querySelector(CONNECTED)).toBeNull();
  });

  it("passes a tab only for its own app's connection", async () => {
    routes["GET /api/mcp/connections"] = () =>
      json({
        connections: [
          {
            id: "c1",
            clientId: "https://claude.ai/oauth/mcp-oauth-client-metadata",
            clientName: "claude-ai",
            createdAt: "2026-12-01T10:00:00.000Z",
            revokedAt: null,
          },
        ],
      });
    const { container, getAllByRole } = mount(<ConnectStep org={HARBOR} />);
    fireEvent.click(getAllByRole("tab")[CURSOR] as HTMLElement);
    fireEvent.click(button(container, "Check the connection"));
    await waitFor(() =>
      expect(container.textContent).toContain("We can’t see Cursor yet."),
    );
    fireEvent.click(getAllByRole("tab")[0] as HTMLElement);
    fireEvent.click(button(container, "Check the connection"));
    await waitFor(() =>
      expect(container.textContent).toContain("Claude is connected"),
    );
    expect(getAllByRole("tab")[0]?.querySelector(CONNECTED)).not.toBeNull();
    expect(getAllByRole("tab")[CURSOR]?.querySelector(CONNECTED)).toBeNull();
  });
});
