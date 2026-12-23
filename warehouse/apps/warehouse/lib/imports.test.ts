import { afterEach, describe, expect, it } from "bun:test";
import { REF_IMPORT_REASON_CODES, type SiteImport } from "./contract";
import {
  addSkip,
  IMPORT_REASON_TEXT,
  importFinished,
  importName,
  importOpen,
  importReasonText,
  loadSkips,
  MAX_SKIPS,
  pasteLinkText,
  shownImports,
  skipImport,
  skipKeyOf,
} from "./imports";

const imp = (over: Partial<SiteImport> = {}): SiteImport => ({
  id: "imp_1",
  status: "queued",
  stalled: false,
  mediaType: "pdf",
  title: "Harbor Home lookbook.pdf",
  folderId: "f_boards",
  refId: null,
  reasonCode: null,
  createdAt: "2026-12-16T10:00:00.000Z",
  updatedAt: "2026-12-16T10:00:05.000Z",
  ...over,
});

/** A Storage stand-in: a Map, and a switch that makes writes throw (a full or private store). */
function fakeStore(full = false) {
  const m = new Map<string, string>();
  return {
    m,
    getItem: (k: string) => m.get(k) ?? null,
    setItem: (k: string, v: string) => {
      if (full) throw new Error("QuotaExceededError");
      m.set(k, v);
    },
  };
}

describe("the reason copy", () => {
  it("words every reason code the server sends", () => {
    expect(Object.keys(IMPORT_REASON_TEXT).sort()).toEqual(
      [...REF_IMPORT_REASON_CODES].sort(),
    );
    expect(REF_IMPORT_REASON_CODES).toHaveLength(15);
    for (const code of REF_IMPORT_REASON_CODES) {
      const text = importReasonText(code);
      expect(text.length).toBeGreaterThan(0);
      expect(text).toMatch(/\.$/);
      // Never the raw code, and never the old product words.
      expect(text).not.toContain("_");
      expect(text).not.toContain(code);
      expect(text).not.toMatch(/\bENT\b|enterprise/i);
    }
  });

  it("falls back to the plain failure copy when no code came", () => {
    expect(importReasonText(null)).toBe(IMPORT_REASON_TEXT.internal);
  });
});

describe("rows", () => {
  it("counts queued and running as open", () => {
    expect(importOpen(imp({ status: "queued" }))).toBe(true);
    expect(importOpen(imp({ status: "running", stalled: true }))).toBe(true);
    expect(importOpen(imp({ status: "done" }))).toBe(false);
    expect(importOpen(imp({ status: "failed" }))).toBe(false);
  });

  it("names a row by its title, else by what it is", () => {
    expect(importName(imp())).toBe("Harbor Home lookbook.pdf");
    expect(importName(imp({ title: null, mediaType: "image" }))).toBe(
      "Image from a link",
    );
    expect(importName(imp({ title: "  ", mediaType: "pdf" }))).toBe(
      "PDF from a link",
    );
  });

  it("sees an import finish since the last read", () => {
    const open = [imp({ id: "a", status: "running" })];
    expect(importFinished(undefined, [imp({ id: "a", status: "done" })])).toBe(
      false,
    );
    expect(importFinished(open, [imp({ id: "a", status: "done" })])).toBe(true);
    expect(importFinished(open, [imp({ id: "a", status: "running" })])).toBe(
      false,
    );
    expect(importFinished(open, [imp({ id: "a", status: "failed" })])).toBe(
      false,
    );
    // Queued and done between two reads.
    expect(
      importFinished(open, [
        imp({ id: "b", status: "done" }),
        imp({ id: "a", status: "running" }),
      ]),
    ).toBe(true);
    // Done before, still done.
    const done = [imp({ id: "a", status: "done" })];
    expect(importFinished(done, done)).toBe(false);
  });
});

