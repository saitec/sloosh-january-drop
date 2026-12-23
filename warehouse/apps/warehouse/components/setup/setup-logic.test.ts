import { beforeEach, describe, expect, test } from "bun:test";
import type { KitView, ReadRow } from "@/lib/contract";
import {
  BRAND_TEXT,
  checkBrand,
  creditConnection,
  doneLead,
  EMPTY_BRAND,
  firstError,
  impTitle,
  instagramOf,
  isSetupStep,
  kitFiles,
  loadBrandForm,
  loadResearchOff,
  metaAdsOf,
  PASTE_MAX_BYTES,
  pasteTooLong,
  readDone,
  rowFiles,
  runLimited,
  saveBrandForm,
  saveResearchOff,
  shelfCounts,
  srcMeta,
  srcState,
  stepPath,
  websiteOf,
  youtubeOf,
} from "./setup-logic";

const row = (
  state: ReadRow["state"],
  counts: Record<string, number> = {},
): ReadRow => ({ source: "website", state, counts, notSeen: [] });

const kit = (over: Partial<KitView>): KitView => ({
  status: "ready",
  name: "Northwind Apparel",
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
  ...over,
});

const pic = { url: "https://cdn.example/a.png", name: null };

describe("steps", () => {
  test("isSetupStep and stepPath", () => {
    expect(isSetupStep("brand")).toBe(true);
    expect(isSetupStep("connect")).toBe(true);
    expect(isSetupStep("warehouse-id")).toBe(false);
    expect(stepPath("read")).toBe("/setup/read");
  });
});

describe("brand form", () => {
  test("websiteOf adds https and drops a trailing slash", () => {
    expect(websiteOf("northwind.example")).toBe("https://northwind.example");
    expect(websiteOf("http://northwind.example/")).toBe(
      "https://northwind.example",
    );
    expect(websiteOf("northwind")).toBeNull();
    expect(websiteOf("north wind.example")).toBeNull();
  });

  test("instagramOf takes a handle or a profile link", () => {
    expect(instagramOf("@harborhome")).toBe("harborhome");
    expect(instagramOf("https://www.instagram.com/harbor.home/")).toBe(
      "harbor.home",
    );
    expect(instagramOf("harbor home")).toBeNull();
  });

  test("youtubeOf adds the @ and reads a channel link", () => {
    expect(youtubeOf("juniperkids")).toBe("@juniperkids");
    expect(youtubeOf("@juniperkids")).toBe("@juniperkids");
    expect(youtubeOf("https://www.youtube.com/@juniperkids/videos")).toBe(
      "@juniperkids",
    );
    expect(youtubeOf("ab")).toBeNull();
  });

  test("metaAdsOf needs a facebook.com https link with a page id", () => {
    const ok =
      "https://www.facebook.com/ads/library/?view_all_page_id=12345&country=ALL";
    expect(metaAdsOf(ok)).toBe(ok);
    expect(metaAdsOf("facebook.com/ads/library/?view_all_page_id=12345")).toBe(
      "https://facebook.com/ads/library/?view_all_page_id=12345",
    );
    expect(
      metaAdsOf("http://www.facebook.com/ads/library/?view_all_page_id=1"),
    ).toBeNull();
    expect(
      metaAdsOf("https://facebook.com.evil.example/?view_all_page_id=1"),
    ).toBeNull();
    expect(metaAdsOf("https://www.facebook.com/ads/library/")).toBeNull();
  });

  test("checkBrand builds the read body", () => {
    const res = checkBrand({
      name: "Northwind Apparel",
      website: "northwind.example",
      instagram: "@northwind",
      youtube: "",
      ads: "",
    });
    expect(res.errors).toEqual({});
    expect(res.input).toEqual({
      website: "https://northwind.example",
      instagram: "northwind",
    });
  });

  test("checkBrand reports each bad field, in order", () => {
    const res = checkBrand({
      ...EMPTY_BRAND,
      website: "northwind",
      youtube: "a",
      ads: "https://example.com",
    });
    expect(res.input).toBeNull();
    expect(res.errors.name).toBe("Give the brand a name.");
    expect(res.errors.website).toBe(BRAND_TEXT.websiteShape);
    expect(res.errors.youtube).toBe(BRAND_TEXT.youtube);
    expect(res.errors.ads).toBe(BRAND_TEXT.ads);
    expect(firstError(res.errors)).toBe("name");
    expect(checkBrand({ ...EMPTY_BRAND, name: "Harbor Home" }).errors).toEqual({
      website: BRAND_TEXT.website,
    });
    expect(firstError({})).toBeNull();
  });

  describe("session storage", () => {
    beforeEach(() => sessionStorage.clear());

    test("the brand form round-trips per org", () => {
      const form = {
        ...EMPTY_BRAND,
        name: "Juniper Kids",
        website: "jk.example",
      };
      saveBrandForm("org_juniper", form);
      expect(loadBrandForm("org_juniper")).toEqual(form);
      expect(loadBrandForm("org_harbor")).toBeNull();
    });

    test("a damaged stored form reads as empty fields or nothing", () => {
      sessionStorage.setItem("wh-setup-brand:org_a", "{not json");
      expect(loadBrandForm("org_a")).toBeNull();
      sessionStorage.setItem("wh-setup-brand:org_b", '{"name":7}');
      expect(loadBrandForm("org_b")).toEqual(EMPTY_BRAND);
    });

    test("research off is remembered and cleared", () => {
      expect(loadResearchOff("org_north")).toBe(false);
      saveResearchOff("org_north", true);
      expect(loadResearchOff("org_north")).toBe(true);
      saveResearchOff("org_north", false);
      expect(loadResearchOff("org_north")).toBe(false);
    });
  });
});

