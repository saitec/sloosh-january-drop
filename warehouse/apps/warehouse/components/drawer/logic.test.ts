import { describe, expect, it } from "bun:test";
import { itemOfDoc, itemOfRef } from "@/components/folder/files";
import { ApiError } from "@/lib/api";
import type { Doc, RefItem } from "@/lib/contract";
import {
  bytesOf,
  canEditDoc,
  descriptionError,
  descriptionPatch,
  drawerHref,
  isGone,
  isMiss,
  linkText,
  mainAction,
  mdName,
  metaRows,
  NO_AI_NOTE,
  parseType,
  positionOf,
  resolveFile,
  stepTarget,
  tagLabels,
  wants,
} from "./logic";

const notFound = new ApiError(404, "not_found", "Not found");
const badId = new ApiError(400, "invalid_input", "Bad id");
const down = new ApiError(503, "site_disabled", "Down");

const ref: RefItem = {
  id: "ref_1",
  folderId: "f_media_images",
  title: "Harbor Home linen shirt",
  mediaType: "image",
  mime: "image/jpeg",
  size: 2_400_000,
  approval: "approved",
  role: "reference",
  tags: ["summer", "no-ai"],
  aiUse: "forbidden",
  noAi: true,
  previewUrl: "https://cdn.example/linen.jpg",
  createdAt: "2026-12-14T10:00:00.000Z",
  createdBy: "user_mira",
  revision: 3,
};

const doc: Doc = {
  id: "doc_1",
  kind: "rule",
  title: "Voice",
  description: null,
  descriptionVersion: null,
  descriptionStale: false,
  body: "# Voice\n- Warm and plain\n**Never** shout",
  version: 2,
  folderId: "f_rules",
  tags: ["read-first"],
  readFirst: true,
  noAi: false,
  updatedAt: "2026-12-15T10:00:00.000Z",
};

const none = { data: undefined, error: null };

describe("parseType", () => {
  it("takes ref and doc only", () => {
    expect(parseType("ref")).toBe("ref");
    expect(parseType("doc")).toBe("doc");
    expect(parseType("folder")).toBeNull();
    expect(parseType(null)).toBeNull();
    expect(parseType(undefined)).toBeNull();
  });
});

describe("isGone and isMiss", () => {
  it("knows a 404", () => {
    expect(isGone(notFound)).toBe(true);
    expect(isGone(down)).toBe(false);
    expect(isGone(new Error("x"))).toBe(false);
  });
  it("treats a 400 as not a ref, but not as gone", () => {
    expect(isMiss(badId)).toBe(true);
    expect(isGone(badId)).toBe(false);
    expect(isMiss(down)).toBe(false);
  });
});

describe("wants", () => {
  it("asks only the named API", () => {
    expect(wants("ref", false)).toEqual({ ref: true, doc: false });
    expect(wants("doc", false)).toEqual({ ref: false, doc: true });
  });
  it("asks for a doc only after the ref is not found", () => {
    expect(wants(null, false)).toEqual({ ref: true, doc: false });
    expect(wants(null, true)).toEqual({ ref: true, doc: true });
  });
});

describe("resolveFile", () => {
  it("waits for the ref", () => {
    expect(resolveFile(null, none, none)).toEqual({ state: "loading" });
  });
  it("shows a ref", () => {
    expect(resolveFile(null, { data: ref, error: null }, none)).toEqual({
      state: "ref",
      ref,
    });
  });
  it("falls back to the doc when the ref is not found", () => {
    const miss = { data: undefined, error: notFound };
    expect(resolveFile(null, miss, none)).toEqual({ state: "loading" });
    expect(resolveFile(null, miss, { data: doc, error: null })).toEqual({
      state: "doc",
      doc,
    });
    expect(
      resolveFile(
        null,
        { data: undefined, error: badId },
        { data: doc, error: null },
      ),
    ).toEqual({ state: "doc", doc });
  });
  it("is gone when neither is found", () => {
    const miss = { data: undefined, error: notFound };
    expect(resolveFile(null, miss, miss)).toEqual({ state: "gone" });
  });
  it("reports other errors", () => {
    const bad = { data: undefined, error: down };
    expect(resolveFile(null, bad, none)).toEqual({
      state: "error",
      error: down,
    });
    expect(
      resolveFile(null, { data: undefined, error: notFound }, bad),
    ).toEqual({ state: "error", error: down });
  });
  it("with ?type=ref, a missing ref is gone and the doc is never asked", () => {
    const miss = { data: undefined, error: notFound };
    expect(resolveFile("ref", miss, { data: doc, error: null })).toEqual({
      state: "gone",
    });
    expect(resolveFile("ref", { data: undefined, error: badId }, none)).toEqual(
      { state: "error", error: badId },
    );
  });
  it("with ?type=doc, the ref is ignored", () => {
    expect(resolveFile("doc", { data: ref, error: null }, none)).toEqual({
      state: "loading",
    });
    expect(resolveFile("doc", none, { data: doc, error: null })).toEqual({
      state: "doc",
      doc,
    });
    expect(
      resolveFile("doc", none, { data: undefined, error: notFound }),
    ).toEqual({ state: "gone" });
  });
});

