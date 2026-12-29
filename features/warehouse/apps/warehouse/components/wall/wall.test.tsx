import { afterEach, beforeEach, describe, expect, it, mock } from "bun:test";
import type { ReactNode } from "react";
import type { Folder, Me, Workspace } from "@/lib/contract";

// ---- Clerk and Next stand-ins ----

const pushed: string[] = [];

mock.module("@clerk/nextjs", () => ({
  useAuth: (o?: { treatPendingAsSignedOut?: boolean }) => {
    if (o?.treatPendingAsSignedOut !== false)
      throw new Error("useAuth needs treatPendingAsSignedOut: false");
    return {
      orgId: "org_north",
      isLoaded: true,
      isSignedIn: true,
      getToken: () => Promise.resolve("t"),
    };
  },
  useUser: () => ({
    isLoaded: true,
    user: {
      firstName: "Mira",
      fullName: "Mira Shah",
      primaryEmailAddress: { emailAddress: "mira@northwind.example" },
    },
  }),
  useClerk: () => ({
    signOut: () => Promise.resolve(),
    setActive: () => Promise.resolve(),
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
  usePathname: () => "/",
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
const { addPending, resetUploads } = await import("@/components/upload/store");
const { WallPage } = await import("./Wall");
const logic = await import("./wall-logic");

// ---- a fake Northwind Apparel ----

const wall: Workspace["wall"] = {
  brandKit: "f_kit",
  media: "f_media",
  mediaImages: "f_img",
  mediaVideos: "f_vid",
  ads: "f_ads",
  competitors: "f_comp",
  moodboards: "f_boards",
  rules: "f_rules",
};

const folder = (
  id: string,
  name: string,
  parentId: string | null,
  counts: Partial<Folder["counts"]> = {},
  wallSlot: Folder["wallSlot"] = null,
): Folder => ({
  id,
  name,
  parentId,
  usage: null,
  effectiveUsage: "chats",
  counts: { refs: 0, docs: 0, folders: 0, ...counts },
  wallSlot,
});

const top: Folder[] = [
  folder("f_kit", "Brand kit", null, { docs: 3 }, "brandKit"),
  folder("f_media", "Media", null, { refs: 1, folders: 2 }, "media"),
  folder("f_ads", "Ads", null, {}, "ads"),
  folder("f_comp", "Competitors", null, { refs: 2 }, "competitors"),
  folder("f_boards", "Moodboards", null, { folders: 1 }, "moodboards"),
  folder("f_rules", "Rules", null, { docs: 1 }, "rules"),
  folder("f_launch", "Spring launch", null, { refs: 4 }),
];
const children: Record<string, Folder[]> = {
  f_media: [
    folder("f_img", "Images", "f_media", { refs: 5 }, "mediaImages"),
    folder("f_vid", "Videos", "f_media", { refs: 2 }, "mediaVideos"),
  ],
};

const me: Me = {
  userId: "user_mira",
  email: "mira@northwind.example",
  isStaff: false,
  activeOrgId: "org_north",
  orgs: [
    {
      id: "org_north",
      name: "Northwind Apparel",
      role: "member",
      setupDone: true,
    },
  ],
};
const workspace: Workspace = {
  workspaceId: "org_north",
  role: "member",
  setupDone: true,
  wall,
};

// ---- fetch stub ----

const json = (body: unknown, status = 200): Response =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });

let answerWorkspace: () => Response;
const realFetch = globalThis.fetch;

beforeEach(() => {
  pushed.length = 0;
  answerWorkspace = () => json(workspace);
  const stub = (input: RequestInfo | URL) => {
    const raw =
      typeof input === "string"
        ? input
        : input instanceof URL
          ? input.href
          : input.url;
    const url = new URL(raw, "https://memory.local.app.dev.sloosh.ai");
    if (url.pathname === "/api/me") return Promise.resolve(json(me));
    if (url.pathname === "/api/wh/workspace")
      return Promise.resolve(answerWorkspace());
    if (url.pathname === "/api/wh/folders") {
      const parent = url.searchParams.get("parentId");
      const items = parent ? (children[parent] ?? []) : top;
      return Promise.resolve(json({ items, nextCursor: null }));
    }
    return new Promise<Response>(() => {});
  };
  globalThis.fetch = Object.assign(stub, realFetch);
});

afterEach(() => {
  cleanup();
  act(() => {
    resetUi();
    resetUploads();
  });
  globalThis.fetch = realFetch;
});

function mount(node: ReactNode) {
  const client = makeQueryClient();
  const wrap = ({ children: c }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{c}</QueryClientProvider>
  );
  return render(node, { wrapper: wrap });
}

// ---- the page ----

describe("WallPage", () => {
  it("shows the loading state, then the wall folders in order and the brand's own folders", async () => {
    const { getByRole, findByRole } = mount(<WallPage />);
    expect(getByRole("status").textContent).toContain("Opening");

    await findByRole("region", { name: "What goes in" });
    // The brand's own name is the way to the brand page, so the Brand kit has no card.
    const name = getByRole("heading", { level: 1 });
    expect(name.textContent).toBe("Northwind Apparel");
    expect(name.closest("a")?.getAttribute("href")).toBe("/f/brand-kit");
    const cards = [
      ...getByRole("region", { name: "What goes in" }).querySelectorAll("a"),
    ];
    expect(cards.map((a) => a.getAttribute("href"))).toEqual([
      "/f/images",
      "/f/ads",
      "/f/inspiration",
      "/f/competitors",
      "/f/playbook",
      "/f/f_launch",
    ]);
    // Media counts what its Images and Videos hold.
    await waitFor(() =>
      expect(cards[0]?.getAttribute("aria-label")).toBe("Media: 8 files"),
    );
    // Ads is empty; Moodboards holds a board.
    expect(cards[1]?.getAttribute("aria-label")).toBe("Ads: Empty");
    expect(cards[1]?.querySelector(".print--empty")).not.toBeNull();
    expect(cards[2]?.getAttribute("aria-label")).toBe("Moodboards: 1 folder");
    expect(cards[2]?.querySelector(".print--empty")).toBeNull();
  });

  it("opens the link dialog and the new folder dialog", async () => {
    const { findByRole, getByRole } = mount(<WallPage />);
    fireEvent.click(await findByRole("button", { name: "Paste a link" }));
    expect(getUi().modal).toBe("link");
    fireEvent.click(getByRole("button", { name: "New folder" }));
    expect(getUi().modal).toBe("folder");
    expect(getByRole("button", { name: "Add files" })).toBeDefined();
  });

  it("says Adding N… on a folder while uploads go into it", async () => {
    const { findByRole } = mount(<WallPage />);
    const media = await findByRole("link", { name: /^Media:/ });
    act(() =>
      addPending(
        ["f_img", "f_img", "f_vid"].map((folderId, i) => ({
          key: `up_${i}`,
          folderId,
          name: `${i}.png`,
          kind: "image" as const,
          img: null,
        })),
      ),
    );
    expect(media.textContent).toContain("Adding 3…");
    act(() => resetUploads());
    expect(media.textContent).not.toContain("Adding");
  });

  it("shows a calm read-only state when the brand is not set up yet (403 read_only)", async () => {
    answerWorkspace = () =>
      json({ error: { code: "read_only", message: "Read only." } }, 403);
    const { container } = mount(<WallPage />);
    await waitFor(() =>
      expect(container.querySelector(".empty h2")?.textContent).toBe(
        "Not set up yet",
      ),
    );
    expect(container.querySelector(".empty button")).toBeNull();
    expect(container.textContent).not.toContain("read_only");
  });

  it("shows the error text and Try again for any other refusal", async () => {
    answerWorkspace = () =>
      json({ error: { code: "bad_request", message: "Nope." } }, 400);
    const { container } = mount(<WallPage />);
    await waitFor(() =>
      expect(container.querySelector(".empty[role=alert]")).not.toBeNull(),
    );
    expect(container.querySelector(".empty button")?.textContent).toContain(
      "Try again",
    );
    expect(container.textContent).not.toContain("bad_request");
  });
});

// ---- Customer reviews and Competitors ----

describe("Customer reviews and Competitors", () => {
  // memory-service answers wallSlot null for the reviews folder (bts#3263).
  const withReviews = [
    ...top,
    folder("f_rev", "Customer reviews", null, { refs: 3 }),
  ];
  const byId = new Map(withReviews.map((f) => [f.id, f]));

  it("have a card each, and reviews is not listed again as the brand's own", () => {
    const cards = logic.wallCards(
      { ...wall, reviews: "f_rev" },
      withReviews,
      byId,
    );
    expect(cards.map((c) => c.href)).toEqual([
      "/f/brand-kit",
      "/f/images",
      "/f/ads",
      "/f/inspiration",
      "/f/competitors",
      "/f/reviews",
      "/f/playbook",
      "/f/f_launch",
    ]);
    expect(cards.slice(4, 6).map(logic.cardLabel)).toEqual([
      "Competitors: 2 files",
      "Customer reviews: 3 files",
    ]);
  });

  it("shows no reviews card on an older wall", () => {
    const cards = logic.wallCards(wall, top, byId);
    expect(cards.map((c) => c.slug)).not.toContain("reviews");
  });
});

// ---- the pure rules ----

describe("wall-logic", () => {
  it("knows the read-only refusal from any other", () => {
    expect(logic.isNotSetUp({ status: 403, code: "read_only" })).toBe(true);
    expect(logic.isNotSetUp({ status: 403, code: "forbidden" })).toBe(false);
    expect(logic.isNotSetUp(new Error("x"))).toBe(false);
  });

  it("labels a folder that is not on the wall by what is in it", () => {
    expect(logic.insideOf({ files: 1, folders: 0 })).toBe("1 file");
    expect(logic.insideOf({ files: 0, folders: 2 })).toBe("2 folders");
    expect(logic.insideOf({ files: 0, folders: 0 })).toBe("Empty");
    // Moodboards and Competitors are mostly folders: it says what there is more of.
    expect(logic.insideOf({ files: 1, folders: 2 })).toBe("2 folders");
  });
});