describe("the read", () => {
  test("rowFiles sums the counts", () => {
    expect(rowFiles(undefined)).toBe(0);
    expect(rowFiles(row("done", { logos: 2, images: 5 }))).toBe(7);
  });

  test("srcState", () => {
    expect(srcState(undefined, true, false)).toBe("wait");
    expect(srcState(undefined, false, false)).toBe("none");
    expect(srcState(row("running"), true, false)).toBe("run");
    expect(srcState(row("failed"), true, false)).toBe("fail");
    expect(srcState(row("failed"), true, true)).toBe("skip");
    expect(srcState(row("skipped"), true, false)).toBe("skip");
    // Not given: "Not added", unless the read found files anyway.
    expect(srcState(row("queued"), false, false)).toBe("none");
    expect(srcState(row("done"), false, false)).toBe("none");
    expect(srcState(row("done", { images: 3 }), false, false)).toBe("done");
  });

  test("kitFiles counts a ready kit's files", () => {
    expect(kitFiles(undefined)).toBe(0);
    expect(
      kitFiles(kit({ status: "building", logos: [{ url: "x", colors: [] }] })),
    ).toBe(0);
    expect(
      kitFiles(
        kit({
          logos: [{ url: "x", colors: [] }],
          fonts: [
            { family: "Serif", weight: null, size: null, fileUrl: "f.woff2" },
            { family: "Sans", weight: null, size: null, fileUrl: null },
          ],
          characters: [pic],
          poses: [pic, pic],
          scenes: [pic],
        }),
      ),
    ).toBe(6);
  });

  test("kitFiles counts the website's page pictures", () => {
    const page = (refId: string, device: "desktop" | "phone") => ({
      refId,
      page: 1,
      label: "Home",
      url: "https://northwind.example/",
      device,
      previewUrl: null,
    });
    expect(
      kitFiles(
        kit({
          logos: [{ url: "x", colors: [] }],
          sitePages: [page("mref_1", "desktop"), page("mref_2", "phone")],
        }),
      ),
    ).toBe(3);
    // A kit whose pictures could not be read counts the rest.
    expect(kitFiles(kit({ logos: [{ url: "x", colors: [] }] }))).toBe(1);
  });

  test("readDone", () => {
    expect(readDone([])).toBe(false);
    expect(readDone(["done", "none", "skip", "fail"])).toBe(true);
    expect(readDone(["done", "wait"])).toBe(false);
    expect(readDone(["run"])).toBe(false);
  });

  test("srcMeta", () => {
    expect(srcMeta("wait", "northwind.example", 0)).toBe("northwind.example");
    expect(srcMeta("wait", "", 0)).toBe("Waiting");
    expect(srcMeta("run", "", 0)).toBe("Reading…");
    expect(srcMeta("run", "", 4)).toBe("Reading… 4");
    expect(srcMeta("done", "", 1)).toBe("1 file");
    expect(srcMeta("done", "", 12)).toBe("12 files");
    expect(srcMeta("fail", "", 0)).toBe("Couldn’t read this.");
    expect(srcMeta("skip", "", 0)).toBe("Skipped");
    expect(srcMeta("none", "", 0)).toBe("Not added");
  });

  test("shelfCounts files rows into their folders", () => {
    expect(
      shelfCounts([
        { source: "website", state: "done", files: 5 },
        { source: "instagram", state: "run", files: 3 },
        { source: "youtube", state: "done", files: 2 },
        { source: "meta_ads", state: "fail", files: 9 },
      ]),
    ).toEqual({ "brand-kit": 5, images: 5, ads: 0 });
  });

  test("doneLead counts the files and the folders they are in", () => {
    expect(doneLead({ "brand-kit": 5, images: 0, ads: 0 })).toBe(
      "5 files in 1 folder.",
    );
    expect(doneLead({ "brand-kit": 1, images: 0, ads: 0 })).toBe(
      "1 file in 1 folder.",
    );
    expect(doneLead({ "brand-kit": 4, images: 2, ads: 0 })).toBe(
      "6 files in 2 folders.",
    );
    expect(doneLead({ "brand-kit": 4, images: 2, ads: 1 })).toBe(
      "7 files in 3 folders.",
    );
    expect(doneLead({ "brand-kit": 0, images: 0, ads: 0 })).toBe(
      "Nothing to file yet. You can add files next.",
    );
  });
});

