import { describe, expect, it } from "bun:test";
import type { Folder, SearchHit } from "@/lib/contract";
import {
  countText,
  fileHref,
  folderCount,
  folderMeta,
  FOLDERS_TITLE,
  folderHref,
  JUMP_TITLE,
  kindLabel,
  matchFolders,
  matchPages,
  OTHER_TITLE,
  PAGES_TITLE,
  palFolders,
  palGroups,
  snippetSegments,
  thumbKind,
  type Wall,
} from "./palette-logic";

const wall: Wall = {
  brandKit: "f_kit",
  media: "f_media",
  mediaImages: "f_img",
  mediaVideos: "f_vid",
  ads: "f_ads",
  competitors: "f_comp",
  moodboards: "f_mood",
  rules: "f_rules",
};

const folder = (p: Partial<Folder> & Pick<Folder, "id" | "name">): Folder => ({
  parentId: null,
  usage: null,
  effectiveUsage: "chats",
  counts: { refs: 0, docs: 0, folders: 0 },
  wallSlot: null,
  ...p,
});

const hit = (p: Partial<SearchHit> & Pick<SearchHit, "id">): SearchHit => ({
  kind: "ref",
  folderId: "f_kit",
  title: "Northwind Apparel logo",
  snippet: "",
  page: null,
  previewUrl: null,
  ...p,
});

const top = [
  folder({
    id: "f_kit",
    name: "Brand kit",
    wallSlot: "brandKit",
    counts: { refs: 4, docs: 1, folders: 0 },
  }),
  folder({ id: "f_media", name: "Media", wallSlot: "media" }),
  folder({ id: "f_launch", name: "Harbor Home launch" }),
];
const children = [
  folder({
    id: "f_img",
    name: "Images",
    parentId: "f_media",
    wallSlot: "mediaImages",
    counts: { refs: 12, docs: 0, folders: 0 },
  }),
  // Listed twice (top and children): kept once.
  folder({ id: "f_launch", name: "Harbor Home launch" }),
];

describe("palFolders", () => {
  it("lists the six wall folders first, then the rest once each", () => {
    const fs = palFolders(wall, top, children);
    expect(fs.slice(0, 6).map((f) => f.slug)).toEqual([
      "brand-kit",
      "images",
      "ads",
      "inspiration",
      "competitors",
      "playbook",
    ]);
    expect(fs.slice(6).map((f) => f.id)).toEqual(["f_launch", "f_img"]);
    expect(fs[0]).toMatchObject({
      id: "f_kit",
      name: "Brand kit",
      files: 5,
      folders: 0,
      top: true,
    });
    // Ads has no API row yet: its counts are unknown.
    expect(fs[2]).toMatchObject({ id: "f_ads", files: null, folders: null });
    expect(fs.find((f) => f.id === "f_img")).toMatchObject({
      slug: "f_img",
      parentName: "Media",
      files: 12,
      top: false,
    });
  });

  it("names the wall folders before the workspace answers", () => {
    const fs = palFolders(null, [], []);
    expect(fs).toHaveLength(6);
    expect(fs.every((f) => f.id === null && f.top)).toBe(true);
    expect(fs[5]?.name).toBe("Rules");
  });
});

describe("Customer reviews and Competitors", () => {
  const stacked: Wall = { ...wall, reviews: "f_rev" };
  const withReviews = [
    ...top,
    folder({
      id: "f_rev",
      name: "Customer reviews",
      counts: { refs: 2, docs: 1, folders: 0 },
    }),
    folder({
      id: "f_comp",
      name: "Competitors",
      wallSlot: "competitors",
      counts: { refs: 4, docs: 0, folders: 1 },
    }),
  ];
  const fs = palFolders(stacked, withReviews, children);

  it("lists each in its own place on the wall, once", () => {
    expect(fs.filter((f) => f.top).map((f) => f.name)).toEqual([
      "Brand kit",
      "Media",
      "Ads",
      "Moodboards",
      "Competitors",
      "Customer reviews",
      "Rules",
      "Harbor Home launch",
    ]);
    expect(fs.filter((f) => f.id === "f_rev")).toHaveLength(1);
    expect(fs[4]).toMatchObject({ id: "f_comp", files: 4, folders: 1 });
    expect(fs[5]).toMatchObject({ id: "f_rev", slug: "reviews", files: 3 });
  });

  it("jumps to each, and finds it by name or what it holds", () => {
    const jump = palGroups("", fs, [], stacked).groups[0]?.rows ?? [];
    expect(jump.map((r) => r.href)).toEqual([
      "/f/brand-kit",
      "/f/images",
      "/f/ads",
      "/f/inspiration",
      "/f/competitors",
      "/f/reviews",
      "/f/playbook",
      "/f/f_launch",
    ]);
    expect(matchFolders(fs, "csv").map((f) => f.name)).toEqual([
      "Customer reviews",
    ]);
    expect(matchFolders(fs, "competitors").map((f) => f.name)).toEqual([
      "Competitors",
    ]);
  });

  it("names a file's folder group after the folder", () => {
    const hits = [
      hit({ id: "r_9", folderId: "f_rev", title: "Spring reviews" }),
    ];
    const { groups } = palGroups("spring", fs, hits, stacked);
    expect(groups.map((g) => g.title)).toEqual(["Customer reviews"]);
    expect(groups[0]?.rows[0]?.href).toBe("/f/reviews/r_9?type=ref");
  });

  it("says which folder a folder is in", () => {
    expect(folderMeta({ parentName: null })).toBe("");
    expect(folderMeta({ parentName: "Media" })).toBe("In Media");
  });
});

