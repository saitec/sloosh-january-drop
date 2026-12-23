import { afterEach, beforeEach, describe, expect, it, mock } from "bun:test";
import type { ReactNode } from "react";

const push = mock((_href: string) => undefined);
mock.module("@clerk/nextjs", () => ({
  useAuth: () => ({ orgId: "org_harbor", isLoaded: true, isSignedIn: true }),
}));
mock.module("next/navigation", () => ({
  useRouter: () => ({ push, replace: push, prefetch: () => undefined }),
  usePathname: () => "/",
}));

const { act, cleanup, fireEvent, render, waitFor } =
  await import("@testing-library/react");
const { QueryClientProvider } = await import("@tanstack/react-query");
const { makeQueryClient } = await import("@/lib/hooks");
const { getUi, openPalette, resetUi } = await import("@/lib/store");
const { Palette } = await import("./Palette");

const wall = {
  brandKit: "f_kit",
  media: "f_media",
  mediaImages: "f_img",
  mediaVideos: "f_vid",
  ads: "f_ads",
  competitors: "f_comp",
  moodboards: "f_mood",
  rules: "f_rules",
};

const folderRow = (id: string, name: string, parentId: string | null) => ({
  id,
  name,
  parentId,
  usage: null,
  effectiveUsage: "chats",
  counts: { refs: 2, docs: 0, folders: 0 },
  wallSlot: null,
});

const HITS = [
  {
    kind: "ref",
    id: "r_1",
    folderId: "f_kit",
    title: "Northwind Apparel guidelines",
    snippet: "Use the [navy] logo on light grounds",
    page: 3,
    previewUrl: null,
  },
  {
    kind: "doc",
    id: "d_1",
    folderId: "f_rules",
    title: "Tone of voice",
    snippet: "Write like Dev Rao talks: [navy] blazers, no jargon.",
    page: null,
    previewUrl: null,
  },
];

const json = (body: unknown, status = 200): Response =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });

interface Call {
  url: URL;
  signal: AbortSignal | null;
}
let calls: Call[] = [];
/** The search's answer for a term; a missing term stays pending. */
let answer: (q: string) => Response | null = () =>
  json({ items: HITS, nextCursor: null });

const realFetch = globalThis.fetch;
beforeEach(() => {
  calls = [];
  push.mockClear();
  answer = () => json({ items: HITS, nextCursor: null });
  const stub = (input: RequestInfo | URL, init?: RequestInit) => {
    const raw =
      typeof input === "string"
        ? input
        : input instanceof URL
          ? input.href
          : input.url;
    const url = new URL(raw, "https://memory.local.app.dev.sloosh.ai");
    calls.push({ url, signal: init?.signal ?? null });
    const path = url.pathname.replace("/api/wh/", "");
    if (path === "workspace")
      return Promise.resolve(
        json({
          workspaceId: "org_harbor",
          role: "member",
          setupDone: true,
          wall,
        }),
      );
    if (path === "folders") {
      const parent = url.searchParams.get("parentId");
      const items =
        parent === null
          ? [folderRow("f_launch", "Harbor Home launch", null)]
          : parent === "f_media"
            ? [folderRow("f_img", "Images", "f_media")]
            : [];
      return Promise.resolve(json({ items, nextCursor: null }));
    }
    if (path === "search") {
      const res = answer(url.searchParams.get("q") ?? "");
      return res
        ? Promise.resolve(res.clone())
        : new Promise<Response>(() => {});
    }
    return new Promise<Response>(() => {});
  };
  globalThis.fetch = Object.assign(stub, realFetch) as typeof fetch;
});

afterEach(() => {
  cleanup();
  act(() => resetUi());
  document.getElementById("modal")?.remove();
  globalThis.fetch = realFetch;
});

function mount() {
  const host = document.createElement("div");
  host.id = "modal";
  document.body.append(host);
  const client = makeQueryClient();
  const wrap = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  const r = render(<Palette />, { wrapper: wrap });
  return { ...r, host };
}

const input = (host: HTMLElement): HTMLInputElement => {
  const el = host.querySelector<HTMLInputElement>("#pal-in");
  if (!el) throw new Error("no #pal-in");
  return el;
};

const searchCalls = () =>
  calls.filter((c) => c.url.pathname === "/api/wh/search");

