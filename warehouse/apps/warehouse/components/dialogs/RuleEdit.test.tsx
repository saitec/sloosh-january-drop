import { afterEach, beforeEach, describe, expect, it, mock } from "bun:test";
import type { ReactNode } from "react";
import type { Doc } from "@/lib/contract";

mock.module("@clerk/nextjs", () => ({
  useAuth: () => ({ orgId: "org_harbor", isLoaded: true, isSignedIn: true }),
}));
mock.module("next/navigation", () => ({
  useRouter: () => ({
    push: () => undefined,
    replace: () => undefined,
    prefetch: () => undefined,
  }),
  usePathname: () => "/f/playbook/d_voice",
}));

const { act, cleanup, fireEvent, render, waitFor } =
  await import("@testing-library/react");
const { QueryClientProvider } = await import("@tanstack/react-query");
const { makeQueryClient } = await import("@/lib/hooks");
const { getUi, resetUi } = await import("@/lib/store");
const { itemOfDoc } = await import("@/components/folder/files");
const { DialogHost } = await import("./DialogHost");
const { openFor, resetSubject } = await import("./subject");
const { TEXT } = await import("./logic");

const voice: Doc = {
  id: "d_voice",
  kind: "rule",
  title: "Voice",
  description: null,
  descriptionVersion: null,
  descriptionStale: false,
  body: "# Voice\n\nWarm and plain. Never shout.\n",
  version: 3,
  folderId: "f_rules",
  tags: [],
  readFirst: true,
  noAi: false,
  protected: false,
  servedVersion: null,
  updatedAt: "2026-12-16T10:00:00.000Z",
};

const here = { id: "f_rules", slug: "playbook", name: "Rules" };

const json = (body: unknown, status = 200): Response =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });

const refusal = (code: string, status: number, details?: object): Response =>
  json({ error: { code, message: "Refused", details } }, status);

/** What POST /docs/d_voice/versions answers next, in order; then a saved doc. */
let saveReplies: Response[];
/** What GET /docs/d_voice answers. */
let current: Doc;
let saves: unknown[];
let reads: number;
const realFetch = globalThis.fetch;

beforeEach(() => {
  saveReplies = [];
  saves = [];
  reads = 0;
  current = voice;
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
    if (path === "/api/wh/docs/d_voice/versions" && init?.method === "POST") {
      const body: unknown = JSON.parse(String(init.body));
      saves.push(body);
      const next = saveReplies.shift();
      if (next) return Promise.resolve(next);
      const input = body as { body: string; expectedVersion: number };
      return Promise.resolve(
        json({
          ...current,
          body: input.body,
          version: input.expectedVersion + 1,
        }),
      );
    }
    if (path === "/api/wh/docs/d_voice") {
      reads += 1;
      return Promise.resolve(json(current));
    }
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

const area = (): HTMLTextAreaElement => {
  const el = modal().querySelector("#in-rtext");
  if (!(el instanceof HTMLTextAreaElement)) throw new Error("no #in-rtext");
  return el;
};

const open = (doc: Doc = voice) =>
  act(() => openFor("rule-edit", { item: itemOfDoc(doc, "playbook"), here }));

const closed = () => getUi().closing || getUi().modal === null;

describe("Edit the rule", () => {
  it("opens on the rule's text, without its name line", () => {
    mount();
    open();
    expect(modal().querySelector("#mt")?.textContent).toBe("Edit the rule");
    expect(modal().textContent).toContain(
      "Changes are saved to Rules for everyone.",
    );
    expect(modal().querySelector("label[for=in-rtext]")?.textContent).toBe(
      "The rule",
    );
    expect(area().value).toBe("Warm and plain. Never shout.");
    expect(button("Save").className).toContain("sl-btn--primary");
  });

  it("calls a note a note", () => {
    mount();
    open({
      ...voice,
      kind: "note",
      title: "Shoot notes",
      body: "Bring the linen.",
    });
    expect(modal().querySelector("#mt")?.textContent).toBe("Edit the note");
    expect(area().value).toBe("Bring the linen.");
    fireEvent.change(area(), { target: { value: "  " } });
    fireEvent.click(button("Save"));
    expect(modal().querySelector("#note-rtext")?.textContent).toBe(
      TEXT.noteText,
    );
    expect(saves).toEqual([]);
  });

  it("saves a new version on top of the one it opened", async () => {
    mount();
    open();
    fireEvent.change(area(), { target: { value: "Calm and clear." } });
    fireEvent.click(button("Save"));
    await waitFor(() => expect(saves.length).toBe(1));
    expect(saves[0]).toEqual({
      expectedVersion: 3,
      body: "# Voice\n\nCalm and clear.\n",
    });
    await waitFor(() => expect(closed()).toBe(true));
    expect(getUi().toast?.text).toBe(
      "Saved. Claude and ChatGPT follow the new version.",
    );
  });

  it("never adds a name line the rule did not have", async () => {
    mount();
    open({ ...voice, body: "Write warmly." });
    expect(area().value).toBe("Write warmly.");
    fireEvent.change(area(), { target: { value: "Write calmly." } });
    fireEvent.click(button("Save"));
    await waitFor(() => expect(saves.length).toBe(1));
    expect(saves[0]).toEqual({ expectedVersion: 3, body: "Write calmly." });
  });

  it("closes without a save when nothing changed", () => {
    mount();
    open();
    fireEvent.click(button("Save"));
    expect(saves).toEqual([]);
    expect(closed()).toBe(true);
  });

  it("stays open when someone saved first, and Reload brings in their version", async () => {
    mount();
    open();
    saveReplies.push(refusal("conflict", 409, { current: 4 }));
    current = { ...voice, version: 4, body: "# Voice\n\nShort and kind.\n" };
    fireEvent.change(area(), { target: { value: "Calm and clear." } });
    fireEvent.click(button("Save"));
    await waitFor(() =>
      expect(modal().querySelector(".note.note--warn")?.textContent).toContain(
        "Someone changed this first. Reload and try again.",
      ),
    );
    expect(closed()).toBe(false);
    expect(getUi().toast).toBeNull();
    // Save waits for the reload.
    expect(button("Save").hasAttribute("disabled")).toBe(true);

    const before = reads;
    fireEvent.click(button("Reload"));
    await waitFor(() => expect(area().value).toBe("Short and kind."));
    expect(reads).toBe(before + 1);
    expect(modal().querySelector(".note--warn")).toBeNull();

    fireEvent.change(area(), { target: { value: "Calm and kind." } });
    fireEvent.click(button("Save"));
    await waitFor(() => expect(saves.length).toBe(2));
    expect(saves[1]).toEqual({
      expectedVersion: 4,
      body: "# Voice\n\nCalm and kind.\n",
    });
    await waitFor(() => expect(closed()).toBe(true));
  });

  it("says when only an owner can change it, or it is too large", async () => {
    mount();
    open();
    saveReplies.push(refusal("owner_only", 403), refusal("too_large", 413));
    fireEvent.change(area(), { target: { value: "Calm and clear." } });
    fireEvent.click(button("Save"));
    await waitFor(() =>
      expect(getUi().toast?.text).toBe("Only an owner can do this."),
    );
    expect(getUi().toast?.tone).toBe("error");
    expect(closed()).toBe(false);
    fireEvent.click(button("Save"));
    await waitFor(() => expect(getUi().toast?.text).toBe("That is too large."));
    expect(closed()).toBe(false);
  });
});