describe("matchFolders", () => {
  it("needs every word, in the name or what a wall folder holds", () => {
    const fs = palFolders(wall, top, children);
    expect(matchFolders(fs, "logos").map((f) => f.slug)).toEqual(["brand-kit"]);
    expect(matchFolders(fs, "harbor LAUNCH").map((f) => f.id)).toEqual([
      "f_launch",
    ]);
    expect(matchFolders(fs, "harbor kit")).toEqual([]);
    expect(matchFolders(fs, "  ")).toEqual([]);
  });
});

describe("matchPages", () => {
  it("finds Settings and Trash by their words", () => {
    expect(matchPages("").map((p) => p.id)).toEqual([]);
    expect(matchPages("people").map((p) => p.id)).toEqual(["settings"]);
    expect(matchPages("restore").map((p) => p.id)).toEqual(["trash"]);
    expect(matchPages("ClauDe").map((p) => p.id)).toEqual(["settings"]);
    expect(matchPages("Northwind").map((p) => p.id)).toEqual([]);
  });

  it("lists matching pages after the folders, and counts them without a folder", () => {
    const fs = palFolders(wall, top, children);
    const { groups } = palGroups("restore", fs, [], wall);
    expect(groups.map((g) => g.title)).toEqual([PAGES_TITLE]);
    const rows = groups.flatMap((g) => g.rows);
    expect(rows[0]?.href).toBe("/trash");
    expect(
      countText({ q: "restore", rows, searching: false, failed: false }),
    ).toBe("1 result");
  });
});

describe("palGroups", () => {
  const fs = palFolders(wall, top, children);

  it("offers the top-level folders when nothing is typed", () => {
    const { groups } = palGroups("", fs, [hit({ id: "r_1" })], wall);
    expect(groups).toHaveLength(2);
    expect(groups[0]?.title).toBe(JUMP_TITLE);
    expect(groups[1]?.title).toBe(PAGES_TITLE);
    expect(groups[1]?.rows.map((r) => r.key)).toEqual([
      "page:settings",
      "page:trash",
    ]);
    expect(groups[0]?.rows.map((r) => r.href)).toEqual([
      "/f/brand-kit",
      "/f/images",
      "/f/ads",
      "/f/inspiration",
      "/f/competitors",
      "/f/playbook",
      "/f/f_launch",
    ]);
  });

  it("puts folders first, then files by folder in rank order", () => {
    const hits = [
      hit({ id: "r_1", folderId: "f_img", title: "Juniper Kids lookbook" }),
      hit({ id: "r_2", folderId: "f_kit" }),
      hit({ id: "r_3", folderId: "f_img", kind: "ref", page: 3 }),
      hit({ id: "r_3", folderId: "f_img", kind: "ref", page: 3 }),
      hit({ id: "r_3", folderId: "f_img", kind: "ref", page: 5 }),
      hit({ id: "f_new", kind: "folder", folderId: null, title: "Lena Park" }),
      hit({ id: "d_1", kind: "doc", folderId: "f_gone" }),
      hit({ id: "d_2", kind: "doc", folderId: null }),
    ];
    const { groups, dropped } = palGroups("kit", fs, hits, wall);
    expect(groups.map((g) => g.title)).toEqual([
      FOLDERS_TITLE,
      "Images",
      "Brand kit",
      OTHER_TITLE,
    ]);
    // "kit" matches Brand kit here; the folder hit adds Lena Park.
    expect(groups[0]?.rows.map((r) => r.href)).toEqual([
      "/f/brand-kit",
      "/f/f_new",
    ]);
    const folderRow = groups[0]?.rows[1];
    expect(folderRow?.kind === "folder" && folderRow.folder.name).toBe(
      "Lena Park",
    );
    // The same page twice is one row; another page of the same file is its own row.
    expect(groups[1]?.rows.map((r) => r.key)).toEqual([
      "ref:r_1:",
      "ref:r_3:3",
      "ref:r_3:5",
    ]);
    expect(groups[1]?.rows[0]?.href).toBe("/f/f_img/r_1?type=ref");
    expect(groups[2]?.rows[0]?.href).toBe("/f/brand-kit/r_2?type=ref");
    expect(groups[3]?.rows[0]?.href).toBe("/f/f_gone/d_1?type=doc");
    expect(dropped).toBe(1);
  });
});

