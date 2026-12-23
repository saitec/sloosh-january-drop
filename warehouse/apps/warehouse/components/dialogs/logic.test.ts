import { describe, expect, it } from "bun:test";
import {
  itemOfDoc,
  itemOfFolder,
  itemOfRef,
  LINK_TAG,
  renameError,
  type Wall,
} from "@/components/folder/files";
import type { Doc, Folder, RefItem } from "@/lib/contract";
import {
  boardErrors,
  boardToast,
  checkComp,
  checkRefresh,
  isWallItem,
  linkError,
  linkInput,
  movePicks,
  moveTarget,
  parseRuleBody,
  ruleBodyOf,
  ruleDoc,
  ruleEditError,
  ruleEditInput,
  ruleTargets,
  savedBefore,
  stemEnd,
  TEXT,
} from "./logic";

const wall: Wall = {
  brandKit: "f_kit",
  media: "f_media",
  mediaImages: "f_img",
  mediaVideos: "f_vid",
  ads: "f_ads",
  competitors: "f_comp",
  moodboards: "f_boards",
  rules: "f_rules",
};

const folder = (
  id: string,
  name: string,
  parentId: string | null = null,
  files = 0,
): Folder => ({
  id,
  name,
  parentId,
  usage: null,
  effectiveUsage: "chats",
  counts: { refs: files, docs: 0, folders: 0 },
  wallSlot: null,
});

const top: Folder[] = [
  folder("f_lookbook", "Lookbook"),
  folder("f_rules", "Rules"),
  folder("f_boards", "Moodboards"),
  folder("f_comp", "Competitors"),
  folder("f_ads", "Ads"),
  folder("f_media", "Media"),
  folder("f_kit", "Brand kit"),
];
const all: Folder[] = [
  ...top,
  folder("f_img", "Images", "f_media", 3),
  folder("f_vid", "Videos", "f_media", 1),
  folder("f_summer", "Summer menu", "f_boards", 4),
  folder("f_spring", "Spring", "f_lookbook"),
];
const byId = new Map(all.map((f) => [f.id, f]));

const ref = (p: Partial<RefItem>): RefItem => ({
  id: "r_1",
  folderId: "f_img",
  title: "Northwind Apparel hero.jpg",
  mediaType: "image",
  mime: "image/jpeg",
  size: 1200,
  approval: "approved",
  role: "reference",
  tags: [],
  aiUse: "unknown",
  noAi: false,
  previewUrl: null,
  createdAt: "2026-12-01T10:00:00.000Z",
  createdBy: "Mira Shah",
  revision: 1,
  ...p,
});

const doc = (p: Partial<Doc>): Doc => ({
  id: "d_1",
  kind: "note",
  title: "harborhome.com",
  description: null,
  descriptionVersion: null,
  descriptionStale: false,
  body: "https://harborhome.com/lookbook",
  version: 1,
  folderId: "f_ads",
  tags: [LINK_TAG],
  readFirst: false,
  noAi: false,
  updatedAt: "2026-12-01T10:00:00.000Z",
  ...p,
});

describe("rename: the duplicate-name check", () => {
  const siblings = [
    { id: "r_1", name: "Lookbook.pdf" },
    { id: "r_2", name: "Logo.png" },
  ];

  it("refuses a name another file here has, whatever its case", () => {
    expect(renameError("logo.PNG", siblings, "r_1")).toBe(
      "Another file here has that name.",
    );
  });

  it("lets a file keep its own name", () => {
    expect(renameError("Lookbook.pdf", siblings, "r_1")).toBeNull();
  });

  it("refuses an empty name", () => {
    expect(renameError("   ", siblings, "r_1")).toBe("Give the file a name.");
  });

  it("selects the name up to its extension", () => {
    expect(stemEnd("Lookbook.pdf")).toBe(8);
    expect(stemEnd("Notes")).toBe(5);
  });

  it("treats the wall's folders as fixed", () => {
    expect(isWallItem(itemOfFolder(folder("f_ads", "Ads"), "ads"), wall)).toBe(
      true,
    );
    expect(
      isWallItem(itemOfFolder(folder("f_lookbook", "Lookbook"), "x"), wall),
    ).toBe(false);
    expect(isWallItem(itemOfRef(ref({ id: "f_ads" }), "images"), wall)).toBe(
      false,
    );
  });
});