describe("Palette", () => {
  it("is closed until the palette opens", () => {
    const { host } = mount();
    expect(host.querySelector(".pal")).toBeNull();
    act(() => openPalette());
    expect(
      host.querySelector(".pal-overlay > .pal[role=dialog]"),
    ).not.toBeNull();
    expect(document.activeElement).toBe(input(host));
  });

  it("offers the top folders before anything is typed", async () => {
    const { host } = mount();
    act(() => openPalette());
    expect(host.querySelector(".pal__h")?.textContent).toBe("Jump to a folder");
    await waitFor(() =>
      expect(host.querySelectorAll(".pal__row")).toHaveLength(9),
    );
    expect(host.querySelector("#pal-o0")?.getAttribute("href")).toBe(
      "/f/brand-kit",
    );
    expect(
      [...host.querySelectorAll(".pal__h")].map((h) => h.textContent),
    ).toEqual(["Jump to a folder", "Go to"]);
    expect(host.querySelector("#pal-o7")?.getAttribute("href")).toBe(
      "/settings",
    );
    expect(host.querySelector("#pal-count")?.textContent).toBe(
      "9 places. Type to search every folder and file.",
    );
    expect(input(host).getAttribute("placeholder")).toBe(
      "Search files and folders…",
    );
  });

  it("waits for a pause, then shows hits with marks and pages", async () => {
    const { host } = mount();
    act(() => openPalette());
    fireEvent.change(input(host), { target: { value: "navy" } });
    expect(searchCalls()).toHaveLength(0);
    expect(host.querySelector(".pal__top .sl-eyes")).not.toBeNull();
    await waitFor(() =>
      expect(host.querySelector(".pal__grp .pal__h")?.textContent).toBe(
        "Brand kit",
      ),
    );
    expect(searchCalls()).toHaveLength(1);
    expect(searchCalls()[0]?.url.searchParams.get("q")).toBe("navy");
    const rows = [...host.querySelectorAll(".pal__row")];
    expect(rows).toHaveLength(2);
    expect(rows[0]?.getAttribute("href")).toBe("/f/brand-kit/r_1?type=ref");
    const meta = rows[0]?.querySelector(".pal__m");
    expect(meta?.textContent).toBe(
      "PDF · Use the navy logo on light grounds · Page 3",
    );
    expect(meta?.querySelector("mark")?.textContent).toBe("navy");
    expect(rows[1]?.getAttribute("href")).toBe("/f/playbook/d_1?type=doc");
    expect(host.querySelector("#pal-count")?.textContent).toBe(
      "2 results in 2 folders",
    );
    expect(rows[0]?.querySelector(".pal__n")?.textContent).toBe(
      "Northwind Apparel guidelines",
    );
  });

  it("moves with the arrows and opens with Enter", async () => {
    const { host } = mount();
    act(() => openPalette());
    const field = input(host);
    fireEvent.change(field, { target: { value: "navy" } });
    await waitFor(() =>
      expect(host.querySelectorAll(".pal__row")).toHaveLength(2),
    );
    expect(field.getAttribute("aria-activedescendant")).toBe("pal-o0");
    fireEvent.keyDown(field, { key: "ArrowDown" });
    expect(field.getAttribute("aria-activedescendant")).toBe("pal-o1");
    expect(host.querySelector("#pal-o1")?.getAttribute("aria-selected")).toBe(
      "true",
    );
    fireEvent.keyDown(field, { key: "ArrowDown" });
    expect(field.getAttribute("aria-activedescendant")).toBe("pal-o0");
    fireEvent.keyDown(field, { key: "ArrowUp" });
    fireEvent.keyDown(field, { key: "Enter" });
    expect(push).toHaveBeenCalledWith("/f/playbook/d_1?type=doc");
    expect(getUi().modal).toBeNull();
  });

  it("opens a page by name", async () => {
    const { host } = mount();
    act(() => openPalette());
    const field = input(host);
    fireEvent.change(field, { target: { value: "restore" } });
    await waitFor(() =>
      expect(host.querySelector("#pal-o0 .pal__n")?.textContent).toBe("Trash"),
    );
    fireEvent.keyDown(field, { key: "Enter" });
    expect(push).toHaveBeenCalledWith("/trash");
    expect(getUi().modal).toBeNull();
  });

  it("cancels the search for a term the user typed past", async () => {
    answer = (q) =>
      q === "nav" ? null : json({ items: HITS, nextCursor: null });
    const { host } = mount();
    act(() => openPalette());
    fireEvent.change(input(host), { target: { value: "nav" } });
    await waitFor(() => expect(searchCalls()).toHaveLength(1));
    const first = searchCalls()[0]?.signal;
    expect(first?.aborted).toBe(false);
    fireEvent.change(input(host), { target: { value: "navy" } });
    await waitFor(() => expect(searchCalls()).toHaveLength(2));
    expect(first?.aborted).toBe(true);
    await waitFor(() =>
      expect(host.querySelectorAll(".pal__row")).toHaveLength(2),
    );
  });

  it("keeps the last hits on screen while the next search runs", async () => {
    answer = (q) =>
      q === "navy" ? json({ items: HITS, nextCursor: null }) : null;
    const { host } = mount();
    act(() => openPalette());
    fireEvent.change(input(host), { target: { value: "navy" } });
    await waitFor(() =>
      expect(host.querySelectorAll(".pal__row")).toHaveLength(2),
    );
    fireEvent.change(input(host), { target: { value: "navy blazer" } });
    await waitFor(() => expect(searchCalls()).toHaveLength(2));
    expect(host.querySelectorAll(".pal__row")).toHaveLength(2);
    expect(host.querySelector(".pal__top .sl-eyes")).not.toBeNull();
  });

  it("forgets old hits once the field is cleared", async () => {
    answer = (q) =>
      q === "navy" ? json({ items: HITS, nextCursor: null }) : null;
    const { host } = mount();
    act(() => openPalette());
    fireEvent.change(input(host), { target: { value: "navy" } });
    await waitFor(() =>
      expect(host.querySelectorAll(".pal__row")).toHaveLength(2),
    );
    fireEvent.change(input(host), { target: { value: "" } });
    await waitFor(() =>
      expect(host.querySelector(".pal__h")?.textContent).toBe(
        "Jump to a folder",
      ),
    );
    fireEvent.change(input(host), { target: { value: "zebra" } });
    expect(host.querySelector("#pal-body [role=status]")?.textContent).toBe(
      "Searching…",
    );
    expect(host.querySelectorAll(".pal__row")).toHaveLength(0);
  });

  it("shows a snippet's markup as text", async () => {
    answer = () =>
      json({
        items: [
          {
            ...HITS[0],
            snippet: '<img src=x onerror="alert(1)"> [navy]',
          },
        ],
        nextCursor: null,
      });
    const { host } = mount();
    act(() => openPalette());
    fireEvent.change(input(host), { target: { value: "navy" } });
    await waitFor(() =>
      expect(host.querySelectorAll(".pal__row")).toHaveLength(1),
    );
    expect(host.querySelector(".pal img[onerror]")).toBeNull();
    expect(host.querySelector(".pal__m")?.textContent).toContain("<img src=x");
  });

  it("says when nothing matches, and clears", async () => {
    answer = () => json({ items: [], nextCursor: null });
    const { host } = mount();
    act(() => openPalette());
    fireEvent.change(input(host), { target: { value: "zzz" } });
    await waitFor(() =>
      expect(
        host.querySelector("#pal-body [role=status] h2")?.textContent,
      ).toBe("Nothing matches “zzz”"),
    );
    const clear = [...host.querySelectorAll("button")].find(
      (b) => b.textContent === "Clear the search",
    );
    if (!clear) throw new Error("no Clear button");
    fireEvent.click(clear);
    expect(input(host).value).toBe("");
    expect(document.activeElement).toBe(input(host));
  });

  it("says when search fails, without a code", async () => {
    answer = () =>
      json({ error: { code: "internal_error", message: "boom" } }, 500);
    const { host } = mount();
    act(() => openPalette());
    fireEvent.change(input(host), { target: { value: "navy" } });
    await waitFor(
      () =>
        expect(
          host.querySelector("#pal-body [role=status] h2")?.textContent,
        ).toBe("Search isn’t working right now"),
      { timeout: 4000 },
    );
    expect(host.textContent).not.toContain("internal_error");
    answer = () => json({ items: HITS, nextCursor: null });
    const again = [...host.querySelectorAll("button")].find(
      (b) => b.textContent === "Try again",
    );
    if (!again) throw new Error("no Try again button");
    fireEvent.click(again);
    await waitFor(() =>
      expect(host.querySelectorAll(".pal__row")).toHaveLength(2),
    );
    // A 5xx is retried twice (lib/hooks.ts shouldRetry), about 3 s.
  }, 15000);

  it("closes from the overlay", () => {
    const { host } = mount();
    act(() => openPalette());
    const overlay = host.querySelector(".pal-overlay");
    if (!overlay) throw new Error("no overlay");
    fireEvent.click(overlay);
    expect(getUi().closing || getUi().modal === null).toBe(true);
  });
});
