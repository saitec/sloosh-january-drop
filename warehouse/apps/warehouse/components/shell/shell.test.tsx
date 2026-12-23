import { afterEach, beforeEach, describe, expect, it, mock } from "bun:test";
import type { ReactNode } from "react";
import type { Folder, Me, Now, Workspace } from "@/lib/contract";

// ---- Clerk and Next stand-ins ----

const pushed: string[] = [];
let path = "/";
const log: string[] = [];
// Whether the page was held (the store's switching flag) when Clerk changed the brand.
const heldAtSwitch: boolean[] = [];

mock.module("@clerk/nextjs", () => ({
  useAuth: (o?: { treatPendingAsSignedOut?: boolean }) => {
    if (o?.treatPendingAsSignedOut !== false)
      throw new Error("useAuth needs treatPendingAsSignedOut: false");
    return {
      orgId: "org_north",
      userId: "user_lena",
      isLoaded: true,
      isSignedIn: true,
      getToken: (opts: unknown) => {
        log.push(`getToken ${JSON.stringify(opts)}`);
        return Promise.resolve("t");
      },
    };
  },
  useUser: () => ({
    isLoaded: true,
    user: {
      firstName: "Lena",
      fullName: "Lena Park",
      primaryEmailAddress: { emailAddress: "lena@harbor.example" },
    },
  }),
  useClerk: () => ({
    signOut: (o: { redirectUrl: string }) => {
      log.push(`signOut ${o.redirectUrl}`);
      return Promise.resolve();
    },
    setActive: (p: { organization: string }) => {
      log.push(`setActive ${p.organization}`);
      heldAtSwitch.push(getUi().switching);
      // The session now has the new brand, so /api/me answers for it.
      me = { ...me, activeOrgId: p.organization };
      return Promise.resolve();
    },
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
  usePathname: () => path,
}));
mock.module("next/link", () => ({
  default: ({
    href,
    children,
    ...rest
  }: {
    href: string;
    children: ReactNode;
  } & Record<string, unknown>) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

const { act, cleanup, fireEvent, render, waitFor } =
  await import("@testing-library/react");
const { QueryClientProvider } = await import("@tanstack/react-query");
const { makeQueryClient } = await import("@/lib/hooks");
const { getUi, resetUi } = await import("@/lib/store");
const { TopBar } = await import("./Shell");
const logic = await import("./shell-logic");

const brand = (id: string, name: string) => ({
  id,
  name,
  role: "owner" as const,
  setupDone: true,
});

const folder = (
  id: string,
  name: string,
  counts: Partial<Folder["counts"]> = {},
  parentId: string | null = null,
): Folder => ({
  id,
  name,
  parentId,
  usage: null,
  effectiveUsage: "chats",
  counts: { refs: 0, docs: 0, folders: 0, ...counts },
  wallSlot: null,
});
const workspace: Workspace = {
  workspaceId: "org_north",
  role: "member",
  setupDone: true,
  wall: {
    brandKit: "f_kit",
    media: "f_media",
    mediaImages: "f_img",
    mediaVideos: "f_vid",
    ads: "f_ads",
    competitors: "f_comp",
    moodboards: "f_mood",
    rules: "f_rules",
  },
};
/** The folders by parent; "" is the top. */
const folders: Record<string, Folder[]> = {
  "": [
    folder("f_kit", "Brand kit", { docs: 3 }),
    folder("f_mood", "Moodboards", { folders: 1 }),
    folder("f_launch", "Spring launch", { refs: 4 }),
  ],
  f_mood: [folder("f_board", "Autumn", { refs: 2 }, "f_mood")],
};
const now: Now = {
  items: [],
  budget: { used: 40, total: 100, fixed: 40, full: 0, cards: 0, free: 60 },
  kitCut: false,
  flags: { protectedInSearchOnly: false, notSentCut: false },
};

let me: Me;
const realFetch = globalThis.fetch;
const json = (body: unknown, status = 200): Response =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });

beforeEach(() => {
  pushed.length = 0;
  path = "/";
  log.length = 0;
  heldAtSwitch.length = 0;
  me = {
    userId: "user_lena",
    email: "lena@harbor.example",
    isStaff: false,
    activeOrgId: "org_north",
    orgs: [brand("org_north", "Northwind Apparel")],
  };
  const stub = (input: RequestInfo | URL) => {
    const raw =
      typeof input === "string"
        ? input
        : input instanceof URL
          ? input.href
          : input.url;
    const url = new URL(raw, "https://memory.local.app.dev.sloosh.ai");
    if (url.pathname === "/api/me") return Promise.resolve(json(me));
    if (url.pathname === "/api/mcp/connections")
      return Promise.resolve(
        json({
          connections: [{ id: "c1", createdAt: "2026-12-01", revokedAt: null }],
        }),
      );
    if (url.pathname === "/api/wh/workspace")
      return Promise.resolve(json(workspace));
    if (url.pathname === "/api/wh/folders")
      return Promise.resolve(
        json({
          items: folders[url.searchParams.get("parentId") ?? ""] ?? [],
          nextCursor: null,
        }),
      );
    if (url.pathname === "/api/wh/now") return Promise.resolve(json(now));
    return new Promise<Response>(() => {});
  };
  globalThis.fetch = Object.assign(stub, realFetch);
});

afterEach(() => {
  cleanup();
  act(() => resetUi());
  globalThis.fetch = realFetch;
});

let client: ReturnType<typeof makeQueryClient>;
function mount(node: ReactNode) {
  client = makeQueryClient();
  const wrap = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  return render(node, { wrapper: wrap });
}

/** The links marked as the open page. */
const current = (root: ParentNode) =>
  [...root.querySelectorAll('[aria-current="page"]')].map((a) => a.textContent);

const item = (root: ParentNode, text: string): HTMLButtonElement => {
  const b = [
    ...root.querySelectorAll<HTMLButtonElement>("[role=menuitem]"),
  ].find((x) => x.textContent?.includes(text));
  if (!b) throw new Error(`no menu item "${text}"`);
  return b;
};

/** Opens the account menu once /api/me has answered, and gives it. */
const openAccount = async (root: HTMLElement): Promise<HTMLElement> => {
  await waitFor(() =>
    expect(client.getQueriesData({ queryKey: ["me"] })[0]?.[1]).toBeDefined(),
  );
  const b = root.querySelector<HTMLElement>('button[aria-label="Account"]');
  if (!b) throw new Error("no account button");
  fireEvent.click(b);
  const menu = root.querySelector<HTMLElement>(
    '[role=menu][aria-label="Account"]',
  );
  if (!menu) throw new Error("no account menu");
  return menu;
};

describe("TopBar", () => {
  it("has home, Search with both shortcuts and the account", async () => {
    const { container, getByRole } = mount(<TopBar />);
    const home = getByRole("link", { name: "Warehouse home" });
    expect(home.getAttribute("href")).toBe("/");
    const search = getByRole("button", { name: "Search" });
    expect(search.getAttribute("aria-keyshortcuts")).toBe("Meta+K Control+K");
    fireEvent.click(search);
    expect(getUi().modal).toBe("search");
    expect(getByRole("button", { name: "Account" }).textContent).toBe("LP");
  });

  it("has light and dark as two buttons, one pressed", () => {
    const { getByRole } = mount(<TopBar />);
    const look = getByRole("group", { name: "Look" });
    const pressed = () =>
      [...look.querySelectorAll("[aria-pressed=true]")].map((b) =>
        b.getAttribute("aria-label"),
      );
    fireEvent.click(getByRole("button", { name: "Dark" }));
    expect(pressed()).toEqual(["Dark"]);
    expect(getUi().theme).toBe("dark");
    fireEvent.click(getByRole("button", { name: "Light" }));
    expect(pressed()).toEqual(["Light"]);
    expect(getUi().theme).toBe("light");
  });

  it("asks how to connect when no app is connected", () => {
    const { getByRole } = mount(<TopBar />);
    fireEvent.click(getByRole("button", { name: "Continue with Claude" }));
    expect(getUi().modal).toBe("connect");
    expect(getUi().modalArg).toBe("claude");
  });

  it("opens a chat with the request typed once an app is connected", async () => {
    path = "/f/ads";
    const opened: string[] = [];
    const realOpen = window.open;
    window.open = ((u?: string | URL) => {
      opened.push(String(u));
      return null;
    }) as typeof window.open;
    try {
      const { container, getByRole } = mount(<TopBar />);
      await waitFor(() => {
        fireEvent.click(getByRole("button", { name: "Continue with Claude" }));
        expect(opened).toHaveLength(1);
      });
      act(() => resetUi());
      fireEvent.click(getByRole("button", { name: "Other ways to continue" }));
      fireEvent.click(item(container, "ChatGPT"));
      const urls = opened.map((u) => new URL(u));
      expect(urls.map((u) => u.origin)).toEqual([
        "https://claude.ai",
        "https://chatgpt.com",
      ]);
      for (const u of urls)
        expect(u.searchParams.get("q")).toBe(logic.askFor("/f/ads"));
    } finally {
      window.open = realOpen;
    }
  });

  it("puts the request on the clipboard for an agent with no link for it", async () => {
    const copied: string[] = [];
    const real = navigator.clipboard;
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: (t: string) => Promise.resolve(copied.push(t)) },
    });
    try {
      const { container, getByRole } = mount(<TopBar />);
      await waitFor(() => {
        act(() => resetUi());
        fireEvent.click(
          getByRole("button", { name: "Other ways to continue" }),
        );
        fireEvent.click(item(container, "Muse"));
        expect(copied.length).toBeGreaterThan(0);
      });
      await waitFor(() =>
        expect(getUi().toast?.text).toBe("Copied. Paste it in Muse."),
      );
      expect(copied[0]).toBe(logic.askFor(path));
    } finally {
      Object.defineProperty(navigator, "clipboard", {
        configurable: true,
        value: real,
      });
    }
  });

  it("gives a member with one brand no brands in the account menu", async () => {
    me = {
      ...me,
      orgs: [
        brand("org_north", "Northwind Apparel"),
        { ...brand("org_harbor", "Harbor Home"), setupDone: false },
      ],
    };
    const { container } = mount(<TopBar />);
    const menu = await openAccount(container);
    expect(menu.textContent).toContain("lena@harbor.example");
    expect(
      [...menu.querySelectorAll("[role=menuitem]")].map((x) =>
        x.textContent?.trim(),
      ),
    ).toEqual(["How it works", "Settings", "Trash", "Sign out"]);
    fireEvent.click(item(container, "Trash"));
    expect(pushed).toEqual(["/trash"]);
    fireEvent.click(await openAccount(container).then((m) => item(m, "How")));
    expect(getUi().modal).toBe("readme");
  });

  it("lets staff switch brand and set one up", async () => {
    me = {
      ...me,
      isStaff: true,
      orgs: [
        brand("org_north", "Northwind Apparel"),
        brand("org_harbor", "Harbor Home"),
        { ...brand("org_juniper", "Juniper Kids"), setupDone: false },
      ],
    };
    const { container } = mount(<TopBar />);
    await openAccount(container);
    expect(item(container, "Juniper Kids")).toBeDefined();
    expect(item(container, "Northwind Apparel").disabled).toBe(true);
    fireEvent.click(item(container, "Harbor Home"));
    await waitFor(() => expect(pushed).toEqual(["/"]));
    expect(log).toEqual([
      "setActive org_harbor",
      'getToken {"skipCache":true}',
    ]);
    expect(heldAtSwitch).toEqual([true]);
    await waitFor(() => expect(getUi().switching).toBe(false));
  });

  it("lets a member switch between finished brands, without set-up", async () => {
    me = {
      ...me,
      orgs: [
        brand("org_north", "Northwind Apparel"),
        brand("org_harbor", "Harbor Home"),
        { ...brand("org_juniper", "Juniper Kids"), setupDone: false },
      ],
    };
    const { container } = mount(<TopBar />);
    await openAccount(container);
    expect(container.textContent).not.toContain("Juniper Kids");
    expect(container.textContent).not.toContain("Set up a brand");
    expect(item(container, "Northwind Apparel").disabled).toBe(true);
    fireEvent.click(item(container, "Harbor Home"));
    await waitFor(() => expect(pushed).toEqual(["/"]));
    expect(log).toEqual([
      "setActive org_harbor",
      'getToken {"skipCache":true}',
    ]);
    await waitFor(() => expect(getUi().switching).toBe(false));
  });

  it("opens set-up, not the wall, when staff switch to a brand that still needs it", async () => {
    me = {
      ...me,
      isStaff: true,
      orgs: [
        brand("org_north", "Northwind Apparel"),
        { ...brand("org_harbor", "Harbor Home"), setupDone: false },
      ],
    };
    const { container } = mount(<TopBar />);
    await openAccount(container);
    fireEvent.click(item(container, "Harbor Home"));
    await waitFor(() => expect(pushed).toEqual(["/setup/brand"]));
    expect(heldAtSwitch).toEqual([true]);
    await waitFor(() => expect(getUi().switching).toBe(false));
  });
});