describe("move: where a file can go", () => {
  const picked = (x: Parameters<typeof movePicks>[0]) =>
    movePicks(x, top, byId, wall).map((p) => [p.name, p.here, p.disabled]);

  it("lists the wall in order, moodboards under Moodboards, and marks where a picture is now", () => {
    const pic = itemOfRef(ref({}), "images");
    expect(picked(pic)).toEqual([
      ["Brand kit", false, false],
      ["Media", true, true],
      ["Ads", false, false],
      ["Moodboards", false, false],
      ["Summer menu", false, false],
      ["Competitors", false, true],
      ["Rules", false, false],
      ["Lookbook", false, false],
    ]);
  });

  it("lets a link go to Competitors", () => {
    const link = itemOfDoc(doc({}), "ads");
    expect(link.kind).toBe("link");
    const comp = movePicks(link, top, byId, wall).find(
      (p) => p.id === wall.competitors,
    );
    expect(comp?.disabled).toBe(false);
    const ads = movePicks(link, top, byId, wall).find((p) => p.id === wall.ads);
    expect(ads).toMatchObject({ here: true, disabled: true });
  });

  it("lets only a CSV or JSON go to Customer reviews", () => {
    const withReviews = { ...wall, reviews: "f_rev" };
    const reviewsTop = [...top, folder("f_rev", "Customer reviews")];
    const toReviews = (x: Parameters<typeof movePicks>[0]) =>
      movePicks(x, reviewsTop, byId, withReviews).find((p) => p.id === "f_rev");
    expect(toReviews(itemOfRef(ref({}), "images"))?.disabled).toBe(true);
    const csv = itemOfRef(
      ref({ title: "Harbor Home reviews.csv", mime: "text/csv" }),
      "ads",
    );
    expect(toReviews(csv)?.disabled).toBe(false);
    const json = itemOfRef(
      ref({ title: "Juniper Kids reviews", mime: "application/json" }),
      "ads",
    );
    expect(toReviews(json)?.disabled).toBe(false);
    const lookbook = itemOfFolder(folder("f_lookbook", "Lookbook"), "x");
    expect(toReviews(lookbook)?.disabled).toBe(false);
  });

  it("never moves a folder into itself or one inside it, and lists no moodboards for it", () => {
    const lookbook = itemOfFolder(folder("f_lookbook", "Lookbook"), "x");
    const picks = movePicks(lookbook, top, byId, wall);
    expect(picks.find((p) => p.id === "f_lookbook")?.disabled).toBe(true);
    expect(picks.some((p) => p.id === "f_summer")).toBe(false);
    const spring = itemOfFolder(
      folder("f_spring", "Spring", "f_lookbook"),
      "x",
    );
    const springPicks = movePicks(spring, top, byId, wall);
    expect(springPicks.find((p) => p.id === "f_lookbook")).toMatchObject({
      here: true,
      disabled: true,
    });
  });

  it("counts a folder's files with its child folders'", () => {
    const pic = itemOfRef(ref({ folderId: "f_ads" }), "ads");
    const media = movePicks(pic, top, byId, wall).find(
      (p) => p.id === wall.media,
    );
    expect(media).toMatchObject({ files: 4, here: false, disabled: false });
  });

  it("puts a picture in Images and a clip in Videos when Media is picked", () => {
    expect(moveTarget(itemOfRef(ref({}), "ads"), wall.media, wall)).toBe(
      wall.mediaImages,
    );
    expect(
      moveTarget(
        itemOfRef(ref({ mediaType: "video" }), "ads"),
        wall.media,
        wall,
      ),
    ).toBe(wall.mediaVideos);
    expect(
      moveTarget(itemOfRef(ref({ mediaType: "pdf" }), "ads"), wall.media, wall),
    ).toBe(wall.media);
    expect(moveTarget(itemOfRef(ref({}), "images"), wall.ads, wall)).toBe(
      wall.ads,
    );
  });
});

describe("link: the address check", () => {
  it("asks for a link when there is none", () => {
    expect(linkError("  ")).toBe(TEXT.linkEmpty);
  });

  it("refuses text that is not an address", () => {
    expect(linkError("summer mood")).toBe(TEXT.linkBad);
    expect(linkError("lookbook")).toBe(TEXT.linkBad);
  });

  it("takes an address with or without its scheme", () => {
    expect(linkError("northwindapparel.com/lookbook")).toBeNull();
    expect(linkError("https://harborhome.com")).toBeNull();
  });

  it("sends the full address and the folder, never a title or tags", () => {
    expect(linkInput("www.northwindapparel.com/lookbook", "f_boards")).toEqual({
      url: "https://www.northwindapparel.com/lookbook",
      folderId: "f_boards",
    });
    expect(linkInput("  http://harborhome.com/a ", "f_ads").url).toBe(
      "http://harborhome.com/a",
    );
  });
});

