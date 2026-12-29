import { afterEach, beforeEach, describe, expect, it, mock } from "bun:test";
import type { ReactNode } from "react";
import type {
  Doc,
  Folder,
  KitView,
  Now,
  RefItem,
  RuleItem,
  Workspace,
} from "@/lib/contract";

let pathname = "/f/images";
const pushed: string[] = [];
const replaced: string[] = [];

mock.module("@clerk/nextjs", () => ({
  useAuth: () => ({ orgId: "org_northwind", isLoaded: true, isSignedIn: true }),
}));
mock.module("next/navigation", () => ({
  useRouter: () => ({
    push: (href: string) => {
      pushed.push(href);
    },
    replace: (href: string) => {
      replaced.push(href);
    },
    prefetch: () => undefined,
  }),
  usePathname: () => pathname,
}));

const { act, cleanup, fireEvent, render, waitFor } =
  await import("@testing-library/react");
const { QueryClientProvider } = await import("@tanstack/react-query");
const { makeQueryClient } = await import("@/lib/hooks");
const { getUi, resetUi } = await import("@/lib/store");
const { resetUploads } = await import("@/components/upload/store");
const { FolderView } = await import("./FolderView");
const { readAnswer: readOf } = await import("@/lib/read-fixtures");

const recently = new Date(Date.now() - 3 * 3600_000).toISOString();

const workspace = (role: Workspace["role"] = "owner"): Workspace => ({
  workspaceId: "org_northwind",
  role,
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
});

const folder = (p: Partial<Folder> & Pick<Folder, "id" | "name">): Folder => ({
  parentId: null,
  usage: null,
  effectiveUsage: "chats",
  counts: { refs: 0, docs: 0, folders: 0 },
  wallSlot: null,
  ...p,
});

const ref = (p: Partial<RefItem> & Pick<RefItem, "id">): RefItem => ({
  folderId: "f_img",
  title: "Northwind Apparel lookbook",
  mediaType: "image",
  mime: "image/png",
  size: 2048,
  approval: "approved",
  role: "reference",
  tags: [],
  aiUse: "unknown",
  noAi: false,
  previewUrl: null,
  createdAt: recently,
  createdBy: "Mira Shah",
  revision: 1,
  ...p,
});

const doc = (p: Partial<Doc> & Pick<Doc, "id">): Doc => ({
  kind: "rule",
  title: "Logo spacing",
  description: null,
  descriptionVersion: null,
  descriptionStale: false,
  body: "# Keep clear space around the logo\nOne logo height on every side.",
  version: 2,
  folderId: "f_rules",
  tags: [],
  readFirst: false,
  noAi: false,
  updatedAt: recently,
  ...p,
});

const emptyKit: KitView = {
  status: "none",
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
};

/** The side column's meter reads it on every folder page. */
const emptyNow: Now = {
  items: [],
  budget: { used: 0, total: 8000, fixed: 0, full: 0, cards: 0, free: 8000 },
  kitCut: false,
  flags: { protectedInSearchOnly: false, notSentCut: false },
};

const json = (body: unknown, status = 200): Response =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });

const page = <T,>(items: readonly T[]) => json({ items, nextCursor: null });

let ws: () => Response;
let folders: Record<string, Folder[]>;
let refs: Record<string, RefItem[]>;
let docs: Record<string, Doc[]>;
let rules: RuleItem[];
let kit: KitView;
let refsAnswer: () => Response | null;
let readAnswer: () => Response | null;
let meAnswer: () => Response | null;
let fetched: string[];
let patches: { path: string; body: unknown }[];
let patchAnswer: () => Response | null;

