import { afterEach, beforeEach, describe, expect, it, mock } from "bun:test";
import type { ReactNode } from "react";
import { CONNECT_APPS } from "@/components/ui/connect-steps";
import type { Folder, RefItem } from "@/lib/contract";

mock.module("@clerk/nextjs", () => ({
  useAuth: () => ({ orgId: "org_harbor", isLoaded: true, isSignedIn: true }),
}));
mock.module("next/navigation", () => ({
  useRouter: () => ({
    push: () => undefined,
    replace: () => undefined,
    prefetch: () => undefined,
  }),
  usePathname: () => "/f/inspiration",
}));

const { act, cleanup, fireEvent, render, waitFor } =
  await import("@testing-library/react");
const { QueryClientProvider } = await import("@tanstack/react-query");
const { makeQueryClient } = await import("@/lib/hooks");
const { getUi, openModal, resetUi, setUi } = await import("@/lib/store");
const { itemOfFolder, itemOfRef, LINK_TAG } =
  await import("@/components/folder/files");
const { DialogHost } = await import("./DialogHost");
const { openConnect, openFor, resetSubject } = await import("./subject");
const { TEXT } = await import("./logic");

const wall = {
  brandKit: "f_kit",
  media: "f_media",
  mediaImages: "f_img",
  mediaVideos: "f_vid",
  ads: "f_ads",
  competitors: "f_comp",
  moodboards: "f_boards",
  rules: "f_rules",
};

const folder = (id: string, name: string): Folder => ({
  id,
  name,
  parentId: null,
  usage: null,
  effectiveUsage: "chats",
  counts: { refs: 0, docs: 0, folders: 0 },
  wallSlot: null,
});

const json = (body: unknown, status = 200): Response =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });

let posted: { path: string; body: unknown }[];
const realFetch = globalThis.fetch;