describe("the other forms", () => {
  it("needs a competitor's name and website", () => {
    expect(checkComp({ name: "", website: "", instagram: "" })).toEqual({
      errors: { name: TEXT.compName, website: TEXT.compSite },
      input: null,
    });
    const ok = checkComp({
      name: " Juniper Kids ",
      website: "juniperkids.com",
      instagram: "",
    });
    expect(ok.input).toEqual({
      name: "Juniper Kids",
      website: "https://juniperkids.com",
    });
  });

  it("puts a whole-brand rule in Rules", () => {
    const d = ruleDoc(
      { name: "Never show a cold pizza", text: "Steam on.", applies: "all" },
      wall,
    );
    expect(d.folderId).toBe(wall.rules);
    expect(d.kind).toBe("rule");
    expect(d.body).toBe("# Never show a cold pizza\n\nSteam on.\n");
    expect(ruleTargets(top, wall).map(([id]) => id)).not.toContain(wall.rules);
  });

  it("cuts a long rule's file name to the service's limit, not its text", () => {
    const name = `Never ${"show ".repeat(60)}a cold pizza`;
    const d = ruleDoc({ name, text: "Steam on.", applies: "all" }, wall);
    expect(d.title?.length ?? 999).toBeLessThanOrEqual(200);
    expect(d.title).toMatch(/^never-show-show[a-z-]*[a-z]\.md$/);
    expect(d.body).toBe(`# ${name}\n\nSteam on.\n`);
  });

  it("reads the brand again only with a website", () => {
    expect(checkRefresh({ website: "", instagram: "" }).input).toBeNull();
    expect(
      checkRefresh({ website: "harborhome.com", instagram: "" }).input,
    ).toEqual({ website: "https://harborhome.com", refresh: true });
  });

  it("needs a moodboard name and two things in it", () => {
    expect(boardErrors("", [])).toEqual({
      name: TEXT.boardName,
      items: TEXT.boardItems,
    });
    expect(
      boardErrors("Summer menu", [
        { k: "a", type: "link", url: "harborhome.com/a" },
        { k: "b", type: "link", url: "harborhome.com/b" },
      ]),
    ).toEqual({});
  });

  it("says which pasted links stay out of a new moodboard", () => {
    expect(
      savedBefore([
        { result: "importing", importId: "imp_1", mediaType: "image" },
        {
          result: "already_saved",
          refId: "r_1",
          mediaType: "image",
          inTrash: false,
        },
        {
          result: "already_saved",
          refId: "r_2",
          mediaType: "pdf",
          inTrash: true,
        },
      ]),
    ).toBe(2);
    expect(boardToast(" Summer looks ", 0)).toBe(
      "Summer looks added to Moodboards",
    );
    expect(boardToast("Summer looks", 1)).toBe(
      "Summer looks added to Moodboards. 1 link was already saved, so we left it out.",
    );
    expect(boardToast("Summer looks", 2)).toBe(
      "Summer looks added to Moodboards. 2 links were already saved, so we left them out.",
    );
  });
});

describe("rule edit: the text under the name", () => {
  it("splits the name heading the site wrote from the text", () => {
    expect(parseRuleBody("# Voice\n\nWarm and plain. Never shout.\n")).toEqual({
      heading: "# Voice",
      text: "Warm and plain. Never shout.",
    });
    // The same body that Add a rule writes.
    const made = ruleDoc(
      { name: "Voice", text: "Warm and plain.", applies: "f_rules" },
      wall,
    ).body;
    expect(parseRuleBody(made).text).toBe("Warm and plain.");
  });

  it("keeps the whole body when there is no name heading", () => {
    const mcp = "Write in a warm, plain voice.\n# Not a heading here";
    expect(parseRuleBody(mcp)).toEqual({ heading: null, text: mcp });
    const sub = "## Colours\nNavy and sand.";
    expect(parseRuleBody(sub)).toEqual({ heading: null, text: sub });
    expect(parseRuleBody("")).toEqual({ heading: null, text: "" });
  });

  it("keeps DESIGN.md's front matter in the text", () => {
    const design =
      '---\nname: Northwind Apparel\ncolors:\n  primary: "#1A2B3C"\n---\n\n# Northwind Apparel\n\nCalm and clear.\n';
    expect(parseRuleBody(design)).toEqual({ heading: null, text: design });
  });

  it("reads a heading written with Windows line ends", () => {
    expect(parseRuleBody("# Voice\r\n\r\nWarm.\r\n")).toEqual({
      heading: "# Voice",
      text: "Warm.",
    });
    expect(parseRuleBody("# Voice")).toEqual({ heading: "# Voice", text: "" });
  });

  it("puts the heading back, and never adds one", () => {
    expect(ruleBodyOf({ heading: "# Voice", text: "" }, "  Warm.\n")).toBe(
      "# Voice\n\nWarm.\n",
    );
    expect(ruleBodyOf({ heading: null, text: "x" }, "  Warm.\n")).toBe(
      "  Warm.\n",
    );
  });

  it("saves on top of the version it opened", () => {
    expect(
      ruleEditInput({ version: 4, body: "# Voice\n\nWarm.\n" }, "Calm."),
    ).toEqual({ expectedVersion: 4, body: "# Voice\n\nCalm.\n" });
    expect(
      ruleEditInput({ version: 2, body: "Write warmly." }, "Write calmly."),
    ).toEqual({ expectedVersion: 2, body: "Write calmly." });
  });

  it("sends nothing when the text did not change", () => {
    expect(
      ruleEditInput({ version: 4, body: "# Voice\n\nWarm.\n" }, " Warm. "),
    ).toBeNull();
    expect(ruleEditInput({ version: 2, body: "Warm." }, "Warm.")).toBeNull();
    // Without a heading the body is the text, so a new space is a change.
    expect(ruleEditInput({ version: 2, body: "Warm." }, "Warm. ")).toEqual({
      expectedVersion: 2,
      body: "Warm. ",
    });
  });

  it("asks for the text", () => {
    expect(ruleEditError("  ", "rule")).toBe(TEXT.ruleText);
    expect(ruleEditError("\n", "note")).toBe(TEXT.noteText);
    expect(ruleEditError("Warm.", "rule")).toBeNull();
  });
});