describe("shell-logic", () => {
  it("makes initials from the name, else the email", () => {
    expect(logic.initials("Mira Shah")).toBe("MS");
    expect(logic.initials("", "omar@harbor.example")).toBe("O");
  });

  it("finds the folder in a folder or file URL", () => {
    expect(logic.folderSlugOf("/f/brand-kit")).toBe("brand-kit");
    expect(logic.folderSlugOf("/f/f_launch/r_1")).toBe("f_launch");
    expect(logic.folderSlugOf("/trash")).toBeNull();
  });

  it("lists the brands to switch to, the open one first", () => {
    const north = brand("org_north", "Northwind Apparel");
    const harbor = brand("org_harbor", "Harbor Home");
    const juniper = {
      ...brand("org_juniper", "Juniper Kids"),
      setupDone: false,
    };
    const member: Me = {
      userId: "user_lena",
      email: "lena@harbor.example",
      isStaff: false,
      activeOrgId: "org_harbor",
      orgs: [north, juniper, harbor],
    };
    // A member sees only finished brands.
    expect(logic.switchableBrands(member).map((o) => o.id)).toEqual([
      "org_harbor",
      "org_north",
    ]);
    // The open brand is always there, finished or not.
    expect(
      logic
        .switchableBrands({ ...member, activeOrgId: "org_juniper" })
        .map((o) => o.id),
    ).toEqual(["org_juniper", "org_north", "org_harbor"]);
    // Staff see every brand they are in.
    expect(
      logic.switchableBrands({ ...member, isStaff: true }).map((o) => o.id),
    ).toEqual(["org_harbor", "org_north", "org_juniper"]);
  });

  it("asks for something that fits the folder, and never names the brand", () => {
    expect(logic.askFor("/f/reviews/d_1")).toContain("customer reviews");
    expect(logic.askFor("/f/f_launch")).toBe(logic.askFor("/"));
  });
});
