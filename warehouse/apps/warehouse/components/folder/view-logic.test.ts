import { describe, expect, it } from "bun:test";
import type { PendingFile } from "@/components/upload/store";
import type {
  CompetitorRun,
  KitView,
  SiteImport,
  SitePage,
} from "@/lib/contract";
import { tileMeta, type FileItem, type Wall } from "./files";
import {
  addButtonOf,
  canChange,
  firstGroup,
  folderIdsOf,
  fontUse,
  groupCounts,
  guideOf,
  hrefOf,
  importsIn,
  isWallFolder,
  kitFigures,
  openIdOf,
  pendingIn,
  runsWaiting,
  showsKit,
  showsUseChip,
  webShots,
} from "./view-logic";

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

const item = (p: Partial<FileItem> & Pick<FileItem, "id">): FileItem => ({
  type: "ref",
  folderId: "f_media",
  name: "Northwind Apparel lookbook",
  kind: "image",
  group: "image",
  added: 0,
  pin: false,
  tags: [],
  noAi: false,
  role: null,
  size: null,
  mime: null,
  revision: 1,
  version: null,
  text: null,
  docKind: null,
  url: null,
  previewUrl: null,
  createdBy: "Mira Shah",
  folderPath: null,
  files: 0,
  protected: false,
  ...p,
});

const kit = (p: Partial<KitView> = {}): KitView => ({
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
  ...p,
});

describe("addButtonOf", () => {
  it("gives each wall folder its own main button", () => {
    expect(addButtonOf("inspiration", false)).toEqual({
      label: "New moodboard",
      icon: "plus",
      act: "board",
    });
    expect(addButtonOf("playbook", false)).toEqual({
      label: "Add a rule",
      icon: "plus",
      act: "rule",
    });
    expect(addButtonOf("images", false)).toEqual({
      label: "Add files",
      icon: "upload",
      act: "pick",
    });
    expect(addButtonOf(null, false)?.act).toBe("pick");
  });

  it("offers Add a competitor to owners only", () => {
    expect(addButtonOf("competitors", true)).toEqual({
      label: "Add a competitor",
      icon: "plus",
      act: "comp",
    });
    expect(addButtonOf("competitors", false)).toBeNull();
  });
});

describe("showsUseChip", () => {
  it("hides the chip on Rules and Brand kit", () => {
    expect(showsUseChip("playbook")).toBe(false);
    expect(showsUseChip("brand-kit")).toBe(false);
    expect(showsUseChip("images")).toBe(true);
    expect(showsUseChip(null)).toBe(true);
  });
});

describe("isWallFolder and canChange", () => {
  it("never renames, moves or deletes a wall folder", () => {
    expect(isWallFolder("f_mood", wall)).toBe(true);
    expect(isWallFolder("f_img", wall)).toBe(true);
    expect(isWallFolder("f_board", wall)).toBe(false);
    expect(isWallFolder("f_mood", null)).toBe(false);
    expect(isWallFolder("f_rev", { ...wall, reviews: "f_rev" })).toBe(true);
    expect(isWallFolder("f_rev", wall)).toBe(false);
    expect(canChange(item({ id: "f_mood", type: "folder" }), wall)).toBe(false);
    expect(canChange(item({ id: "f_board", type: "folder" }), wall)).toBe(true);
    expect(canChange(item({ id: "r1" }), wall)).toBe(true);
  });
});

describe("hrefOf and openIdOf", () => {
  it("sends a folder to its page and a file to the drawer", () => {
    expect(hrefOf("inspiration", { type: "folder", id: "f_board" })).toBe(
      "/f/f_board",
    );
    expect(hrefOf("images", { type: "ref", id: "r1" })).toBe(
      "/f/images/r1?type=ref",
    );
    expect(hrefOf("playbook", { type: "doc", id: "d 1" })).toBe(
      "/f/playbook/d%201?type=doc",
    );
  });

  it("reads the open file from the path", () => {
    expect(openIdOf("/f/images/r1")).toBe("r1");
    expect(openIdOf("/f/playbook/d%201")).toBe("d 1");
    expect(openIdOf("/f/images")).toBeNull();
    expect(openIdOf("/trash")).toBeNull();
    expect(openIdOf(null)).toBeNull();
    expect(openIdOf("/f/images/%E0%A4%A")).toBe("%E0%A4%A");
  });
});