describe("position and steps", () => {
  const list = [{ id: "a" }, { id: "b" }, { id: "c" }];
  it("counts", () => {
    expect(positionOf(list, "b")).toEqual({ i: 1, n: 3, text: "2 of 3" });
    expect(positionOf(list, "z")).toEqual({ i: -1, n: 3, text: "" });
  });
  it("steps and stops at the ends", () => {
    expect(stepTarget(list, "b", 1)).toEqual({ id: "c" });
    expect(stepTarget(list, "b", -1)).toEqual({ id: "a" });
    expect(stepTarget(list, "a", -1)).toBeNull();
    expect(stepTarget(list, "c", 1)).toBeNull();
    expect(stepTarget(list, "z", 1)).toBeNull();
  });
  it("links to the drawer with its type", () => {
    expect(drawerHref("images", { id: "ref_1", type: "ref" })).toBe(
      "/f/images/ref_1?type=ref",
    );
    expect(drawerHref("f 1", { id: "doc_1", type: "doc" })).toBe(
      "/f/f%201/doc_1?type=doc",
    );
  });
});

describe("copy link (u5 §10)", () => {
  it("is the file's URL on this site", () => {
    expect(
      linkText(
        itemOfRef(ref, "images"),
        "https://memory.dev.sloosh.ai",
        "images",
      ),
    ).toBe("https://memory.dev.sloosh.ai/f/images/ref_1");
  });
  it("is the address for a saved link", () => {
    const link = itemOfDoc(
      {
        ...doc,
        kind: "note",
        title: null,
        body: "https://www.harborhome.com/",
        tags: ["link"],
      },
      "inspiration",
    );
    expect(linkText(link, "https://memory.dev.sloosh.ai", "inspiration")).toBe(
      "https://www.harborhome.com",
    );
  });
});