const realFetch = globalThis.fetch;
beforeEach(() => {
  pathname = "/f/images";
  pushed.length = 0;
  replaced.length = 0;
  ws = () => json(workspace());
  folders = {
    "": [
      folder({ id: "f_kit", name: "Brand kit", wallSlot: "brandKit" }),
      folder({ id: "f_media", name: "Media", wallSlot: "media" }),
      folder({ id: "f_rules", name: "Rules", wallSlot: "rules" }),
      folder({
        id: "f_comp",
        name: "Competitors",
        wallSlot: "competitors",
        usage: "search",
        effectiveUsage: "search",
      }),
    ],
  };
  refs = {};
  docs = {};
  rules = [];
  kit = emptyKit;
  refsAnswer = () => null;
  readAnswer = () => null;
  meAnswer = () => null;
  fetched = [];
  patches = [];
  patchAnswer = () => null;
  const stub = (input: RequestInfo | URL, init?: RequestInit) => {
    const raw =
      typeof input === "string"
        ? input
        : input instanceof URL
          ? input.href
          : input.url;
    const url = new URL(raw, "https://memory.local.app.dev.sloosh.ai");
    const path = url.pathname.replace(/^\/api\/wh\//, "");
    fetched.push(path);
    if (path === "onboarding/read") {
      const r = readAnswer();
      return r ? Promise.resolve(r.clone()) : new Promise<Response>(() => {});
    }
    if (path === "workspace") return Promise.resolve(ws().clone());
    if (path === "folders")
      return Promise.resolve(
        page(folders[url.searchParams.get("parentId") ?? ""] ?? []),
      );
    const m = /^folders\/([^/]+)\/(refs|docs)$/.exec(path);
    if (m) {
      const id = decodeURIComponent(m[1] ?? "");
      if (m[2] === "refs") {
        const r = refsAnswer();
        if (r) return Promise.resolve(r.clone());
        return Promise.resolve(page(refs[id] ?? []));
      }
      return Promise.resolve(page(docs[id] ?? []));
    }
    if (path === "refs/previews" && init?.method === "POST") {
      const body: unknown = JSON.parse(String(init.body));
      const ids =
        body &&
        typeof body === "object" &&
        "refIds" in body &&
        Array.isArray(body.refIds)
          ? body.refIds.map(String)
          : [];
      return Promise.resolve(
        json({
          items: ids.map((id: string) => ({
            id,
            previewUrl: `https://cdn.test/${id}.png`,
          })),
        }),
      );
    }
    if (path === "rules") return Promise.resolve(page(rules));
    if (path === "now") return Promise.resolve(json(emptyNow));
    if (path === "kit") return Promise.resolve(json(kit));
    if (path === "competitors") return Promise.resolve(page([]));
    if (path === "imports") return Promise.resolve(json({ items: [] }));
    if (path === "/api/me") {
      const r = meAnswer();
      return r ? Promise.resolve(r.clone()) : new Promise<Response>(() => {});
    }
    const changed = /^(refs|docs)\/([^/]+)$/.exec(path);
    if (changed && init?.method === "PATCH") {
      const body: unknown = JSON.parse(String(init.body));
      patches.push({ path, body });
      const failed = patchAnswer();
      if (failed) return Promise.resolve(failed.clone());
      const id = decodeURIComponent(changed[2] ?? "");
      if (changed[1] === "docs") {
        const tags =
          body && typeof body === "object" && "tags" in body
            ? (body.tags as string[])
            : [];
        return Promise.resolve(json(doc({ id, tags })));
      }
      const patch =
        body && typeof body === "object" && "patch" in body
          ? (body.patch as Partial<RefItem>)
          : {};
      return Promise.resolve(json(ref({ id, ...patch, revision: 2 })));
    }
    return new Promise<Response>(() => {});
  };
  globalThis.fetch = Object.assign(stub, realFetch) as typeof fetch;
});

afterEach(() => {
  cleanup();
  act(() => {
    resetUi();
    resetUploads();
  });
  globalThis.fetch = realFetch;
});

function mount(segment: string) {
  const client = makeQueryClient();
  const wrap = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  return render(<FolderView segment={segment} />, { wrapper: wrap });
}

const button = (root: HTMLElement, text: string): HTMLButtonElement => {
  const b = [...root.querySelectorAll("button")].find(
    (x) => x.textContent?.trim() === text,
  );
  if (!b) throw new Error(`no button "${text}"`);
  return b;
};

/** An icon button, by its aria-label. */
const iconButton = (root: HTMLElement, label: string): HTMLButtonElement => {
  const b = root.querySelector<HTMLButtonElement>(
    `button[aria-label="${label}"]`,
  );
  if (!b) throw new Error(`no icon button "${label}"`);
  return b;
};

/** One part of the brand page, by its heading. */
const part = (root: HTMLElement, title: string): HTMLElement => {
  const h = [...root.querySelectorAll("h2")].find(
    (x) => x.textContent === title,
  );
  if (!h?.parentElement) throw new Error(`no part "${title}"`);
  return h.parentElement;
};

const website = (root: HTMLElement): HTMLElement => {
  const w = root.querySelector<HTMLElement>('[aria-label="Website"]');
  if (!w) throw new Error("no website pictures");
  return w;
};

const BADGE = ".tile__pic .sl-badge";
const MENU_ITEM = ".filemenu [role^=menuitem]";

const texts = (root: HTMLElement, sel: string): string[] =>
  [...root.querySelectorAll(sel)].map((x) => x.textContent?.trim() ?? "");

describe("FolderView", () => {
  it("shows skeleton tiles while the brand loads", () => {
    globalThis.fetch = Object.assign(
      () => new Promise<Response>(() => {}),
      realFetch,
    ) as typeof fetch;
    const { container } = mount("images");
    const grid = container.querySelector(".grid[role=status]");
    expect(grid?.getAttribute("aria-label")).toBe("Loading Media");
    expect(grid?.querySelectorAll(".tile .tile__pic.skel")).toHaveLength(9);
  });

  it("shows a calm note when the brand is not set up", async () => {
    ws = () =>
      json({ error: { code: "read_only", message: "Read only" } }, 403);
    const { container } = mount("images");
    await waitFor(() =>
      expect(container.querySelector(".empty h2")?.textContent).toBe(
        "Not set up yet",
      ),
    );
    expect(getUi().toast).toBeNull();
  });

  it("lists Media's pictures and clips as tiles, with group tabs, and opens one", async () => {
    refs = {
      f_img: [
        ref({ id: "r_look", title: "Northwind Apparel lookbook" }),
        ref({ id: "r_bad", title: "Harbor Home banner", role: "bad" }),
      ],
      f_vid: [
        ref({
          id: "r_clip",
          folderId: "f_vid",
          title: "Juniper Kids teaser",
          mediaType: "video",
          mime: "video/mp4",
        }),
      ],
    };
    const { container } = mount("images");
    await waitFor(() =>
      expect(container.querySelectorAll(".grid .tile")).toHaveLength(2),
    );
    expect(container.querySelector("h1")?.textContent).toBe("Media");
    expect(
      container
        .querySelector('nav[aria-label="You are in"] a')
        ?.getAttribute("href"),
    ).toBe("/");
    expect(texts(container, "[role=tablist] [role=tab]")).toEqual([
      "Images2",
      "Videos1",
      "Voice0",
    ]);
    expect(texts(container, ".tile__name").sort()).toEqual([
      "Harbor Home banner",
      "Northwind Apparel lookbook",
    ]);
    expect(texts(container, BADGE)).toEqual(["Bad example"]);
    expect(
      button(container, "AI reads this").getAttribute("aria-haspopup"),
    ).toBe("menu");
    expect(button(container, "Add files")).toBeTruthy();
    await waitFor(() =>
      expect(
        container.querySelector('[data-id="r_look"] img')?.getAttribute("src"),
      ).toBe("https://cdn.test/r_look.png"),
    );

    const open = container.querySelector<HTMLButtonElement>(
      'button.tile__open[data-id="r_look"]',
    );
    if (!open) throw new Error("no tile");
    fireEvent.click(open);
    expect(pushed).toEqual(["/f/images/r_look?type=ref"]);

    fireEvent.click(button(container, "Videos1"));
    await waitFor(() =>
      expect(texts(container, ".tile__name")).toEqual(["Juniper Kids teaser"]),
    );
  });

  it("marks the open file and offers its actions", async () => {
    pathname = "/f/images/r_look";
    refs = { f_img: [ref({ id: "r_look" })] };
    const { container } = mount("images");
    await waitFor(() =>
      expect(container.querySelector(".tile.is-on")).not.toBeNull(),
    );
    const more = container.querySelector<HTMLButtonElement>(
      '.tile__more [aria-label="Actions for Northwind Apparel lookbook"]',
    );
    if (!more) throw new Error("no menu button");
    fireEvent.click(more);
    expect(texts(container, MENU_ITEM)).toEqual([
      "Open",
      "Download",
      "Copy link",
      "Rename",
      "Move",
      "Delete",
    ]);
    fireEvent.click(button(container, "Rename"));
    expect(getUi().modal).toBe("rename");
  });

  const signedIn = (role: "owner" | "member") =>
    json({
      userId: "user_mira",
      email: null,
      isStaff: false,
      activeOrgId: "org_northwind",
      orgs: [
        {
          id: "org_northwind",
          name: "Northwind Apparel",
          role,
          setupDone: true,
        },
      ],
    });

  const openMenu = async (
    container: HTMLElement,
    name = "Northwind Apparel lookbook",
  ): Promise<void> => {
    const more = await waitFor(() => {
      const b = container.querySelector<HTMLButtonElement>(
        `[aria-label="Actions for ${name}"]`,
      );
      if (!b) throw new Error("no menu button");
      return b;
    });
    fireEvent.click(more);
  };

  it("gives the owner the marks on a ref, and sends the change", async () => {
    meAnswer = () => signedIn("owner");
    refs = {
      f_img: [ref({ id: "r_look", role: "good", tags: ["ss27", "Winner"] })],
    };
    const { container } = mount("images");
    // memory-service reads the winner tag in any case: role good and "Winner" make a winner.
    await waitFor(() => expect(texts(container, BADGE)).toEqual(["Winner"]));
    await openMenu(container);
    await waitFor(() =>
      expect(texts(container, MENU_ITEM)).toEqual([
        "Open",
        "Download",
        "Copy link",
        "Rename",
        "Move",
        "Mark as a good example",
        "Mark as a bad example",
        "Mark as a winner",
        "Clear the mark",
        "No AI use",
        "Delete",
      ]),
    );
    const checks = [
      ...container.querySelectorAll(".filemenu [role=menuitemcheckbox]"),
    ];
    expect(checks.map((c) => c.getAttribute("aria-checked"))).toEqual([
      "false",
      "false",
      "true",
      "false",
    ]);
    expect(container.querySelectorAll(".filemenu .is-selected")).toHaveLength(
      1,
    );
    expect(button(container, "Clear the mark").disabled).toBe(false);

    // The ticked Winner still writes: it puts the winner tag in the one spelling the site shows.
    fireEvent.click(button(container, "Mark as a winner"));
    await waitFor(() => expect(patches).toHaveLength(1));
    expect(patches[0]).toEqual({
      path: "refs/r_look",
      body: {
        expectedRevision: 1,
        patch: { role: "good", tags: ["ss27", "winner"] },
      },
    });
    await waitFor(() => expect(getUi().toast?.text).toBe("Marked as a winner"));
    expect(getUi().toast?.action?.label).toBe("Undo");
    act(() => getUi().toast?.action?.run());
    await waitFor(() => expect(patches).toHaveLength(2));
    expect(patches[1]).toEqual({
      path: "refs/r_look",
      body: {
        expectedRevision: 2,
        patch: { role: "good", tags: ["ss27", "Winner"] },
      },
    });
  });

  it("drops another spelling of the winner tag when the owner picks good example", async () => {
    meAnswer = () => signedIn("owner");
    refs = {
      f_img: [ref({ id: "r_look", role: "good", tags: ["ss27", "Winner"] })],
    };
    const { container } = mount("images");
    await openMenu(container);
    await waitFor(() =>
      expect(
        button(container, "Mark as a winner").getAttribute("aria-checked"),
      ).toBe("true"),
    );
    fireEvent.click(button(container, "Mark as a good example"));
    await waitFor(() => expect(patches).toHaveLength(1));
    expect(patches[0]).toEqual({
      path: "refs/r_look",
      body: {
        expectedRevision: 1,
        patch: { role: "good", tags: ["ss27"] },
      },
    });
    await waitFor(() =>
      expect(getUi().toast?.text).toBe("Marked as a good example"),
    );
  });

  it("lets the owner clear a winner, keeping every other tag", async () => {
    meAnswer = () => signedIn("owner");
    refs = {
      f_img: [
        ref({
          id: "r_look",
          role: "good",
          tags: [
            "ss27",
            "winner",
            "good example",
            "tier:winner",
            "started:2026-11-01",
            "active",
            "seen:2026-12-11",
          ],
        }),
      ],
    };
    const { container } = mount("images");
    await waitFor(() => expect(texts(container, BADGE)).toEqual(["Winner"]));
    expect(texts(container, ".tile__meta")).toEqual([
      "Image · Running for 40 days · 2 KB",
    ]);
    await openMenu(container);
    await waitFor(() =>
      expect(
        [
          ...container.querySelectorAll(".filemenu [role=menuitemcheckbox]"),
        ].map((c) => c.getAttribute("aria-checked")),
      ).toEqual(["false", "false", "true", "false"]),
    );
    fireEvent.click(button(container, "Clear the mark"));
    await waitFor(() => expect(patches).toHaveLength(1));
    expect(patches[0]).toEqual({
      path: "refs/r_look",
      body: {
        expectedRevision: 1,
        patch: {
          role: "reference",
          tags: [
            "ss27",
            "tier:winner",
            "started:2026-11-01",
            "active",
            "seen:2026-12-11",
          ],
        },
      },
    });
    await waitFor(() => expect(getUi().toast?.text).toBe("Mark cleared"));
  });

  it("says someone changed a mark first, and reads the folder again", async () => {
    meAnswer = () => signedIn("owner");
    refs = {
      f_img: [ref({ id: "r_look", role: "reference", tags: ["ss27"] })],
    };
    patchAnswer = () =>
      json({ error: { code: "conflict", message: "revision moved" } }, 409);
    const { container } = mount("images");
    await openMenu(container);
    await waitFor(() =>
      expect(button(container, "Clear the mark").disabled).toBe(true),
    );
    const reads = fetched.filter((p) => p === "folders/f_img/refs").length;
    fireEvent.click(button(container, "Mark as a bad example"));
    await waitFor(() => expect(patches).toHaveLength(1));
    expect(patches[0]).toEqual({
      path: "refs/r_look",
      body: {
        expectedRevision: 1,
        patch: { role: "bad", tags: ["ss27"] },
      },
    });
    await waitFor(() =>
      expect(getUi().toast?.text).toBe(
        "Someone changed this first. Reload and try again.",
      ),
    );
    expect(getUi().toast?.tone).toBe("error");
    await waitFor(() =>
      expect(
        fetched.filter((p) => p === "folders/f_img/refs").length,
      ).toBeGreaterThan(reads),
    );
  });

  it("lets the owner turn No AI use on for a rule", async () => {
    pathname = "/f/playbook";
    meAnswer = () => signedIn("owner");
    rules = [
      {
        ...doc({ id: "d_tone", title: "Tone", tags: ["voice"] }),
        folderPath: [],
      },
    ];
    const { container } = mount("playbook");
    await openMenu(container, "Tone");
    await waitFor(() =>
      expect(texts(container, ".filemenu [role=menuitemcheckbox]")).toEqual([
        "No AI use",
      ]),
    );
    fireEvent.click(button(container, "No AI use"));
    await waitFor(() => expect(patches).toHaveLength(1));
    expect(patches[0]).toEqual({
      path: "docs/d_tone",
      body: { tags: ["voice", "no-ai"] },
    });
    await waitFor(() => expect(getUi().toast?.text).toBe("Marked No AI use"));
  });

  it("shows a member the marks but not the controls", async () => {
    meAnswer = () => signedIn("member");
    refs = {
      f_img: [
        ref({
          id: "r_look",
          role: "good",
          tags: ["winner", "no-ai"],
          noAi: true,
        }),
      ],
    };
    const { container } = mount("images");
    await waitFor(() => expect(texts(container, BADGE)).toEqual(["No AI use"]));
    await openMenu(container);
    await waitFor(() => expect(fetched).toContain("/api/me"));
    // Let the session answer land before checking what the menu holds.
    await act(() => new Promise((done) => setTimeout(done, 50)));
    expect(texts(container, MENU_ITEM)).toContain("Rename");
    expect(
      container.querySelectorAll(".filemenu [role=menuitemcheckbox]"),
    ).toHaveLength(0);
    for (const label of ["Mark as a winner", "Clear the mark"])
      expect(texts(container, MENU_ITEM)).not.toContain(label);
    expect(patches).toEqual([]);
  });

  const ruleMenu = async (
    role: "owner" | "member",
    name: string,
  ): Promise<string[]> => {
    pathname = "/f/playbook";
    meAnswer = () => signedIn(role);
    rules = [
      {
        ...doc({ id: "d_tone", title: "Tone", protected: true }),
        folderPath: [],
      },
      {
        ...doc({ id: "d_spacing", title: "Spacing", protected: false }),
        folderPath: [],
      },
    ];
    const { container } = mount("playbook");
    await openMenu(container, name);
    await waitFor(() => expect(fetched).toContain("/api/me"));
    // Let the session answer land before checking what the menu holds.
    await act(() => new Promise((done) => setTimeout(done, 50)));
    return texts(container, MENU_ITEM);
  };

  it("keeps a member from moving or deleting a protected doc, but not from renaming it", async () => {
    expect(await ruleMenu("member", "Tone")).toEqual([
      "Open",
      "Download",
      "Copy link",
      "Rename",
    ]);
  });

  it("gives a member Move and Delete on a doc that is not protected", async () => {
    expect(await ruleMenu("member", "Spacing")).toEqual([
      "Open",
      "Download",
      "Copy link",
      "Rename",
      "Move",
      "Delete",
    ]);
  });

  it("gives the owner Move and Delete on a protected doc", async () => {
    expect(await ruleMenu("owner", "Tone")).toEqual([
      "Open",
      "Download",
      "Copy link",
      "Rename",
      "Move",
      "No AI use",
      "Delete",
    ]);
  });

  it("says when a folder is empty, with its main button", async () => {
    const { container } = mount("inspiration");
    await waitFor(() =>
      expect(container.querySelector(".empty h2")?.textContent).toBe(
        "Nothing in Moodboards yet",
      ),
    );
    expect(container.querySelector(".empty p")?.textContent).toBe(
      "Pictures and links for Claude to follow.",
    );
    fireEvent.click(button(container, "New moodboard"));
    expect(getUi().modal).toBe("board");
    fireEvent.click(iconButton(container, "Paste a link"));
    expect(getUi().modal).toBe("link");
  });

  it("sends a folder that is not there back to the wall", async () => {
    refsAnswer = () =>
      json({ error: { code: "not_found", message: "Missing" } }, 404);
    mount("f_gone");
    await waitFor(() => expect(replaced).toEqual(["/"]));
  });

  it("says why a folder did not open, and tries again", async () => {
    refsAnswer = () =>
      json({ error: { code: "not_found", message: "Missing" } }, 404);
    const { container } = mount("images");
    await waitFor(() =>
      expect(container.querySelector(".empty h2")?.textContent).toBe(
        "We couldn’t open Media",
      ),
    );
    expect(container.querySelector(".empty p")?.textContent).not.toContain(
      "not_found",
    );
    refsAnswer = () => null;
    refs = { f_media: [ref({ id: "r_back", folderId: "f_media" })] };
    fireEvent.click(button(container, "Try again"));
    await waitFor(() =>
      expect(container.querySelector('[data-id="r_back"]')).not.toBeNull(),
    );
  });

  it("lists rules, Read this first on top, with no approvals", async () => {
    pathname = "/f/playbook";
    rules = [
      {
        ...doc({ id: "d_tone", title: "Tone", body: "Warm, plain words." }),
        folderPath: [],
      },
      {
        ...doc({ id: "d_first", title: "Start here", readFirst: true }),
        folderPath: [],
      },
      {
        ...doc({ id: "d_media", title: "Photo crops", folderId: "f_media" }),
        folderPath: ["Media"],
      },
    ];
    const { container } = mount("playbook");
    const rows = () => [
      ...container.querySelectorAll('ul[aria-label="Rules"] > li'),
    ];
    await waitFor(() => expect(rows()).toHaveLength(3));
    expect(
      rows()[0]?.querySelector("button[data-id]")?.getAttribute("data-id"),
    ).toBe("d_first");
    expect(rows()[0]?.querySelector("b")?.textContent).toBe(
      "Keep clear space around the logo",
    );
    // Each row says what the rule applies to and when it changed.
    const line = (id: string) =>
      container.querySelector(`[data-id="${id}"] small`)?.textContent;
    expect(line("d_tone")).toBe("Whole brand · 3 hours ago");
    expect(line("d_media")).toBe("Media · 3 hours ago");
    expect(container.textContent).not.toContain("Approve");
    expect(container.textContent).not.toContain("Draft");
    // Rules are always read: no usage chip.
    expect(container.textContent).not.toContain("AI reads this");
    expect(container.textContent).not.toContain("Search only");
    expect(button(container, "Add a rule")).toBeTruthy();
  });

  it("says when the brand could not be read, with a way to read it again", async () => {
    pathname = "/f/brand-kit";
    kit = { ...emptyKit, status: "failed" };
    const { container, findByRole } = mount("brand-kit");
    await findByRole("heading", { name: "We couldn’t read the brand" });
    expect(texts(container, "main .empty button")).toEqual([
      "Read the brand again",
    ]);
  });

  it("shows the brand, its design files and its own files on one page", async () => {
    pathname = "/f/brand-kit";
    kit = {
      ...emptyKit,
      status: "ready",
      overview: " Warm basics for every day. ",
      tagline: "Made to last",
      palette: [{ hex: "#1F3A5F", name: "Harbor blue", group: "primary" }],
      fonts: [{ family: "Inter", weight: "600", size: "14px", fileUrl: null }],
      logos: [{ url: "https://cdn.test/logo.svg", colors: ["#111111"] }],
      characters: [{ url: "https://cdn.test/c1.png", name: "Mira" }],
      scenes: [{ url: "https://cdn.test/s1.png", name: null }],
    };
    refs = { f_kit: [ref({ id: "r_logo", folderId: "f_kit", title: "Logo" })] };
    const { container } = mount("brand-kit");
    await waitFor(() =>
      expect(container.querySelector('[data-id="r_logo"]')).not.toBeNull(),
    );
    // What the read did not find (Website, Poses) is left out.
    expect(texts(container, "main h2")).toEqual([
      "Logo",
      "Colours",
      "Type",
      "Characters",
      "Backgrounds",
      "Files",
    ]);
    expect(
      part(container, "Logo").querySelector("img")?.getAttribute("src"),
    ).toBe("https://cdn.test/logo.svg");
    expect(texts(part(container, "Colours"), "button b")).toEqual([
      "Harbor blue",
    ]);
    expect(texts(part(container, "Type"), "b")).toEqual(["Inter"]);
    expect(texts(part(container, "Type"), "small")).toEqual(["600 · 14px"]);
    expect(texts(part(container, "Characters"), "figcaption")).toEqual([
      "Mira",
    ]);
    expect(texts(part(container, "Backgrounds"), "figcaption")).toEqual([
      "Background 1",
    ]);
    expect(
      [...container.querySelectorAll(".kit__words p")].map(
        (p) => p.textContent,
      ),
    ).toEqual(["Made to last", "Warm basics for every day."]);
    // The design files are made from the same kit, with nothing to press first.
    const code = container.querySelector<HTMLElement>(
      '[aria-label="Design files"]',
    );
    if (!code) throw new Error("no design files");
    expect(code.querySelector("pre")?.textContent).toContain("#1F3A5F");
    fireEvent.click(button(code, "CSS"));
    expect(code.querySelector("pre")?.textContent).toContain(
      "--color-harbor-blue: #1F3A5F;",
    );
    const again = button(container, "Read the brand again");
    expect(again.disabled).toBe(false);
    fireEvent.click(again);
    expect(getUi().modal).toBe("kit-refresh");
  });

  it("keeps Read the brand again off for the whole read, not only while the kit builds", async () => {
    pathname = "/f/brand-kit";
    kit = { ...emptyKit, status: "ready", overview: "Warm basics." };
    // The kit is ready, but research still runs.
    readAnswer = () =>
      json(
        readOf(
          [
            ["website", "done"],
            ["instagram", "running"],
          ],
          true,
        ),
      );
    const { container } = mount("brand-kit");
    await waitFor(() =>
      expect(
        [...container.querySelectorAll("main [role=status]")].map(
          (x) => x.textContent,
        ),
      ).toEqual([expect.stringContaining("Reading the brand")]),
    );
    expect(container.querySelector(".kit__words")?.textContent).toContain(
      "Warm basics.",
    );
    expect(container.textContent).not.toContain("Read the brand again");
  });

  it("shows the website's labelled pages and ONE phone picture, and opens a picture", async () => {
    pathname = "/f/brand-kit";
    const shot = (
      refId: string,
      page: number,
      label: string,
      device: "desktop" | "phone" = "desktop",
    ) => ({
      refId,
      page,
      label,
      url: `https://www.harbor-home.example/${page === 1 ? "" : label.toLowerCase()}`,
      device,
      previewUrl: `https://cdn.test/${refId}.png`,
    });
    kit = {
      ...emptyKit,
      status: "ready",
      siteImages: ["https://cdn.test/old-home.png"],
      sitePages: [
        shot("mref_d1", 1, "Home"),
        shot("mref_p1", 1, "Home on a phone", "phone"),
        shot("mref_d2", 2, "Shop"),
        shot("mref_p2", 2, "Shop on a phone", "phone"),
        shot("mref_d3", 3, "Our story"),
      ],
    };
    const { container } = mount("brand-kit");
    const web = await waitFor(() => website(container));
    // The pages in order, then the one phone picture.
    expect(
      [...web.querySelectorAll("button")].map((x) => [
        x.getAttribute("aria-label"),
        x.textContent,
        x.querySelector("img")?.getAttribute("src"),
      ]),
    ).toEqual([
      ["Open the Home screenshot", "Home", "https://cdn.test/mref_d1.png"],
      ["Open the Shop screenshot", "Shop", "https://cdn.test/mref_d2.png"],
      [
        "Open the Our story screenshot",
        "Our story",
        "https://cdn.test/mref_d3.png",
      ],
      [
        "Open the Home on a phone screenshot",
        "On a phone",
        "https://cdn.test/mref_p1.png",
      ],
    ]);
    // Each picture opens its file in the drawer.
    fireEvent.click(iconButton(web, "Open the Shop screenshot"));
    fireEvent.click(iconButton(web, "Open the Home on a phone screenshot"));
    expect(pushed).toEqual([
      "/f/brand-kit/mref_d2?type=ref",
      "/f/brand-kit/mref_p1?type=ref",
    ]);
  });

  it("shows the old unlabelled screenshots when the read filed no page pictures", async () => {
    pathname = "/f/brand-kit";
    kit = {
      ...emptyKit,
      status: "ready",
      siteImages: ["https://cdn.test/home.png", "https://cdn.test/shop.png"],
      sitePages: [],
    };
    const opened: string[] = [];
    const realOpen = window.open;
    window.open = ((u?: string | URL) => {
      opened.push(String(u));
      return null;
    }) as typeof window.open;
    try {
      const { container } = mount("brand-kit");
      const web = await waitFor(() => website(container));
      expect(
        [...web.querySelectorAll("button")].map((x) => [
          x.getAttribute("aria-label"),
          x.textContent,
        ]),
      ).toEqual([
        ["Open screenshot 1", ""],
        ["Open screenshot 2", ""],
      ]);
      fireEvent.click(iconButton(web, "Open screenshot 2"));
      expect(opened).toEqual(["https://cdn.test/shop.png"]);
      expect(pushed).toEqual([]);
    } finally {
      window.open = realOpen;
    }
  });

  it("covers the brand's DESIGN.md with the guide cover", async () => {
    pathname = "/f/brand-kit";
    kit = {
      ...emptyKit,
      status: "ready",
      name: "Harbor Home",
      palette: [
        { hex: "#1F3A5F", name: "Harbor blue", group: "primary" },
        { hex: "#F4EDE4", name: "Sand", group: "primary" },
      ],
    };
    docs = {
      f_kit: [
        doc({
          id: "d_design",
          folderId: "f_kit",
          title: "DESIGN.md",
          body: "---\nname: Harbor Home\n---\n# Overview",
          tags: ["design-md", "read-first"],
        }),
        doc({ id: "d_spacing", folderId: "f_kit" }),
      ],
    };
    const { container } = mount("brand-kit");
    await waitFor(() =>
      expect(container.querySelector('[data-id="d_design"]')).not.toBeNull(),
    );
    const design = container.querySelector('[data-id="d_design"] .th__paper');
    expect(design?.className).toBe("th__paper th__paper--brand");
    expect(design?.querySelector(".th__word")?.textContent).toBe("harbor");
    expect(design?.querySelector("span")?.textContent).toBe("Brand guidelines");
    expect(
      (design as HTMLElement | null)?.style.background.toLowerCase(),
    ).toContain("#1f3a5f");
    // Any other doc keeps its paper.
    const other = container.querySelector('[data-id="d_spacing"] .th__paper');
    expect(other?.className).toBe("th__paper");
    expect(other?.querySelector("b")?.textContent).toBe(
      "Keep clear space around the logo",
    );
  });

  it("shows a member the folder's usage without its menu", async () => {
    ws = () => json(workspace("member"));
    refs = { f_img: [ref({ id: "r_look" })] };
    const { container } = mount("images");
    await waitFor(() =>
      expect(container.querySelector('[data-id="r_look"]')).not.toBeNull(),
    );
    expect(container.querySelector("header")?.textContent).toContain(
      "AI reads this",
    );
    expect(() => button(container, "AI reads this")).toThrow();
    expect(container.querySelector("header [aria-haspopup=menu]")).toBeNull();
  });

  it("offers Read the brand again only to owners", async () => {
    pathname = "/f/brand-kit";
    ws = () => json(workspace("member"));
    kit = {
      ...emptyKit,
      status: "ready",
      overview: "Warm basics for every day.",
    };
    refs = { f_kit: [ref({ id: "r_logo", folderId: "f_kit", title: "Logo" })] };
    const { container } = mount("brand-kit");
    await waitFor(() =>
      expect(container.querySelector(".kit__words")?.textContent).toContain(
        "Warm basics for every day.",
      ),
    );
    expect(container.textContent).not.toContain("Read the brand again");
    // Only an owner's button asks for the read.
    expect(fetched).not.toContain("onboarding/read");
  });

  it("keeps Add a competitor for owners", async () => {
    pathname = "/f/competitors";
    folders.f_comp = [
      folder({ id: "f_c1", name: "Harbor Home", parentId: "f_comp" }),
    ];
    ws = () => json(workspace("member"));
    const member = mount("competitors");
    await waitFor(() =>
      expect(member.container.querySelector('[data-id="f_c1"]')).not.toBeNull(),
    );
    expect(
      [...member.container.querySelectorAll("button")].some(
        (b) => b.textContent?.trim() === "Add a competitor",
      ),
    ).toBe(false);
    fireEvent.click(
      member.container.querySelector<HTMLButtonElement>('[data-id="f_c1"]') ??
        document.body,
    );
    expect(pushed).toEqual(["/f/f_c1"]);
    cleanup();

    ws = () => json(workspace("owner"));
    const owner = mount("competitors");
    await waitFor(() =>
      expect(button(owner.container, "Add a competitor")).toBeTruthy(),
    );
  });

  describe("Customer reviews", () => {
    const withReviews = (): Workspace => ({
      ...workspace(),
      wall: { ...workspace().wall, reviews: "f_rev" },
    });
    beforeEach(() => {
      ws = () => json(withReviews());
      folders[""] = [
        ...(folders[""] ?? []).map((f) =>
          f.id === "f_comp"
            ? { ...f, counts: { refs: 0, docs: 0, folders: 3 } }
            : f,
        ),
        // memory-service answers wallSlot null for this folder (bts#3263).
        folder({
          id: "f_rev",
          name: "Customer reviews",
          usage: "search",
          effectiveUsage: "search",
          counts: { refs: 1, docs: 0, folders: 0 },
        }),
      ];
      refs = {
        f_rev: [
          ref({
            id: "r_rev",
            folderId: "f_rev",
            title: "Harbor Home reviews",
            mediaType: "text",
            mime: "text/csv",
          }),
        ],
      };
    });

    it("lists the reviews folder's files, search only", async () => {
      pathname = "/f/reviews";
      const { container } = mount("reviews");
      await waitFor(() =>
        expect(texts(container, ".tile__name")).toEqual([
          "Harbor Home reviews",
        ]),
      );
      expect(container.querySelector("h1")?.textContent).toBe(
        "Customer reviews",
      );
      expect(button(container, "Search only")).toBeTruthy();
      expect(fetched).toContain("folders/f_rev/refs");
      expect(button(container, "Add files")).toBeTruthy();
    });

    it("asks for reviews without names and emails when there are none", async () => {
      refs = {};
      pathname = "/f/reviews";
      const { container } = mount("reviews");
      await waitFor(() =>
        expect(container.querySelector(".empty h2")?.textContent).toBe(
          "Nothing in Customer reviews yet",
        ),
      );
      expect(container.querySelector(".empty p")?.textContent).toBe(
        "Drop a CSV or JSON. Remove names and emails first.",
      );
    });

    it("sends /f/reviews on an older wall back to the wall without asking for it", async () => {
      ws = () => json(workspace());
      pathname = "/f/reviews";
      mount("reviews");
      await waitFor(() => expect(replaced).toEqual(["/"]));
      expect(fetched.some((p) => p.includes("reviews"))).toBe(false);
    });
  });

  it("covers a competitor tile with its first three pictures, the first in front", async () => {
    pathname = "/f/competitors";
    folders.f_comp = [
      folder({ id: "f_c1", name: "Harbor Home", parentId: "f_comp" }),
    ];
    refs = {
      f_c1: ["r_1", "r_2", "r_3", "r_4", "r_5"].map((id) =>
        ref({ id, folderId: "f_c1" }),
      ),
    };
    const { container } = mount("competitors");
    await waitFor(() =>
      expect(
        [...container.querySelectorAll('[data-id="f_c1"] .tile__pic img')].map(
          (x) => x.getAttribute("src"),
        ),
      ).toEqual([
        "https://cdn.test/r_3.png",
        "https://cdn.test/r_2.png",
        "https://cdn.test/r_1.png",
      ]),
    );
  });
});