describe("folderIdsOf and pendingIn", () => {
  it("counts Media's picture and clip folders as Media", () => {
    expect([...folderIdsOf("f_media", wall)].sort()).toEqual([
      "f_img",
      "f_media",
      "f_vid",
    ]);
    expect([...folderIdsOf("f_rules", wall)]).toEqual(["f_rules"]);
  });

  it("keeps the uploads going into this folder", () => {
    const p = (key: string, folderId: string): PendingFile => ({
      key,
      folderId,
      name: `${key}.png`,
      kind: "image",
      img: null,
    });
    const list = [p("a", "f_img"), p("b", "f_rules"), p("c", "f_media")];
    expect(
      pendingIn(list, folderIdsOf("f_media", wall)).map((x) => x.key),
    ).toEqual(["a", "c"]);
  });

  it("keeps the imports still coming into this folder", () => {
    const imp = (
      id: string,
      folderId: string | null,
      status: SiteImport["status"] = "running",
    ): SiteImport => ({
      id,
      status,
      stalled: false,
      mediaType: "image",
      title: null,
      folderId,
      refId: null,
      reasonCode: null,
      createdAt: "2026-12-16T10:00:00.000Z",
      updatedAt: "2026-12-16T10:00:00.000Z",
    });
    const list = [
      imp("a", "f_img"),
      imp("b", "f_media", "queued"),
      imp("c", "f_media", "done"),
      imp("d", "f_media", "failed"),
      imp("e", "f_rules"),
      imp("f", null),
    ];
    expect(
      importsIn(list, folderIdsOf("f_media", wall)).map((x) => x.id),
    ).toEqual(["a", "b"]);
  });
});

describe("runsWaiting", () => {
  it("shows competitors still being read that have no folder yet", () => {
    const run = (p: Partial<CompetitorRun> & Pick<CompetitorRun, "name">) => ({
      folderId: null,
      state: "running" as const,
      rows: [],
      ...p,
    });
    const runs: CompetitorRun[] = [
      run({ name: "Harbor Home" }),
      run({ name: "Juniper Kids", state: "done" }),
      run({ name: "Omar Ali Studio", folderId: "f_c1" }),
      run({ name: "Lena Park Goods", state: "queued" }),
    ];
    const shown = [
      item({ id: "f_c1", type: "folder", name: "Omar Ali Studio" }),
      item({ id: "f_c2", type: "folder", name: "lena park goods" }),
    ];
    expect(runsWaiting(runs, shown).map((r) => r.name)).toEqual([
      "Harbor Home",
    ]);
  });
});

const sitePage = (
  p: Partial<SitePage> & Pick<SitePage, "refId">,
): SitePage => ({
  page: 1,
  label: "Home",
  url: "https://www.harbor-home.example/",
  device: "desktop",
  previewUrl: `https://cdn.test/${p.refId}.png`,
  ...p,
});

