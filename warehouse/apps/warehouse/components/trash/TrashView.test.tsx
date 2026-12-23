import { afterEach, beforeEach, describe, expect, it, mock } from "bun:test";
import type { ReactNode } from "react";
import type { ItemType, TrashItem } from "@/lib/contract";

mock.module("@clerk/nextjs", () => ({
  useAuth: () => ({
    orgId: "org_harbor",
    userId: "user_mira",
    isLoaded: true,
    isSignedIn: true,
  }),
}));
mock.module("next/navigation", () => ({
  useRouter: () => ({
    push: () => undefined,
    replace: () => undefined,
    prefetch: () => undefined,
  }),
  usePathname: () => "/trash",
}));

const { act, cleanup, fireEvent, render, waitFor } =
  await import("@testing-library/react");
const { QueryClientProvider } = await import("@tanstack/react-query");
const { makeQueryClient } = await import("@/lib/hooks");
const { getUi, resetUi } = await import("@/lib/store");
const { TrashView } = await import("./TrashView");

const recently = new Date(Date.now() - 2 * 3600_000).toISOString();

const item = (p: Partial<TrashItem> & Pick<TrashItem, "id">): TrashItem => ({
  type: "ref",
  title: "Northwind Apparel logo",
  deletedAt: recently,
  deletedBy: "user_mira",
  folderId: "f_kit",
  folderName: "Brand kit",
  folderLive: true,
  ...p,
});

const json = (body: unknown, status = 200): Response =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });

let trash: Record<ItemType, TrashItem[]>;
/** The restore's answer; null takes the item out of the Trash and answers 204. */
let restoreAnswer: () => Response | null;
/** The list's answer for a tab; null answers from `trash`. */
let listAnswer: (type: string | null) => Response | null;
let restored: unknown[];
/** /now never answers, as when the service is slow. */
let nowHangs = false;

const realFetch = globalThis.fetch;
beforeEach(() => {
  nowHangs = false;
  trash = { ref: [], doc: [], folder: [] };
  restoreAnswer = () => null;
  listAnswer = () => null;
  restored = [];
  const stub = (input: RequestInfo | URL, init?: RequestInit) => {
    const raw =
      typeof input === "string"
        ? input
        : input instanceof URL
          ? input.href
          : input.url;
    const url = new URL(raw, "https://memory.local.app.dev.sloosh.ai");
    if (url.pathname === "/api/wh/trash") {
      const type = url.searchParams.get("type");
      const r = listAnswer(type);
      if (r) return Promise.resolve(r.clone());
      const items =
        type === "ref" || type === "doc" || type === "folder"
          ? trash[type]
          : [];
      return Promise.resolve(json({ items, nextCursor: null }));
    }
    // The side column's meter.
    if (url.pathname === "/api/wh/now" && nowHangs)
      return new Promise<Response>(() => {});
    if (url.pathname === "/api/wh/now")
      return Promise.resolve(
        json({
          items: [],
          budget: {
            used: 0,
            total: 32000,
            fixed: 0,
            full: 0,
            cards: 0,
            free: 32000,
          },
          kitCut: false,
          flags: { protectedInSearchOnly: false, notSentCut: false },
        }),
      );
    if (url.pathname === "/api/wh/trash/restore" && init?.method === "POST") {
      const body: unknown = JSON.parse(String(init.body));
      restored.push(body);
      const r = restoreAnswer();
      if (r) return Promise.resolve(r.clone());
      if (body && typeof body === "object" && "type" in body && "id" in body) {
        const t = body.type;
        if (t === "ref" || t === "doc" || t === "folder")
          trash[t] = trash[t].filter((x) => x.id !== body.id);
      }
      return Promise.resolve(new Response(null, { status: 204 }));
    }
    return new Promise<Response>(() => {});
  };
  globalThis.fetch = Object.assign(stub, realFetch) as typeof fetch;
});

afterEach(() => {
  cleanup();
  act(() => resetUi());
  globalThis.fetch = realFetch;
});

function mount() {
  const client = makeQueryClient();
  const wrap = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  return render(<TrashView />, { wrapper: wrap });
}

const texts = (root: HTMLElement, sel: string): string[] =>
  [...root.querySelectorAll(sel)].map((x) => x.textContent ?? "");

const button = (root: HTMLElement, text: string): HTMLButtonElement => {
  const b = [...root.querySelectorAll("button")].find(
    (x) => x.textContent === text,
  );
  if (!b) throw new Error(`no button "${text}"`);
  return b;
};