describe("hrefs", () => {
  it("encode each piece", () => {
    expect(folderHref("a/b")).toBe("/f/a%2Fb");
    expect(fileHref("brand-kit", "r 1")).toBe("/f/brand-kit/r%201");
    expect(fileHref("brand-kit", "r 1", "doc")).toBe(
      "/f/brand-kit/r%201?type=doc",
    );
  });
});

describe("kinds", () => {
  it("label and picture a hit", () => {
    expect(kindLabel({ kind: "doc", page: null })).toBe("Document");
    expect(kindLabel({ kind: "ref", page: 2 })).toBe("PDF");
    expect(kindLabel({ kind: "ref", page: null })).toBe("File");
    expect(kindLabel({ kind: "folder", page: null })).toBe("Folder");
    expect(
      thumbKind({ kind: "ref", page: 2, previewUrl: "https://x/p.jpg" }),
    ).toBe("image");
    expect(thumbKind({ kind: "ref", page: 2, previewUrl: null })).toBe("pdf");
    expect(thumbKind({ kind: "doc", page: null, previewUrl: null })).toBe(
      "doc",
    );
  });
});

describe("snippetSegments", () => {
  it("uses the search's own [marks]", () => {
    expect(
      snippetSegments("Use the  [navy] logo on [light]\n grounds", "navy"),
    ).toEqual([
      { text: "Use the ", mark: false },
      { text: "navy", mark: true },
      { text: " logo on ", mark: false },
      { text: "light", mark: true },
      { text: " grounds", mark: false },
    ]);
  });

  it("marks the query words when the search marked nothing", () => {
    expect(snippetSegments("Navy logo, navy type", "NAVY")).toEqual([
      { text: "Navy", mark: true },
      { text: " logo, ", mark: false },
      { text: "navy", mark: true },
      { text: " type", mark: false },
    ]);
    expect(snippetSegments("a.b (c)", "(c)")).toEqual([
      { text: "a.b ", mark: false },
      { text: "(c)", mark: true },
    ]);
    expect(snippetSegments("plain", "")).toEqual([
      { text: "plain", mark: false },
    ]);
    expect(snippetSegments("   ", "x")).toEqual([]);
  });

  it("keeps markup as text", () => {
    const segs = snippetSegments("<img src=x onerror=alert(1)> [logo]", "logo");
    expect(segs[0]).toEqual({
      text: "<img src=x onerror=alert(1)> ",
      mark: false,
    });
  });
});

describe("folderCount", () => {
  it("counts files, else folders", () => {
    const [kit, media] = palFolders(wall, top, children);
    expect(kit && folderCount(kit)).toBe("5 files");
    expect(media && folderCount({ ...media, files: 0, folders: 2 })).toBe(
      "2 folders",
    );
    expect(media && folderCount({ ...media, files: null })).toBeNull();
  });
});

describe("countText", () => {
  const fs = palFolders(wall, top, children);
  it("says what the list holds", () => {
    const jump = palGroups("", fs, [], wall).groups.flatMap((g) => g.rows);
    expect(
      countText({ q: "", rows: jump, searching: false, failed: false }),
    ).toBe("9 places. Type to search every folder and file.");
    const rows = palGroups(
      "zzz",
      fs,
      [
        hit({ id: "r_1", folderId: "f_kit" }),
        hit({ id: "r_2", folderId: "f_kit" }),
        hit({ id: "r_3", folderId: "f_img" }),
      ],
      wall,
    ).groups.flatMap((g) => g.rows);
    expect(countText({ q: "zzz", rows, searching: true, failed: false })).toBe(
      "3 results in 2 folders",
    );
    expect(
      countText({ q: "zzz", rows: [], searching: true, failed: false }),
    ).toBe("Searching…");
    expect(
      countText({ q: "zzz", rows: [], searching: false, failed: false }),
    ).toBe("No results");
    expect(countText({ q: "zzz", rows, searching: false, failed: true })).toBe(
      "Search isn’t working right now",
    );
  });
});
