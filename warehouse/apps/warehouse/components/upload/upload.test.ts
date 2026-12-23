import { afterEach, beforeEach, describe, expect, it, mock } from "bun:test";
import type { RefItem, Workspace } from "@/lib/contract";

mock.module("@clerk/nextjs", () => ({
  useAuth: () => ({
    orgId: "org_northwind",
    isLoaded: true,
    isSignedIn: true,
  }),
}));

const { QueryClient } = await import("@tanstack/react-query");
const { getUi, resetUi, runToastAction } = await import("@/lib/store");
const {
  checkReviews,
  cutName,
  emptyNote,
  hasEmail,
  mimeFor,
  TEXT_MAX_BYTES,
  UNPLACED_NOTE,
  undoToast,
  uploadFiles,
} = await import("./upload");
const setup = await import("@/components/setup/uploader");

const wall: Workspace["wall"] = {
  brandKit: "f_kit",
  media: "f_media",
  mediaImages: "f_img",
  mediaVideos: "f_vid",
  ads: "f_ads",
  competitors: "f_comp",
  moodboards: "f_mood",
  rules: "f_rules",
};

const ref = (id: string, title: string): RefItem => ({
  id,
  folderId: "f_img",
  title,
  mediaType: "image",
  mime: "image/png",
  size: 4,
  approval: "approved",
  role: "reference",
  tags: [],
  aiUse: "unknown",
  noAi: false,
  previewUrl: null,
  createdAt: new Date().toISOString(),
  createdBy: "user_mira",
  revision: 1,
});

const json = (body: unknown, status = 200): Response =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });

const png = (name: string): File =>
  new File([new Uint8Array([1, 2, 3, 4])], name, { type: "image/png" });

const csv = (text: string, name = "reviews.csv", type = "text/csv"): File =>
  new File([text], name, { type });

const REVIEWS =
  "rating,review\n5,Soft and warm. Lena loved it.\n4,Runs small.\n";
const WITH_EMAIL =
  "name,email,review\nMira,mira.shah@northwind.example.com,Great fit\n";

describe("mimeFor", () => {
  it("names a CSV and a JSON by their extension", () => {
    expect(mimeFor({ type: "application/vnd.ms-excel", name: "a.csv" })).toBe(
      "text/csv",
    );
    expect(mimeFor({ type: "", name: "a.JSON" })).toBe("application/json");
    expect(mimeFor({ type: "image/png", name: "a.png" })).toBe("image/png");
    expect(mimeFor({ type: "", name: "a.bin" })).toBe(
      "application/octet-stream",
    );
  });
});

describe("hasEmail", () => {
  it("finds an address anywhere in the text", () => {
    expect(hasEmail("mira.shah@northwind.example.com")).toBe(true);
    expect(hasEmail("5,Great,lena@harbor.co")).toBe(true);
    expect(hasEmail('{"by":"Dev.Rao+reviews@juniper-kids.in"}')).toBe(true);
    expect(hasEmail("@first, then omar_ali@harbor.home.example")).toBe(true);
    expect(hasEmail("mira@northwind.com.5 stars")).toBe(true);
  });
  it("leaves handles, prices and loose at signs alone", () => {
    expect(hasEmail("no at sign here")).toBe(false);
    expect(hasEmail("Loved it, said @northwind on Instagram")).toBe(false);
    expect(hasEmail("Mira @ Harbor Home")).toBe(false);
    expect(hasEmail("2 for 5@10.99 each")).toBe(false);
    expect(hasEmail("mira@localhost")).toBe(false);
    expect(hasEmail("ends with@")).toBe(false);
    expect(hasEmail("@")).toBe(false);
    expect(hasEmail("")).toBe(false);
  });
  it("leaves picture names such as logo@2x.png alone", () => {
    expect(
      hasEmail('{"photo":"https://cdn.example.com/harbor-home@2x.PNG?v=1"}'),
    ).toBe(false);
    expect(hasEmail("hero@3x.jpg,icon@2x.webp")).toBe(false);
    expect(hasEmail("logo@2x.png, mira@northwind.example.com")).toBe(true);
  });
  it("reads a large file quickly", () => {
    const big = "a@b.".repeat(250_000);
    const t = performance.now();
    expect(hasEmail(big)).toBe(false);
    expect(performance.now() - t).toBeLessThan(2000);
  });
});