describe("Paste a link's toast", () => {
  const doc = {
    id: "d_link",
    kind: "note" as const,
    title: "harborhome.com",
    description: null,
    descriptionVersion: null,
    descriptionStale: false,
    body: "https://harborhome.com/summer",
    version: 1,
    folderId: "f_boards",
    tags: ["link"],
    readFirst: false,
    noAi: false,
    updatedAt: "2026-12-16T10:00:00.000Z",
  };

  it("says the link is kept when it is not a file", () => {
    expect(pasteLinkText({ result: "link", doc }, "Moodboards")).toBe(
      "Link added to Moodboards. We’ll keep the link.",
    );
  });

  it("says a PDF or an image is being saved as a file", () => {
    expect(
      pasteLinkText(
        { result: "importing", importId: "imp_1", mediaType: "pdf" },
        "Moodboards",
      ),
    ).toBe("Saving the PDF to Moodboards…");
    expect(
      pasteLinkText(
        { result: "importing", importId: "imp_2", mediaType: "image" },
        "Summer",
      ),
    ).toBe("Saving the image to Summer…");
  });

  it("says when the file is already saved, or in Trash, without opening it", () => {
    expect(
      pasteLinkText(
        {
          result: "already_saved",
          refId: "r_1",
          mediaType: "image",
          inTrash: false,
        },
        "Moodboards",
      ),
    ).toBe("That image is already in your Warehouse.");
    expect(
      pasteLinkText(
        {
          result: "already_saved",
          refId: "r_1",
          mediaType: "pdf",
          inTrash: true,
        },
        "Moodboards",
      ),
    ).toBe("That PDF is in Trash. Restore it from there.");
  });
});

describe("Skip", () => {
  afterEach(() => localStorage.clear());

  it("keeps each brand's skipped imports apart, once each", () => {
    const store = fakeStore();
    expect(loadSkips("org_harbor", store)).toEqual([]);
    expect(addSkip("org_harbor", "a", store)).toEqual(["a"]);
    expect(addSkip("org_harbor", "b", store)).toEqual(["a", "b"]);
    expect(addSkip("org_harbor", "a", store)).toEqual(["b", "a"]);
    expect(addSkip("org_juniper", "c", store)).toEqual(["c"]);
    expect(loadSkips("org_harbor", store)).toEqual(["b", "a"]);
    expect(store.m.get("wh-import-skips:org_harbor")).toBe('["b","a"]');
  });

  it("keeps only the newest skips", () => {
    const store = fakeStore();
    for (let i = 0; i < MAX_SKIPS + 5; i += 1)
      addSkip("org_harbor", `imp_${i}`, store);
    const kept = loadSkips("org_harbor", store);
    expect(kept).toHaveLength(MAX_SKIPS);
    expect(kept[0]).toBe("imp_5");
    expect(kept.at(-1)).toBe(`imp_${MAX_SKIPS + 4}`);
  });

  it("reads a bad or missing store as no skips", () => {
    const store = fakeStore();
    store.m.set("wh-import-skips:org_harbor", "{not json");
    expect(loadSkips("org_harbor", store)).toEqual([]);
    store.m.set("wh-import-skips:org_harbor", '{"a":1}');
    expect(loadSkips("org_harbor", store)).toEqual([]);
    store.m.set("wh-import-skips:org_harbor", '["a",2,null]');
    expect(loadSkips("org_harbor", store)).toEqual(["a"]);
    expect(loadSkips("org_harbor", null)).toEqual([]);
  });

  it("still hides the row when the store cannot save", () => {
    expect(addSkip("org_harbor", "a", fakeStore(true))).toEqual(["a"]);
  });

  it("hides only failed rows this browser skipped", () => {
    const rows = [
      imp({ id: "a", status: "failed", reasonCode: "too_large" }),
      imp({ id: "b", status: "failed", reasonCode: "link_status" }),
      imp({ id: "c", status: "running" }),
      imp({ id: "d", status: "done", refId: "r_d" }),
    ];
    const skipped = new Set(rows.filter((i) => i.id !== "b").map(skipKeyOf));
    expect(shownImports(rows, skipped).map((i) => i.id)).toEqual([
      "b",
      "c",
      "d",
    ]);
  });

  it("shows a skipped import again when a repeat paste fails again", () => {
    // memory-service starts a failed import again under the same id.
    const first = imp({ id: "a", status: "failed", reasonCode: "too_large" });
    const skipped = new Set([skipKeyOf(first)]);
    expect(shownImports([first], skipped)).toEqual([]);
    const again = imp({
      id: "a",
      status: "failed",
      reasonCode: "link_status",
      updatedAt: "2026-12-16T11:30:00.000Z",
    });
    expect(shownImports([again], skipped).map((i) => i.id)).toEqual(["a"]);
  });

  it("remembers a skip in this browser's storage, per brand", () => {
    skipImport("org_northwind", "imp_9");
    expect(localStorage.getItem("wh-import-skips:org_northwind")).toBe(
      '["imp_9"]',
    );
    expect(loadSkips("org_northwind")).toEqual(["imp_9"]);
    expect(loadSkips("org_harbor")).toEqual([]);
  });
});