describe("Brand kit", () => {
  it("shows every page in order, then ONE phone picture: the first page's", () => {
    const shots = webShots(
      kit({
        sitePages: [
          sitePage({ refId: "mref_d3", page: 3, label: "About" }),
          sitePage({ refId: "mref_d1" }),
          sitePage({
            refId: "mref_p2",
            page: 2,
            device: "phone",
            label: "Shop on a phone",
          }),
          sitePage({
            refId: "mref_p1",
            device: "phone",
            label: "Home on a phone",
          }),
          sitePage({
            refId: "mref_d2",
            page: 2,
            label: "Shop",
            previewUrl: null,
          }),
        ],
      }),
    );
    expect(shots.map((s) => [s.refId, s.label, s.phone])).toEqual([
      ["mref_d1", "Home", false],
      ["mref_d2", "Shop", false],
      ["mref_d3", "About", false],
      ["mref_p1", "Home on a phone", true],
    ]);
    expect(shots.map((s) => s.src)).toEqual([
      "https://cdn.test/mref_d1.png",
      null,
      "https://cdn.test/mref_d3.png",
      "https://cdn.test/mref_p1.png",
    ]);
  });

  it("takes the first phone picture there is when the first page has none", () => {
    const home = sitePage({ refId: "mref_d1" });
    const shopPhone = sitePage({
      refId: "mref_p2",
      page: 2,
      device: "phone",
      label: "Shop on a phone",
    });
    const aboutPhone = sitePage({
      refId: "mref_p3",
      page: 3,
      device: "phone",
      label: "About on a phone",
    });
    const ids = (sitePages: SitePage[]) =>
      webShots(kit({ sitePages })).map((s) => s.refId);
    expect(ids([aboutPhone, shopPhone, home])).toEqual(["mref_d1", "mref_p2"]);
    // No desktop page at all, and no phone picture at all.
    expect(ids([aboutPhone, shopPhone])).toEqual(["mref_p2"]);
    expect(ids([home])).toEqual(["mref_d1"]);
  });

  it("falls back to the old unlabelled screenshots", () => {
    const old = ["https://cdn.test/a.png", "https://cdn.test/b.png"];
    for (const sitePages of [undefined, []])
      expect(webShots(kit({ siteImages: old, sitePages }))).toEqual([
        {
          key: "https://cdn.test/a.png-0",
          refId: null,
          src: "https://cdn.test/a.png",
          label: null,
          phone: false,
        },
        {
          key: "https://cdn.test/b.png-1",
          refId: null,
          src: "https://cdn.test/b.png",
          label: null,
          phone: false,
        },
      ]);
    // Page pictures win over the old screenshots.
    expect(
      webShots(
        kit({ siteImages: old, sitePages: [sitePage({ refId: "mref_d1" })] }),
      ).map((s) => s.refId),
    ).toEqual(["mref_d1"]);
    expect(webShots(kit())).toEqual([]);
  });

  it("gives the brand's DESIGN.md the guide cover", () => {
    const k = kit({
      name: "Harbor Home",
      palette: [
        { hex: "#1F3A5F", name: null, group: "primary" },
        { hex: "#F4EDE4", name: null, group: "primary" },
      ],
    });
    const design = item({
      id: "d_design",
      type: "doc",
      kind: "doc",
      tags: ["design-md", "read-first"],
    });
    expect(guideOf(design, k)).toEqual({
      word: "harbor",
      ground: "#1F3A5F",
      ink: "#FAFAFA",
    });
    expect(guideOf({ ...design, tags: ["read-first"] }, k)).toBeNull();
    expect(guideOf({ ...design, type: "ref" }, k)).toBeNull();
    expect(guideOf(design, null)).toBeNull();
    // It needs a colour and a name, and only a colour it can trust.
    expect(guideOf(design, { ...k, palette: [] })).toBeNull();
    expect(guideOf(design, { ...k, name: null })).toBeNull();
    expect(
      guideOf(design, {
        ...k,
        palette: [
          { hex: "red;background:url(x)", name: null, group: "primary" },
        ],
      }),
    ).toBeNull();
  });

  it("shows the brand once it was read or is being read", () => {
    expect(showsKit(null)).toBe(false);
    expect(showsKit(kit({ status: "none" }))).toBe(false);
    expect(showsKit(kit({ status: "building" }))).toBe(true);
    expect(showsKit(kit())).toBe(true);
  });

  it("names figures as the read did, else by number", () => {
    expect(
      kitFigures(
        [
          { url: "https://cdn.test/c1.png", name: " Mira " },
          { url: "https://cdn.test/c2.png", name: null },
          { url: "https://cdn.test/c3.png", name: " " },
        ],
        "Character",
      ),
    ).toEqual([
      { url: "https://cdn.test/c1.png", name: "Mira" },
      { url: "https://cdn.test/c2.png", name: "Character 2" },
      { url: "https://cdn.test/c3.png", name: "Character 3" },
    ]);
    expect(kitFigures([], "Pose")).toEqual([]);
  });

  it("describes a typeface by its weight and size", () => {
    expect(
      fontUse({ family: "Inter", weight: "600", size: "14px", fileUrl: null }),
    ).toBe("600 · 14px");
    expect(
      fontUse({ family: "Inter", weight: null, size: " ", fileUrl: null }),
    ).toBe("");
  });
});