describe("checkReviews", () => {
  it("refuses a CSV or JSON with an email address", async () => {
    const e = await checkReviews(csv(WITH_EMAIL)).catch((x: unknown) => x);
    expect(e).toMatchObject({ status: 400, code: "has_emails" });
    const j = csv('[{"email":"dev@juniper.example"}]', "reviews.json", "");
    expect(await checkReviews(j).catch((x: unknown) => x)).toMatchObject({
      code: "has_emails",
    });
  });
  it("reads a UTF-16 export too", async () => {
    const utf16 = new Uint8Array(
      [...WITH_EMAIL].flatMap((c) => [c.charCodeAt(0), 0]),
    );
    const f = new File([utf16], "export.csv", { type: "text/csv" });
    expect(await checkReviews(f).catch((x: unknown) => x)).toMatchObject({
      code: "has_emails",
    });
  });
  it("lets clean reviews and other files through", async () => {
    expect(await checkReviews(csv(REVIEWS))).toBeUndefined();
    const md = new File([WITH_EMAIL], "contacts.md", { type: "text/markdown" });
    expect(await checkReviews(md)).toBeUndefined();
  });
  it("refuses a file over the service's text limit without reading it", async () => {
    const big = csv("x".repeat(TEXT_MAX_BYTES + 1));
    expect(await checkReviews(big).catch((x: unknown) => x)).toMatchObject({
      status: 413,
      code: "too_large",
    });
  });
});

describe("cutName", () => {
  it("trims a name and cuts it to the service's limit", () => {
    expect(cutName("  lookbook.png ", 200)).toBe("lookbook.png");
    expect(cutName(`${"a".repeat(230)}.png`, 200)).toBe("a".repeat(200));
  });

  it("never leaves half an emoji at the cut", () => {
    const name = `${"a".repeat(199)}😀.png`;
    expect(cutName(name, 200)).toBe("a".repeat(199));
  });

  it("sends nothing for a blank name", () => {
    expect(cutName("   ", 200)).toBeUndefined();
  });
});

describe("emptyNote", () => {
  it("names one empty file and counts several", () => {
    expect(emptyNote([])).toBeNull();
    expect(emptyNote(["notes.txt"])).toBe("notes.txt is empty.");
    expect(emptyNote(["a.txt", "b.txt"])).toBe("2 files are empty.");
  });
});

describe("undoToast", () => {
  it("says Removed only when every file is gone", () => {
    expect(undoToast(3, [])).toEqual({ text: "Removed", tone: "ok" });
    expect(undoToast(2, [new Error("no")])).toEqual({
      text: "Removed 2 files. We couldn’t remove 1 file.",
      tone: "error",
    });
    expect(undoToast(0, [new TypeError("offline")]).tone).toBe("error");
  });
});