beforeEach(() => {
  posted = [];
  const host = document.createElement("div");
  host.id = "modal";
  document.body.append(host);
  const stub = (input: RequestInfo | URL, init?: RequestInit) => {
    const raw =
      typeof input === "string"
        ? input
        : input instanceof URL
          ? input.href
          : input.url;
    const path = new URL(raw, "https://memory.local.app.dev.sloosh.ai")
      .pathname;
    if (init?.method === "POST") {
      const body: unknown = JSON.parse(String(init.body));
      posted.push({ path, body });
      const doc = {
        id: "d_new",
        kind: "note",
        title: "harborhome.com",
        description: null,
        descriptionVersion: null,
        descriptionStale: false,
        body: "https://harborhome.com/lookbook",
        version: 1,
        folderId: "f_boards",
        tags: [LINK_TAG],
        readFirst: false,
        noAi: false,
        updatedAt: "2026-12-16T10:00:00.000Z",
      };
      if (path === "/api/wh/folders")
        return Promise.resolve(json(folder("f_summer", "Summer looks")));
      // A picture link whose file the brand already has.
      if (path === "/api/wh/links" && String(init.body).includes(".png"))
        return Promise.resolve(
          json({
            result: "already_saved",
            refId: "r_sofa",
            mediaType: "image",
            inTrash: false,
          }),
        );
      return Promise.resolve(
        json(path === "/api/wh/links" ? { result: "link", doc } : doc),
      );
    }
    if (path === "/api/me")
      return Promise.resolve(
        json({
          userId: "u_mira",
          email: "mira@example.com",
          isStaff: false,
          activeOrgId: "org_harbor",
          orgs: [
            {
              id: "org_harbor",
              name: "Harbor Home",
              role: "owner",
              setupDone: true,
            },
          ],
        }),
      );
    if (path === "/api/wh/workspace")
      return Promise.resolve(
        json({
          workspaceId: "org_harbor",
          role: "owner",
          setupDone: true,
          wall,
        }),
      );
    if (path === "/api/wh/folders")
      return Promise.resolve(
        json({
          items: [
            folder("f_kit", "Brand kit"),
            folder("f_boards", "Moodboards"),
          ],
          nextCursor: null,
        }),
      );
    return new Promise<Response>(() => {});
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
  document.getElementById("modal")?.remove();
});

function mount() {
  const client = makeQueryClient();
  const wrap = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  return render(<DialogHost />, { wrapper: wrap });
}

const modal = (): HTMLElement => {
  const m = document.getElementById("modal");
  if (!m) throw new Error("no #modal");
  return m;
};

const button = (text: string): HTMLButtonElement => {
  const b = [...modal().querySelectorAll("button")].find(
    (x) => x.textContent === text,
  );
  if (!b) throw new Error(`no button "${text}"`);
  return b;
};

/** The pictures and links in the new moodboard. */
const BOARD_ITEMS = 'ul[aria-label="In this moodboard"] > li';

const input = (id: string): HTMLInputElement => {
  const el = modal().querySelector(`#in-${id}`);
  if (!(el instanceof HTMLInputElement)) throw new Error(`no #in-${id}`);
  return el;
};

const ref = (title: string): RefItem => ({
  id: "r_lookbook",
  folderId: "f_kit",
  title,
  mediaType: "pdf",
  mime: "application/pdf",
  size: 2000,
  approval: "approved",
  role: "reference",
  tags: [],
  aiUse: "unknown",
  noAi: false,
  previewUrl: null,
  createdAt: "2026-12-01T10:00:00.000Z",
  createdBy: "Mira Shah",
  revision: 2,
});

describe("DialogHost", () => {
  it("shows nothing without a dialog, or for a modal that is not its own", () => {
    mount();
    expect(modal().children.length).toBe(0);
    act(() => openModal("search"));
    expect(modal().children.length).toBe(0);
  });

  it("opens the link dialog for its folder, checks the link, then sends it to the server", async () => {
    mount();
    act(() =>
      openFor("link", {
        here: { id: "f_boards", slug: "inspiration", name: "Moodboards" },
      }),
    );
    expect(modal().querySelector("#mt")?.textContent).toBe(
      "Add a link to Moodboards",
    );
    fireEvent.change(input("link"), { target: { value: "summer mood" } });
    fireEvent.click(button("Add the link"));
    expect(modal().querySelector("#note-link")?.textContent).toBe(TEXT.linkBad);
    expect(posted).toEqual([]);

    fireEvent.change(input("link"), {
      target: { value: "harborhome.com/lookbook" },
    });
    fireEvent.click(button("Add the link"));
    await waitFor(() => expect(posted.length).toBe(1));
    expect(posted[0]).toEqual({
      path: "/api/wh/links",
      body: { url: "https://harborhome.com/lookbook", folderId: "f_boards" },
    });
    await waitFor(() =>
      expect(getUi().closing || getUi().modal === null).toBe(true),
    );
    expect(getUi().toast?.text).toBe(
      "Link added to Moodboards. We’ll keep the link.",
    );
  });

  it("starts a new moodboard with the pictures dropped on Moodboards", async () => {
    mount();
    const pic = new File(["x"], "harbor-sofa.png", { type: "image/png" });
    const note = new File(["x"], "notes.txt", { type: "text/plain" });
    act(() =>
      openFor("board", {
        here: { id: "f_boards", slug: "inspiration", name: "Moodboards" },
        files: [pic, note],
      }),
    );
    await waitFor(() =>
      expect(modal().querySelectorAll(BOARD_ITEMS).length).toBe(1),
    );
    expect(modal().querySelector(BOARD_ITEMS)?.getAttribute("title")).toBe(
      "harbor-sofa.png",
    );
  });

  it("says when a pasted link stays out of a new moodboard", async () => {
    mount();
    act(() =>
      openFor("board", {
        here: { id: "f_boards", slug: "inspiration", name: "Moodboards" },
      }),
    );
    await waitFor(() => input("blink"));
    fireEvent.change(input("bname"), { target: { value: "Summer looks" } });
    for (const url of ["harborhome.com/sofa.png", "harborhome.com/summer"]) {
      fireEvent.change(input("blink"), { target: { value: url } });
      fireEvent.click(button("Add"));
    }
    fireEvent.click(button("Make the moodboard"));
    await waitFor(() =>
      expect(getUi().toast?.text).toBe(
        "Summer looks added to Moodboards. 1 link was already saved, so we left it out.",
      ),
    );
    expect(posted.map((p) => p.path)).toEqual([
      "/api/wh/folders",
      "/api/wh/links",
      "/api/wh/links",
      "/api/wh/docs",
    ]);
    // The README counts only what joined the board.
    expect(posted[3]?.body).toMatchObject({
      body: expect.stringContaining("A moodboard of 1 pictures and links."),
    });
  });

  it("leaves an empty picture off a new moodboard and says so", async () => {
    mount();
    const pic = new File(["x"], "harbor-sofa.png", { type: "image/png" });
    const empty = new File([], "blank.png", { type: "image/png" });
    act(() =>
      openFor("board", {
        here: { id: "f_boards", slug: "inspiration", name: "Moodboards" },
        files: [pic, empty],
      }),
    );
    await waitFor(() =>
      expect(modal().querySelectorAll(BOARD_ITEMS).length).toBe(1),
    );
    expect(getUi().toast?.text).toBe("blank.png is empty.");
    expect(getUi().toast?.tone).toBe("error");
  });

  it("refuses a name another file in the folder has", () => {
    mount();
    const item = itemOfRef(ref("Lookbook.pdf"), "brand-kit");
    const other = itemOfRef({ ...ref("Logo.png"), id: "r_logo" }, "brand-kit");
    act(() => openFor("rename", { item, siblings: [item, other] }));
    expect(input("rename").value).toBe("Lookbook.pdf");
    fireEvent.change(input("rename"), { target: { value: "logo.png" } });
    fireEvent.click(button("Save the name"));
    expect(modal().querySelector("#note-rename")?.textContent).toBe(
      "Another file here has that name.",
    );
    expect(posted).toEqual([]);
  });

  it("keeps a wall folder's name", async () => {
    mount();
    const item = itemOfFolder(folder("f_kit", "Brand kit"), "brand-kit");
    act(() => openFor("rename", { item, siblings: [] }));
    // The wall comes from GET /workspace.
    await act(async () => {
      await new Promise((r) => setTimeout(r, 20));
    });
    fireEvent.change(input("rename"), { target: { value: "Northwind kit" } });
    fireEvent.click(button("Save the name"));
    expect(modal().querySelector("#note-rename")?.textContent).toBe(
      TEXT.wallFolder,
    );
  });

  const tabs = () => [...modal().querySelectorAll<HTMLElement>("[role=tab]")];
  const selected = () =>
    tabs().find((t) => t.getAttribute("aria-selected") === "true")?.textContent;

  it("walks How it works to an ask that starts in Claude", () => {
    mount();
    act(() => openFor("readme"));
    const press = (name: string) =>
      fireEvent.click(
        [...modal().querySelectorAll("button")].find(
          (b) => b.textContent === name,
        ) as HTMLElement,
      );
    expect(selected()).toBe("1");
    press("Next");
    expect(selected()).toBe("2");
    press("Next");
    expect(selected()).toBe("3");
    press("✍️ Write captions");
    expect(modal().querySelector(".mock__me")?.textContent).toBe(
      "Write three captions in our brand voice from Sloosh.",
    );
    // Nothing is connected yet, so it shows how.
    press("Try it in Claude");
    expect(getUi().modal).toBe("connect");
    expect(getUi().modalArg).toBe("claude");
  });

  it("What's new hands out the /synthesized skill", () => {
    mount();
    act(() => openFor("news"));
    const file = modal().querySelector<HTMLAnchorElement>("a[download]");
    expect(file?.getAttribute("href")).toBe("/skills/synthesized/SKILL.md");
  });

  it("opens the connect dialog with a tab per agent, on Claude", () => {
    mount();
    act(() => openFor("connect", { here: null }));
    expect(modal().querySelector("#mt")?.textContent).toBe(
      "Connect your agent",
    );
    expect(tabs().map((t) => t.textContent)).toEqual(
      Object.values(CONNECT_APPS),
    );
    expect(selected()).toBe("Claude");
  });

  it("opens the connect dialog on the app it is asked for", () => {
    mount();
    act(() => openConnect("codex"));
    expect(getUi().modal).toBe("connect");
    expect(selected()).toBe("Codex");
    expect(modal().textContent).toContain("Run these in your terminal");
    fireEvent.click(tabs()[2] as HTMLElement);
    expect(selected()).toBe("Muse");
  });

  it("starts on the new app when it opens again while it eases out", () => {
    mount();
    act(() => openConnect("cursor"));
    expect(selected()).toBe("Cursor");
    act(() => setUi({ closing: true }));
    act(() => openConnect("claude-code"));
    expect(selected()).toBe("Claude Code");
  });

  it("opens on Claude when the app it is asked for is not one of its own", () => {
    mount();
    act(() => openModal("connect", "notepad"));
    expect(selected()).toBe("Claude");
  });
});