describe("import", () => {
  test("pasteTooLong counts bytes, not characters", () => {
    expect(pasteTooLong("a".repeat(PASTE_MAX_BYTES))).toBe(false);
    expect(pasteTooLong("a".repeat(PASTE_MAX_BYTES + 1))).toBe(true);
    expect(pasteTooLong("é".repeat(PASTE_MAX_BYTES / 2 + 1))).toBe(true);
  });

  test("impTitle", () => {
    expect(impTitle("chatgpt", "Harbor Home")).toBe(
      "What ChatGPT knows about Harbor Home",
    );
    expect(impTitle("other", "Harbor Home")).toBe(
      "What your assistant knows about Harbor Home",
    );
  });

  test("runLimited keeps to the limit and counts failures", async () => {
    let running = 0;
    let most = 0;
    const res = await runLimited([1, 2, 3, 4, 5, 6, 7], 3, async (n) => {
      running += 1;
      most = Math.max(most, running);
      await new Promise((r) => setTimeout(r, 2));
      running -= 1;
      if (n % 3 === 0) throw new Error(`no ${n}`);
    });
    expect(most).toBe(3);
    expect(res.ok).toBe(5);
    expect(res.failed).toHaveLength(2);
    expect(await runLimited([], 3, async () => undefined)).toEqual({
      ok: 0,
      failed: [],
    });
  });
});

describe("creditConnection", () => {
  type App = "claude" | "chatgpt" | "cursor";
  const open = (id: string, app: App | null = null) => ({ id, app });

  test("a new connection is credited to the open tab", () => {
    expect(creditConnection<App>([open("c1")], {}, "claude")).toEqual({
      ok: true,
      credited: { c1: "claude" },
    });
  });

  test("one connection cannot pass two tabs", () => {
    const first = creditConnection<App>([open("c1")], {}, "claude");
    expect(
      creditConnection<App>([open("c1")], first.credited, "chatgpt"),
    ).toEqual({ ok: false, credited: { c1: "claude" } });
    expect(
      creditConnection<App>(
        [open("c1"), open("c2")],
        first.credited,
        "chatgpt",
      ),
    ).toEqual({ ok: true, credited: { c1: "claude", c2: "chatgpt" } });
  });

  test("a tab keeps its pass, and gone connections are dropped", () => {
    const credited: Record<string, App> = { c1: "claude", c9: "chatgpt" };
    expect(creditConnection<App>([open("c1")], credited, "claude")).toEqual({
      ok: true,
      credited: { c1: "claude" },
    });
    expect(creditConnection<App>([], credited, "claude")).toEqual({
      ok: false,
      credited: {},
    });
  });

  test("a connection of the open tab's app passes it", () => {
    expect(
      creditConnection<App>([open("c1"), open("c2", "cursor")], {}, "cursor"),
    ).toEqual({ ok: true, credited: { c2: "cursor" } });
  });

  test("another app's connection never passes the open tab", () => {
    expect(
      creditConnection<App>([open("c1", "chatgpt")], {}, "claude"),
    ).toEqual({ ok: false, credited: {} });
  });

  test("a pass is dropped once its connection turns out to be another app's", () => {
    // Cursor sends its name after the grant: a check before that credited it to the Claude tab.
    expect(
      creditConnection<App>([open("c1", "cursor")], { c1: "claude" }, "claude"),
    ).toEqual({ ok: false, credited: {} });
  });
});