describe("uploadFiles", () => {
  const realFetch = globalThis.fetch;
  let calls: string[];
  let deleteFails: Set<string>;
  let started: unknown[];

  beforeEach(() => {
    calls = [];
    deleteFails = new Set();
    started = [];
    let n = 0;
    const stub = (input: RequestInfo | URL, init?: RequestInit) => {
      const raw =
        typeof input === "string"
          ? input
          : input instanceof URL
            ? input.href
            : input.url;
      const url = new URL(raw, "https://memory.local.app.dev.sloosh.ai");
      const method = init?.method ?? "GET";
      calls.push(`${method} ${url.pathname}`);
      if (url.pathname === "/api/wh/refs/uploads" && method === "POST") {
        started.push(JSON.parse(String(init?.body)));
        n += 1;
        return Promise.resolve(
          json({
            uploadId: `up_${n}`,
            url: `https://bucket.example.com/up_${n}`,
            headers: {},
            expiresAt: new Date(Date.now() + 900_000).toISOString(),
          }),
        );
      }
      if (url.hostname === "bucket.example.com")
        return Promise.resolve(new Response(null, { status: 200 }));
      const done = /^\/api\/wh\/refs\/uploads\/(up_\d+)\/complete$/.exec(
        url.pathname,
      );
      if (done?.[1])
        return Promise.resolve(
          json(ref(`r_${done[1]}`, "Northwind Apparel lookbook")),
        );
      const del = /^\/api\/wh\/refs\/(r_[\w]+)$/.exec(url.pathname);
      if (del?.[1] && method === "DELETE")
        return Promise.resolve(
          deleteFails.has(del[1])
            ? json({ error: { code: "internal", message: "no" } }, 500)
            : new Response(null, { status: 204 }),
        );
      return new Promise<Response>(() => {});
    };
    globalThis.fetch = Object.assign(stub, realFetch) as typeof fetch;
  });

  afterEach(() => {
    resetUi();
    globalThis.fetch = realFetch;
  });

  const opts = () => ({
    here: { id: "f_img", name: "Pictures" },
    wall,
    qc: new QueryClient(),
  });

  it("skips empty files and says so, without calling the service", async () => {
    const ids = await uploadFiles(
      "org_northwind",
      [new File([], "placeholder.txt")],
      opts(),
    );
    expect(ids).toEqual([]);
    expect(calls).toEqual([]);
    expect(getUi().toast?.text).toBe("placeholder.txt is empty.");
    expect(getUi().toast?.tone).toBe("error");
  });

  it("uploads the rest with a title the service accepts", async () => {
    const long = `${"b".repeat(230)}.png`;
    const ids = await uploadFiles(
      "org_northwind",
      [png(long), new File([], "placeholder.txt")],
      opts(),
    );
    expect(ids).toEqual(["r_up_1"]);
    expect(started).toEqual([
      {
        folderId: "f_img",
        mimeType: "image/png",
        bytes: 4,
        fileName: long,
        title: "b".repeat(200),
      },
    ]);
    expect(getUi().toast?.text).toBe(
      "1 file added to Pictures. placeholder.txt is empty.",
    );
  });

  it("files a voice-over from the wall into Media, not Rules", async () => {
    const mp3 = new File([new Uint8Array([1, 2])], "voiceover.mp3", {
      type: "audio/mpeg",
    });
    await uploadFiles("org_northwind", [mp3], { ...opts(), here: null });
    expect(started).toEqual([
      expect.objectContaining({ folderId: "f_media", mimeType: "audio/mpeg" }),
    ]);
    expect(getUi().toast?.text).toBe("1 file filed: 1 in Media");
  });

  it("does not say Removed when Undo could not delete every file", async () => {
    await uploadFiles(
      "org_northwind",
      [png("lookbook.png"), png("swatch.png")],
      opts(),
    );
    expect(getUi().toast?.text).toBe("2 files added to Pictures");
    deleteFails = new Set(["r_up_2"]);
    runToastAction();
    const until = Date.now() + 2000;
    while (getUi().toast?.text?.startsWith("2 files") && Date.now() < until)
      await new Promise((r) => setTimeout(r, 10));
    expect(getUi().toast?.text).toBe(
      "Removed 1 file. We couldn’t remove 1 file.",
    );
    expect(getUi().toast?.tone).toBe("error");
  });

  it("on Media, says pictures and clips were added to Media", async () => {
    const mp4 = new File([new Uint8Array([1, 2])], "reel.mp4", {
      type: "video/mp4",
    });
    await uploadFiles("org_northwind", [png("lookbook.png"), mp4], {
      ...opts(),
      here: { id: "f_media", name: "Media" },
    });
    const to = started.map((s) => (s as { folderId: string }).folderId);
    expect([...to].sort()).toEqual(["f_img", "f_vid"]);
    expect(getUi().toast?.text).toBe("2 files added to Media");
  });

  it("files a CSV from the wall into Customer reviews", async () => {
    const ids = await uploadFiles("org_northwind", [csv(REVIEWS)], {
      ...opts(),
      here: null,
      wall: { ...wall, reviews: "f_rev" },
    });
    expect(ids).toEqual(["r_up_1"]);
    expect(started).toEqual([
      expect.objectContaining({ folderId: "f_rev", mimeType: "text/csv" }),
    ]);
  });

  it("refuses a CSV with emails before it calls the service", async () => {
    const ids = await uploadFiles("org_northwind", [csv(WITH_EMAIL)], {
      ...opts(),
      here: { id: "f_rev", name: "Customer reviews" },
      wall: { ...wall, reviews: "f_rev" },
    });
    expect(ids).toEqual([]);
    expect(calls).toEqual([]);
    expect(getUi().toast).toMatchObject({
      text: "Remove reviewer emails first.",
      tone: "error",
    });
  });

  it("uploads the rest and says why a CSV with emails did not", async () => {
    await uploadFiles("org_northwind", [png("hero.png"), csv(WITH_EMAIL)], {
      ...opts(),
      wall: { ...wall, reviews: "f_rev" },
    });
    expect(started).toEqual([expect.objectContaining({ folderId: "f_img" })]);
    expect(getUi().toast?.text).toBe(
      "1 file added to Pictures. 1 file did not upload. Remove reviewer emails first.",
    );
  });

  it("names the emails even when another file failed first", async () => {
    const big = csv("a".repeat(5 * 1024 * 1024 + 1), "all-reviews.csv");
    const ids = await uploadFiles("org_northwind", [big, csv(WITH_EMAIL)], {
      ...opts(),
      here: { id: "f_rev", name: "Customer reviews" },
      wall: { ...wall, reviews: "f_rev" },
    });
    expect(ids).toEqual([]);
    expect(calls).toEqual([]);
    expect(getUi().toast?.text).toBe(
      "That is too large. Remove reviewer emails first.",
    );
  });

  it("on Rules, says a CSV went to Customer reviews", async () => {
    const md = new File(["# Tone"], "tone.md", { type: "text/markdown" });
    await uploadFiles("org_northwind", [md, csv(REVIEWS)], {
      ...opts(),
      here: { id: "f_rules", name: "Rules" },
      wall: { ...wall, reviews: "f_rev" },
    });
    const to = started.map((s) => (s as { folderId: string }).folderId);
    expect([...to].sort()).toEqual(["f_rev", "f_rules"]);
    const text = getUi().toast?.text ?? "";
    expect(text).toStartWith("2 files filed: ");
    expect(text).toContain("1 in Rules");
    expect(text).toContain("1 in Customer reviews");
  });

  it("skips a CSV with nowhere to go, never into Rules", async () => {
    const ids = await uploadFiles("org_northwind", [csv(REVIEWS)], {
      ...opts(),
      here: { id: "f_rules", name: "Rules" },
    });
    expect(ids).toEqual([]);
    expect(calls).toEqual([]);
    expect(getUi().toast).toMatchObject({ text: UNPLACED_NOTE, tone: "error" });
  });

  it("set-up import: refuses a CSV with emails", async () => {
    const res = await setup.uploadFiles(
      "org_northwind",
      [csv(WITH_EMAIL)],
      wall,
    );
    expect(res.ok).toBe(0);
    expect(res.failed).toEqual([
      expect.objectContaining({ code: "has_emails" }),
    ]);
    expect(calls).toEqual([]);
  });

  it("set-up import: leaves empty files out and cuts long names, as a drop does", async () => {
    const long = `${"c".repeat(230)}.png`;
    const res = await setup.uploadFiles(
      "org_northwind",
      [png(long), new File([], "blank.png", { type: "image/png" })],
      wall,
    );
    expect(res).toEqual({ ok: 1, failed: [], empty: ["blank.png"] });
    expect(started).toEqual([
      {
        folderId: "f_img",
        mimeType: "image/png",
        bytes: 4,
        fileName: long,
        title: "c".repeat(200),
      },
    ]);
  });
});