describe("firstGroup and groupCounts", () => {
  const groups = [
    ["image", "Images"],
    ["video", "Videos"],
  ] as const;

  it("opens the first tab with something in it", () => {
    expect(firstGroup(groups, [{ group: "video" }])).toBe("video");
    expect(firstGroup(groups, [])).toBe("image");
    expect(firstGroup([], [])).toBe("all");
  });

  it("counts each tab", () => {
    expect(
      groupCounts([{ group: "image" }, { group: "image" }, { group: "video" }]),
    ).toEqual({ image: 2, video: 1 });
  });
});

describe("tileMeta", () => {
  const rule = (p: Partial<FileItem>): FileItem =>
    item({
      id: "d_rule",
      type: "doc",
      kind: "doc",
      group: "rule",
      docKind: "rule",
      version: 1,
      revision: null,
      ...p,
    });

  const ads = { id: "f_ads", name: "Ads" };

  it("names the page's folder for a rule from the folder listing", () => {
    // The folder listing parses with DocSchema, which has no folderPath.
    const x = rule({ folderId: "f_ads", folderPath: null });
    expect(tileMeta(x, wall, ads)).toBe("v1 · Ads");
  });

  it("names the last folder on the path when the rule has one", () => {
    const x = rule({ folderId: "f_summer", folderPath: ["Ads", "Summer"] });
    expect(tileMeta(x, wall, ads)).toBe("v1 · Summer");
  });

  it("says Whole brand for a rule in the Rules folder", () => {
    const x = rule({ folderId: "f_rules", folderPath: null });
    expect(tileMeta(x, wall, { id: "f_rules", name: "Rules" })).toBe(
      "v1 · Whole brand",
    );
  });

  it("shows the version alone for a rule outside the page with no path", () => {
    const x = rule({ folderId: "f_other", folderPath: null });
    expect(tileMeta(x, wall, ads)).toBe("v1");
  });

  it("shows the version alone while the page's folder name is unknown", () => {
    const x = rule({ folderId: "f_ads", folderPath: null });
    expect(tileMeta(x, wall, null)).toBe("v1");
  });

  it("leaves notes and other files to metaOf", () => {
    const note = rule({
      docKind: "note",
      group: "note",
      folderId: "f_ads",
      folderPath: ["Ads"],
    });
    expect(tileMeta(note, wall)).toBe("v1 · Whole brand");
    expect(
      tileMeta(
        item({ id: "r_link", kind: "link", url: "northwind.example" }),
        wall,
      ),
    ).toBe("northwind.example");
  });

  it("falls back to metaOf before the wall loads", () => {
    const x = rule({ folderId: "f_ads", folderPath: null });
    expect(tileMeta(x, null, ads)).toBe("v1 · Whole brand");
  });

  it("shows a research ad's run time where the prototype shows ROAS", () => {
    const ad = (tags: string[], size: number | null = 962_560) =>
      item({ id: "r_ad", folderId: "f_ads", tags, size });
    const running = ["started:2026-11-01", "active", "seen:2026-12-11"];
    expect(tileMeta(ad(running), wall)).toBe(
      "Image · Running for 40 days · 940 KB",
    );
    expect(tileMeta(ad(["started:2026-10-01", "ended:2026-10-15"]), wall)).toBe(
      "Image · Ran for 14 days · 940 KB",
    );
    expect(tileMeta(ad(running, null), wall)).toBe(
      "Image · Running for 40 days",
    );
    // No start day, a bad day, or a rank alone: kind and size only.
    expect(
      tileMeta(ad(["active", "seen:2026-12-11", "tier:winner"]), wall),
    ).toBe("Image · 940 KB");
    expect(tileMeta(ad(["started:2026-02-30", "ended:2026-03-10"]), wall)).toBe(
      "Image · 940 KB",
    );
    // A doc never shows one.
    expect(
      tileMeta(
        item({
          id: "d_note",
          type: "doc",
          kind: "doc",
          size: null,
          revision: null,
          tags: running,
        }),
        wall,
      ),
    ).toBe("Document");
  });
});