describe("tags, notes and details", () => {
  it("hides marker tags and names the no-ai tag", () => {
    expect(tagLabels(["summer", "no-ai", "link", "read-first"])).toEqual([
      "summer",
      "No AI use",
    ]);
  });
  it("hides the mark tags and research's machine tags", () => {
    expect(
      tagLabels([
        "ss27",
        "winner",
        "good example",
        "bad example",
        "started:2026-11-01",
        "ended:2026-11-20",
        "seen:2026-12-11",
        "active",
        "tier:winner",
        "tier:fresh",
        "no-ai",
      ]),
    ).toEqual(["ss27", "No AI use"]);
    // Other spellings are the brand's own words, but for winner: memory-service reads it in any
    // case and with spaces, and the badge shows it.
    expect(
      tagLabels([
        "Winner",
        " WINNER ",
        "winners",
        "Good Example",
        "seen: in store",
        "tier:gold",
      ]),
    ).toEqual(["winners", "Good Example", "seen: in store", "tier:gold"]);
  });
  it("lists a research ad's run time after its kind", () => {
    const now = Date.parse("2026-12-16T10:00:00.000Z");
    const ad = itemOfRef(
      {
        ...ref,
        noAi: false,
        tags: ["started:2026-11-01", "active", "seen:2026-12-11"],
      },
      "ads",
    );
    expect(metaRows(ad, "Ads", "Read in full", now)).toEqual([
      { label: "Folder", value: "Ads" },
      { label: "Kind", value: "Image" },
      { label: "Ad run", value: "Running for 40 days" },
      { label: "Claude and ChatGPT", value: "Read in full" },
      { label: "Size", value: "2.3 MB" },
      { label: "Added", value: "2 days ago" },
    ]);
    const ended = itemOfRef(
      { ...ref, tags: ["started:2026-10-01", "ended:2026-10-15"] },
      "ads",
    );
    expect(metaRows(ended, "Ads", "Read in full", now)[2]).toEqual({
      label: "Ad run",
      value: "Ran for 14 days",
    });
    const undated = itemOfRef({ ...ref, tags: ["tier:winner"] }, "ads");
    expect(
      metaRows(undated, "Ads", "Read in full", now).map((r) => r.label),
    ).not.toContain("Ad run");
  });
  it("lists a ref's details", () => {
    const now = Date.parse("2026-12-16T10:00:00.000Z");
    expect(
      metaRows(itemOfRef(ref, "images"), "Media", "Not sent: No AI use", now),
    ).toEqual([
      { label: "Folder", value: "Media" },
      { label: "Kind", value: "Image" },
      { label: "Claude and ChatGPT", value: "Not sent: No AI use" },
      { label: "Size", value: "2.3 MB" },
      { label: "Added", value: "2 days ago" },
    ]);
  });
  it("lists a doc's details, with its text's size", () => {
    const now = Date.parse("2026-12-15T12:00:00.000Z");
    const rows = metaRows(
      itemOfDoc(doc, "playbook"),
      "Rules",
      "Always read in full",
      now,
    );
    expect(rows).toEqual([
      { label: "Folder", value: "Rules" },
      { label: "Kind", value: "Document" },
      { label: "Claude and ChatGPT", value: "Always read in full" },
      { label: "Size", value: "1 KB" },
      { label: "Added", value: "2 hours ago" },
    ]);
  });
  it("checks a description the way memory-service does", () => {
    expect(
      descriptionError("Spring lookbook for Northwind Apparel"),
    ).toBeNull();
    expect(descriptionError("x".repeat(200))).toBeNull();
    expect(descriptionError("x".repeat(201))).toBe(
      "Keep it to 200 characters.",
    );
    expect(descriptionError("Use <b>bold</b>")).toBe(
      "Use one plain line, without < or >.",
    );
    expect(descriptionError("two\nlines")).toBe(
      "Use one plain line, without < or >.",
    );
    expect(descriptionError("see MEMORY_DOCUMENT 4")).toBe(
      "Leave out the word memory_document.",
    );
    expect(descriptionPatch("  Harbor Home tone  ")).toBe("Harbor Home tone");
    expect(descriptionPatch("   ")).toBeNull();
    expect(NO_AI_NOTE).toBe(
      "For people only. AI sees its name but never opens it.",
    );
  });
  it("names the note, the main button and a saved doc", () => {
    expect(mainAction({ kind: "link" })).toEqual({
      label: "Open the site",
      icon: "globe",
    });
    expect(mainAction({ kind: "doc" })).toEqual({
      label: "Download",
      icon: "download",
    });
    expect(mdName("Voice: v2/final")).toBe("Voice v2 final.md");
    expect(mdName("  ")).toBe("Untitled.md");
    expect(bytesOf("é")).toBe(2);
  });
});

describe("canEditDoc: who sees Edit", () => {
  const rule = itemOfDoc(doc, "playbook");
  const note = itemOfDoc({ ...doc, kind: "note", title: "Shoot notes" }, "x");
  const locked = itemOfDoc({ ...doc, protected: true }, "playbook");
  const design = itemOfDoc(
    { ...doc, title: "DESIGN.md", tags: ["design-md"] },
    "brand-kit",
  );

  it("lets a member edit a rule or note that is not protected", () => {
    expect(canEditDoc(rule, false)).toBe(true);
    expect(canEditDoc(note, false)).toBe(true);
    expect(canEditDoc(rule, true)).toBe(true);
  });

  it("lets only an owner or admin edit a protected rule", () => {
    expect(canEditDoc(locked, false)).toBe(false);
    expect(canEditDoc(locked, true)).toBe(true);
  });

  it("treats DESIGN.md as protected when the server does not say", () => {
    expect(design.protected).toBe(true);
    expect(canEditDoc(design, false)).toBe(false);
    expect(canEditDoc(design, true)).toBe(true);
    expect(canEditDoc(rule, false)).toBe(true);
    // The server's word wins over the tag.
    const open = itemOfDoc(
      { ...doc, title: "DESIGN.md", tags: ["design-md"], protected: false },
      "brand-kit",
    );
    expect(canEditDoc(open, false)).toBe(true);
  });

  it("hides Edit on a saved link and on a reference", () => {
    const link = itemOfDoc(
      { ...doc, kind: "note", body: "https://harborhome.com/", tags: ["link"] },
      "inspiration",
    );
    expect(canEditDoc(link, true)).toBe(false);
    expect(canEditDoc(itemOfRef(ref, "images"), true)).toBe(false);
  });
});