describe("TrashView", () => {
  it("shows skeleton rows while it loads", () => {
    globalThis.fetch = Object.assign(
      () => new Promise<Response>(() => {}),
      realFetch,
    ) as typeof fetch;
    const { container } = mount();
    expect(container.querySelector("main.page h1")?.textContent).toBe("Trash");
    const list = container.querySelector("[aria-busy=true]");
    expect(list?.getAttribute("aria-label")).toBe("Loading the Trash");
    expect(list?.querySelectorAll("li")).toHaveLength(4);
    // The tabs hold their place, so the rows do not jump when the counts arrive.
    expect(container.querySelector("[role=tablist]")).not.toBeNull();
  });

  it("says when the Trash is empty, and keeps the tabs in place", async () => {
    const { container } = mount();
    await waitFor(() =>
      expect(container.querySelector("main h2")?.textContent).toBe(
        "The Trash is empty.",
      ),
    );
    expect(container.querySelector("[role=tablist]")).not.toBeNull();
  });

  it("opens the first tab with something in it, with counts", async () => {
    trash.doc = [
      item({ id: "d_1", type: "doc", title: "Tone of voice", deletedBy: null }),
    ];
    trash.folder = [
      item({
        id: "f_old",
        type: "folder",
        title: "Harbor Home launch",
        folderId: null,
        folderName: null,
        folderLive: false,
      }),
      item({
        id: "f_old2",
        type: "folder",
        title: "Juniper Kids",
        deletedBy: "user_dev",
      }),
    ];
    const { container } = mount();
    await waitFor(() =>
      expect(container.querySelector("main li b")?.textContent).toBe(
        "Tone of voice",
      ),
    );
    const tabs = [...container.querySelectorAll("[role=tab]")];
    expect(tabs.map((t) => t.textContent)).toEqual([
      "Files0",
      "Documents1",
      "Folders2",
    ]);
    expect(tabs[1]?.getAttribute("aria-selected")).toBe("true");
    expect(container.querySelector("main li small")?.textContent).toBe(
      "Document · deleted 2 hours ago · goes back to Brand kit",
    );
    const first = tabs[0];
    if (!first) throw new Error("no tab");
    fireEvent.click(first);
    expect(container.querySelector("main p")?.textContent).toBe(
      "No files in the Trash.",
    );
    const last = tabs[2];
    if (!last) throw new Error("no tab");
    fireEvent.click(last);
    expect(texts(container, "main li small")).toEqual([
      "Folder · deleted 2 hours ago by you · goes back to the Warehouse",
      "Folder · deleted 2 hours ago · goes back to Brand kit",
    ]);
    expect(container.textContent).not.toContain("user_");
  });

  it("restores an item and says where it went", async () => {
    trash.ref = [
      item({ id: "r_1" }),
      item({ id: "r_2", title: "Dev Rao headshot" }),
    ];
    const { container } = mount();
    await waitFor(() =>
      expect(container.querySelectorAll("main li")).toHaveLength(2),
    );
    const restore =
      container.querySelector<HTMLButtonElement>("main li button");
    if (!restore) throw new Error("no Restore");
    expect(restore.getAttribute("aria-label")).toBe(
      "Restore Northwind Apparel logo",
    );
    fireEvent.click(restore);
    expect(restore.getAttribute("aria-busy")).toBe("true");
    await waitFor(() =>
      expect(getUi().toast?.text).toBe("Restored to Brand kit"),
    );
    expect(restored).toEqual([{ type: "ref", id: "r_1" }]);
    await waitFor(() =>
      expect(container.querySelectorAll("main li")).toHaveLength(1),
    );
  });

  it("says where an item went without waiting for what the AI reads", async () => {
    nowHangs = true;
    trash.ref = [item({ id: "r_1" })];
    const { container } = mount();
    const restore = await waitFor(() => {
      const b = container.querySelector<HTMLButtonElement>("main li button");
      if (!b) throw new Error("no Restore");
      return b;
    });
    fireEvent.click(restore);
    await waitFor(() =>
      expect(getUi().toast?.text).toBe("Restored to Brand kit"),
    );
  });

  it("asks for the folder first when it is in the Trash", async () => {
    trash.ref = [item({ id: "r_1", folderLive: false })];
    trash.folder = [item({ id: "f_kit", type: "folder", title: "Brand kit" })];
    restoreAnswer = () =>
      json(
        { error: { code: "folder_in_trash", message: "parent in trash" } },
        409,
      );
    const { container } = mount();
    await waitFor(() =>
      expect(container.querySelector("main li small")?.textContent).toContain(
        "goes back to Brand kit, which is in the Trash",
      ),
    );
    fireEvent.click(button(container, "Restore"));
    await waitFor(() =>
      expect(getUi().toast?.text).toBe(
        "Its folder is in the Trash. Restore the folder first.",
      ),
    );
    const toast = getUi().toast;
    expect(toast?.tone).toBe("error");
    expect(toast?.text).not.toContain("folder_in_trash");
    expect(toast?.action?.label).toBe("Show folders");
    act(() => toast?.action?.run());
    expect(
      container.querySelector("[role=tab][aria-selected=true]")?.textContent,
    ).toBe("Folders1");
    expect(container.querySelector("main li b")?.textContent).toBe("Brand kit");
  });

  it("says when the Trash cannot open, and tries again", async () => {
    listAnswer = () =>
      json({ error: { code: "forbidden", message: "no" } }, 403);
    const { container } = mount();
    await waitFor(() =>
      expect(
        container.querySelector("main [role=alert]")?.textContent,
      ).toContain("We couldn’t open the Trash."),
    );
    expect(container.textContent).not.toContain("forbidden");
    listAnswer = () => null;
    trash.ref = [item({ id: "r_1" })];
    fireEvent.click(button(container, "Try again"));
    await waitFor(() =>
      expect(container.querySelector("main li b")?.textContent).toBe(
        "Northwind Apparel logo",
      ),
    );
  });

  it("shows the tab that failed, so its Try again is not hidden", async () => {
    listAnswer = (type) =>
      type === "doc"
        ? json({ error: { code: "forbidden", message: "no" } }, 403)
        : null;
    const { container } = mount();
    await waitFor(() =>
      expect(
        container.querySelector("[role=tab][aria-selected=true]")?.textContent,
      ).toBe("Documents"),
    );
    expect(container.querySelector("main [role=alert]")?.textContent).toContain(
      "We couldn’t open the Trash.",
    );
    listAnswer = () => null;
    trash.doc = [item({ id: "d_1", type: "doc", title: "Tone of voice" })];
    fireEvent.click(button(container, "Try again"));
    // While it loads again, the Documents tab stays open (not an empty Files tab).
    expect(
      container.querySelector("[role=tab][aria-selected=true]")?.textContent,
    ).toBe("Documents");
    expect(container.textContent).not.toContain("No files in the Trash.");
    await waitFor(() =>
      expect(container.querySelector("main li b")?.textContent).toBe(
        "Tone of voice",
      ),
    );
  });
});
