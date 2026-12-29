import { afterEach, describe, expect, it, spyOn } from "bun:test";
import { z } from "zod";
import {
  ApiError,
  BAD_RESPONSE,
  callJson,
  createFolder,
  deleteRef,
  getNow,
  getWorkspace,
  isApiError,
  listFolderRefs,
  MAX_PREVIEW_IDS,
  pathOf,
  putUpload,
  refPreviews,
  search,
} from "./api";

const WS = "org_northwind";
const WALL = {
  brandKit: "f_kit",
  media: "f_media",
  mediaImages: "f_img",
  mediaVideos: "f_vid",
  ads: "f_ads",
  competitors: "f_comp",
  moodboards: "f_mood",
  rules: "f_rules",
};

interface Seen {
  url: string;
  init: RequestInit | undefined;
}

function stub(...answers: Response[]): { seen: Seen[] } {
  const seen: Seen[] = [];
  let i = 0;
  const fake = async (
    input: RequestInfo | URL,
    init?: RequestInit,
  ): Promise<Response> => {
    seen.push({ url: String(input), init });
    const r =
      answers[Math.min(i, answers.length - 1)] ??
      new Response(null, { status: 500 });
    i += 1;
    return r.clone();
  };
  spyOn(globalThis, "fetch").mockImplementation(
    Object.assign(fake, { preconnect: () => undefined }),
  );
  return { seen };
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });

async function caught(p: Promise<unknown>): Promise<ApiError> {
  try {
    await p;
  } catch (e) {
    if (isApiError(e)) return e;
    throw e;
  }
  throw new Error("expected a refusal");
}

afterEach(() => {
  const f = globalThis.fetch;
  if ("mockRestore" in f && typeof f.mockRestore === "function")
    f.mockRestore();
});

describe("callJson", () => {
  it("names the brand, sends JSON and checks the answer", async () => {
    const { seen } = stub(
      json({ workspaceId: WS, role: "owner", setupDone: true, wall: WALL }),
    );
    const w = await getWorkspace(WS);
    expect(w.role).toBe("owner");
    expect(seen[0]?.url).toBe("/api/wh/workspace");
    expect(seen[0]?.init?.headers).toEqual({
      accept: "application/json",
      "x-wh-workspace-id": WS,
    });
    expect(seen[0]?.init?.credentials).toBe("same-origin");
  });
  it("sends a body as JSON", async () => {
    const folder = {
      id: "f_1",
      name: "Harbor Home shoot",
      parentId: null,
      usage: null,
      effectiveUsage: "chats",
      counts: { refs: 0, docs: 0, folders: 0 },
      wallSlot: null,
    };
    const { seen } = stub(json(folder, 201));
    expect((await createFolder(WS, { name: "Harbor Home shoot" })).id).toBe(
      "f_1",
    );
    expect(seen[0]?.init?.method).toBe("POST");
    expect(seen[0]?.init?.body).toBe('{"name":"Harbor Home shoot"}');
    expect(seen[0]?.init?.headers).toMatchObject({
      "content-type": "application/json",
    });
  });
  it("throws the envelope's code, status and details", async () => {
    stub(
      json(
        {
          error: {
            code: "rate_limited",
            message: "Slow down.",
            details: { retryAfterSeconds: 3 },
          },
        },
        429,
      ),
    );
    const e = await caught(getWorkspace(WS));
    expect([e.status, e.code, e.message]).toEqual([
      429,
      "rate_limited",
      "Slow down.",
    ]);
    expect(e.details).toEqual({ retryAfterSeconds: 3 });
  });
  it("throws bad_response for a body that is not the envelope or not the shape", async () => {
    stub(new Response("<html>", { status: 502, statusText: "Bad Gateway" }));
    expect((await caught(getWorkspace(WS))).code).toBe(BAD_RESPONSE);
    stub(json({ workspaceId: WS }));
    expect((await caught(getWorkspace(WS))).code).toBe(BAD_RESPONSE);
    stub(new Response("not json", { status: 200 }));
    expect((await caught(callJson("/api/me", z.object({})))).code).toBe(
      BAD_RESPONSE,
    );
  });
  it("takes a 204 as done", async () => {
    const { seen } = stub(new Response(null, { status: 204 }));
    expect(await deleteRef(WS, "r_1")).toBeUndefined();
    expect(seen[0]?.init?.method).toBe("DELETE");
  });
});

describe("paths and queries", () => {
  it("encodes each id so it cannot add a segment", () => {
    expect(pathOf("refs", "a/b", "..")).toBe("refs/a%2Fb/..");
    expect(pathOf("folders", "f 1")).toBe("folders/f%201");
  });
  it("sends only set query keys", async () => {
    const { seen } = stub(json({ items: [], nextCursor: null }));
    await listFolderRefs(WS, "f/1", null);
    await search(WS, "Juniper Kids", "c2");
    expect(seen[0]?.url).toBe("/api/wh/folders/f%2F1/refs");
    expect(seen[1]?.url).toBe("/api/wh/search?cursor=c2&q=Juniper+Kids");
  });
  it("asks Now for the Warehouse or one folder", async () => {
    const now = {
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
    };
    const { seen } = stub(json(now), json(now));
    await getNow(WS, null);
    await getNow(WS, "f_kit");
    expect(seen.map((s) => s.url)).toEqual([
      "/api/wh/now",
      "/api/wh/now?folderId=f_kit",
    ]);
  });
  it("refuses more than 50 preview ids without a call", async () => {
    const { seen } = stub(json({ items: [] }));
    const ids = Array.from({ length: MAX_PREVIEW_IDS + 1 }, (_, i) => `r_${i}`);
    expect((await caught(refPreviews(WS, ids))).code).toBe("invalid_input");
    expect(seen).toHaveLength(0);
  });
});

describe("putUpload", () => {
  it("puts the bytes with the ticket's headers and no credentials", async () => {
    const { seen } = stub(new Response(null, { status: 200 }));
    const ticket = {
      uploadId: "u_1",
      url: "https://bucket.s3.amazonaws.com/k?sig=1",
      headers: { "content-type": "image/png" },
      expiresAt: "2026-12-15T12:00:00Z",
    };
    await putUpload(ticket, new Blob(["x"]));
    expect(seen[0]?.url).toBe(ticket.url);
    expect(seen[0]?.init?.method).toBe("PUT");
    expect(seen[0]?.init?.credentials).toBe("omit");
    expect(seen[0]?.init?.headers).toEqual({ "content-type": "image/png" });
    stub(new Response(null, { status: 403 }));
    expect((await caught(putUpload(ticket, new Blob(["x"])))).code).toBe(
      "upload_failed",
    );
  });
});
