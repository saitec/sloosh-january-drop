import { describe, expect, it } from "bun:test";
import {
  ago,
  appliesName,
  badgeOf,
  cleanOtp,
  count,
  FILE_ACCEPT,
  fileKind,
  fileTarget,
  isMachineTag,
  isReviewsFile,
  folderUseOf,
  groupOf,
  h,
  hasWinnerTag,
  hl,
  impPrompt,
  listOf,
  longevityOf,
  markOf,
  md,
  otpCells,
  plural,
  ruleSlug,
  sizeOf,
} from "./helpers";

const NOW = Date.UTC(2026, 11, 15, 12, 0, 0);
const MIN = 60_000;

describe("plural and count", () => {
  it("uses the singular only for one", () => {
    expect(plural(1, "file")).toBe("1 file");
    expect(plural(0, "file")).toBe("0 files");
    expect(plural(3, "person", "people")).toBe("3 people");
  });
  it("counts files unless the folder names its own kind", () => {
    expect(count({}, 2)).toBe("2 files");
    expect(count({ one: "rule" }, 1)).toBe("1 rule");
  });
});

describe("ago", () => {
  it("says how long ago, as the prototype does", () => {
    expect(ago(NOW - 20_000, NOW)).toBe("just now");
    expect(ago(NOW - 5 * MIN, NOW)).toBe("5 min ago");
    expect(ago(NOW - 60 * MIN, NOW)).toBe("1 hour ago");
    expect(ago(NOW - 3 * 60 * MIN, NOW)).toBe("3 hours ago");
    expect(ago(NOW - 30 * 60 * MIN, NOW)).toBe("yesterday");
    expect(ago(NOW - 4 * 24 * 60 * MIN, NOW)).toBe("4 days ago");
  });
  it("takes a Date or an ISO string", () => {
    expect(ago(new Date(NOW - 5 * MIN), NOW)).toBe("5 min ago");
    expect(ago(new Date(NOW - 5 * MIN).toISOString(), NOW)).toBe("5 min ago");
  });
});

describe("sizeOf", () => {
  it("shows KB below a megabyte and MB above", () => {
    expect(sizeOf(10)).toBe("1 KB");
    expect(sizeOf(940 * 1024)).toBe("940 KB");
    expect(sizeOf(2.4 * 1048576)).toBe("2.4 MB");
  });
});

describe("h and md", () => {
  it("escapes markup", () => {
    expect(h(`<b class="x">'Northwind' & co</b>`)).toBe(
      "&lt;b class=&quot;x&quot;&gt;&#39;Northwind&#39; &amp; co&lt;/b&gt;",
    );
    expect(h(null)).toBe("");
  });
  it("renders headings, lists, bold and code", () => {
    expect(
      md("# Voice\n## Tone\n- Warm\n1. First\nUse **short** words and `code`."),
    ).toBe(
      '<h3>Voice</h3><h4>Tone</h4><p class="li">• Warm</p><p class="li">1. First</p><p>Use <b>short</b> words and <code>code</code>.</p>',
    );
  });
  it("shows front matter and fenced blocks as code", () => {
    expect(md("---\nname: Harbor Home\n---\nHello")).toBe(
      '<pre class="doc__code">name: Harbor Home</pre><p>Hello</p>',
    );
    expect(md("```\n<script>\n```")).toBe(
      '<pre class="doc__code">&lt;script&gt;</pre>',
    );
  });
  it("never lets raw HTML through", () => {
    expect(md('<img src=x onerror="alert(1)">')).not.toContain("<img");
  });
});

describe("hl", () => {
  it("marks the first word of the query where it first shows", () => {
    expect(hl("Juniper Kids logo", "kids logo")).toEqual([
      { text: "Juniper ", mark: false },
      { text: "Kids", mark: true },
      { text: " logo", mark: false },
    ]);
  });
  it("returns the text unmarked when there is no match", () => {
    expect(hl("Harbor Home", "")).toEqual([
      { text: "Harbor Home", mark: false },
    ]);
    expect(hl("Harbor Home", "zebra")).toEqual([
      { text: "Harbor Home", mark: false },
    ]);
  });
});

describe("otp", () => {
  it("keeps six digits and marks the next box", () => {
    expect(cleanOtp("12a 34-5678")).toBe("123456");
    const cells = otpCells("12");
    expect(cells.map((c) => c.char)).toEqual(["1", "2", "", "", "", ""]);
    expect(cells.findIndex((c) => c.next)).toBe(2);
    expect(otpCells("123456").findIndex((c) => c.next)).toBe(5);
  });
});

describe("files", () => {
  it("knows a file's kind by type, then extension", () => {
    expect(fileKind({ type: "image/png", name: "a.png" })).toBe("image");
    expect(fileKind({ type: "video/mp4", name: "a.mp4" })).toBe("video");
    expect(fileKind({ type: "audio/mpeg", name: "voiceover.mp3" })).toBe(
      "audio",
    );
    expect(fileKind({ type: "", name: "Guide.PDF" })).toBe("pdf");
    expect(fileKind({ name: "notes.md" })).toBe("doc");
  });
  it("files into the open folder, else by kind", () => {
    expect(fileTarget("image", "a.png", "f_1")).toBe("f_1");
    expect(fileTarget("image", "logo.svg", null)).toBe("brand-kit");
    expect(fileTarget("image", "a.png", null)).toBe("images");
    expect(fileTarget("video", "a.mp4", null)).toBe("images");
    expect(fileTarget("audio", "voiceover.mp3", null)).toBe("images");
    expect(fileTarget("doc", "a.md", null)).toBe("playbook");
  });
  it("files CSV and JSON as reviews, never as rules", () => {
    expect(fileKind({ type: "text/csv", name: "reviews.csv" })).toBe("doc");
    expect(fileTarget("doc", "reviews.csv", null)).toBe("reviews");
    expect(fileTarget("doc", "Harbor Home reviews.JSON", null)).toBe("reviews");
    expect(fileTarget("doc", "reviews.csv", "f_1")).toBe("f_1");
    expect(isReviewsFile("a.csv")).toBe(true);
    expect(isReviewsFile("a.Json")).toBe(true);
    expect(isReviewsFile("a.csv.md")).toBe(false);
    expect(isReviewsFile("csv")).toBe(false);
  });
  it("lets the file picker choose CSV and JSON", () => {
    expect(FILE_ACCEPT.split(",")).toEqual([
      "image/*",
      "video/*",
      ".svg",
      ".pdf",
      ".md",
      ".txt",
      ".csv",
      ".json",
    ]);
  });
  it("makes a rule's file name", () => {
    expect(ruleSlug("  Tone of Voice: Northwind!  ")).toBe(
      "tone-of-voice-northwind.md",
    );
  });
  it("names the brand in the import prompt", () => {
    expect(impPrompt("Harbor Home")).toContain(
      "everything you remember about Harbor Home",
    );
    expect(impPrompt("Harbor Home")).toContain("## Voice and tone");
  });
});

describe("badges and AI lines", () => {
  it("shows No AI use first, then examples", () => {
    expect(badgeOf({ tags: [], noAi: true, role: "good" })).toEqual([
      "gray",
      "No AI use",
    ]);
    expect(badgeOf({ tags: [], role: "good" })).toEqual([
      "success",
      "Good example",
    ]);
    expect(badgeOf({ tags: ["bad example"] })).toEqual([
      "error",
      "Bad example",
    ]);
    // Winner is a good example the owner also marked; the tag alone is no mark.
    expect(badgeOf({ tags: ["winner"] })).toBeNull();
    expect(badgeOf({ tags: ["winner"], role: "good" })).toEqual([
      "success",
      "Winner",
    ]);
    // Winner needs role good, as in memory-service's preflight; the good example tag is not it.
    expect(badgeOf({ tags: ["winner", "good example"] })).toEqual([
      "success",
      "Good example",
    ]);
    expect(badgeOf({ tags: ["winner"], role: "good", noAi: true })).toEqual([
      "gray",
      "No AI use",
    ]);
    expect(badgeOf({ tags: [], role: "reference" })).toBeNull();
  });
  it("puts Winner ahead of Good example, and never reads tier:winner as a winner", () => {
    expect(badgeOf({ tags: ["good example", "winner"], role: "good" })).toEqual(
      ["success", "Winner"],
    );
    expect(badgeOf({ tags: ["tier:winner"], role: "good" })).toEqual([
      "success",
      "Good example",
    ]);
    expect(badgeOf({ tags: ["tier:winner", "active"] })).toBeNull();
    expect(markOf({ tags: ["tier:winner"], role: "good" })).toBe("good");
  });
  it("reads a file's mark from its role and tags", () => {
    expect(markOf({ tags: [], role: "good" })).toBe("good");
    expect(markOf({ tags: ["winner"], role: "good" })).toBe("winner");
    expect(markOf({ tags: ["winner"], role: "bad" })).toBe("bad");
    expect(markOf({ tags: ["winner"], role: "reference" })).toBeNull();
    expect(markOf({ tags: ["bad example"], role: null })).toBe("bad");
    // The site shows a mark only for the exact tag, as memory-service does.
    expect(markOf({ tags: ["Good Example"] })).toBeNull();
  });
  it("reads Winner as memory-service does: role good and the winner tag in any case", () => {
    expect(markOf({ tags: ["Winner "], role: "good" })).toBe("winner");
    expect(markOf({ tags: [" WINNER"], role: "good" })).toBe("winner");
    expect(markOf({ tags: ["winners"], role: "good" })).toBe("good");
    // The good example tag without role good is a Good example, never a Winner.
    expect(
      markOf({ tags: ["good example", "winner"], role: "reference" }),
    ).toBe("good");
    expect(markOf({ tags: ["good example", "winner"] })).toBe("good");
    expect(markOf({ tags: ["good example"], role: null })).toBe("good");
  });
  it("puts the role before a good or bad example tag", () => {
    expect(markOf({ tags: ["good example"], role: "bad" })).toBe("bad");
    expect(markOf({ tags: ["bad example"], role: "good" })).toBe("good");
    expect(markOf({ tags: ["bad example", "winner"], role: "good" })).toBe(
      "winner",
    );
    expect(markOf({ tags: ["bad example"], role: "reference" })).toBe("bad");
    expect(markOf({ tags: ["Bad Example"], role: "reference" })).toBeNull();
  });
  it("finds the winner tag in any case and with spaces", () => {
    expect(hasWinnerTag(["Winner "])).toBe(true);
    expect(hasWinnerTag(["tier:winner", "winning"])).toBe(false);
    expect(hasWinnerTag([])).toBe(false);
  });
  it("knows a folder's use", () => {
    expect(folderUseOf("search")).toBe("search");
    expect(folderUseOf("chats")).toBe("ai");
    expect(folderUseOf(null)).toBe("ai");
    expect(appliesName(null)).toBe("Whole brand");
    expect(appliesName("Ads")).toBe("Ads");
  });
});

describe("longevityOf", () => {
  it("counts a running ad to its last read, at least one day", () => {
    expect(
      longevityOf(["started:2026-11-01", "active", "seen:2026-12-11"]),
    ).toBe("Running for 40 days");
    expect(
      longevityOf(["active", "started:2026-12-16", "seen:2026-12-16"]),
    ).toBe("Running for 1 day");
    expect(
      longevityOf(["started:2026-12-15", "seen:2026-12-16", "active"]),
    ).toBe("Running for 1 day");
  });
  it("counts an ended ad to its last day", () => {
    expect(
      longevityOf([
        "started:2026-10-01",
        "ended:2026-10-15",
        "seen:2026-12-16",
      ]),
    ).toBe("Ran for 14 days");
    expect(longevityOf(["started:2026-10-01", "ended:2026-10-02"])).toBe(
      "Ran for 1 day",
    );
    // research writes "Ran for 0 days" for an ad that stopped the day it started
    expect(longevityOf(["started:2026-10-01", "ended:2026-10-01"])).toBe(
      "Ran for 0 days",
    );
  });
  it("counts across a year end and a leap day in UTC days", () => {
    expect(longevityOf(["started:2027-12-31", "ended:2028-03-01"])).toBe(
      "Ran for 61 days",
    );
  });
  it("prefers active over an ended: tag", () => {
    expect(
      longevityOf([
        "started:2026-11-01",
        "ended:2026-11-02",
        "seen:2026-11-11",
        "active",
      ]),
    ).toBe("Running for 10 days");
  });
  it("says nothing when a day is missing", () => {
    expect(longevityOf([])).toBeNull();
    expect(longevityOf(["ss27", "tier:winner"])).toBeNull();
    // no started:
    expect(longevityOf(["active", "seen:2026-12-16"])).toBeNull();
    expect(longevityOf(["ended:2026-12-16"])).toBeNull();
    // running with no seen:, ended with no ended: (a LinkedIn ad has only seen:)
    expect(longevityOf(["started:2026-12-01", "active"])).toBeNull();
    expect(longevityOf(["started:2026-12-01", "seen:2026-12-16"])).toBeNull();
    expect(longevityOf(["seen:2026-12-16"])).toBeNull();
  });
  it("skips the brand's own tags that only start like a date tag", () => {
    expect(
      longevityOf([
        "seen: in store",
        "started:2026-11-01",
        "active",
        "seen:2026-12-11",
      ]),
    ).toBe("Running for 40 days");
  });
  it("says nothing for a bad day", () => {
    // a rolled-over day, a bad month, the wrong shape, words, a stray space
    expect(longevityOf(["started:2026-02-30", "ended:2026-03-10"])).toBeNull();
    expect(longevityOf(["started:2026-13-01", "ended:2027-01-10"])).toBeNull();
    expect(longevityOf(["started:2026-1-01", "ended:2026-01-10"])).toBeNull();
    expect(longevityOf(["started:yesterday", "ended:2026-01-10"])).toBeNull();
    expect(longevityOf(["started:2026-01-01", "ended: 2026-01-10"])).toBeNull();
    // the end before the start
    expect(longevityOf(["started:2026-12-10", "ended:2026-12-01"])).toBeNull();
    expect(
      longevityOf(["started:2026-12-10", "seen:2026-12-01", "active"]),
    ).toBeNull();
  });
  it("never says Winner", () => {
    expect(
      longevityOf([
        "tier:winner",
        "winner",
        "started:2026-11-01",
        "active",
        "seen:2026-12-11",
      ]),
    ).toBe("Running for 40 days");
  });
});

describe("isMachineTag", () => {
  it("knows research's tags, as memory-service does", () => {
    for (const t of [
      "active",
      "started:2026-11-01",
      "ended:2026-11-01",
      "seen:2026-11-01",
      "tier:winner",
      "tier:unranked",
    ])
      expect(isMachineTag(t)).toBe(true);
    for (const t of [
      "winner",
      "good example",
      "Active",
      "inactive",
      "seen: in store",
      "started:2026-11",
      "tier:gold",
      "tier:",
      "ss27",
    ])
      expect(isMachineTag(t)).toBe(false);
  });
});

describe("groups and lists", () => {
  it("groups a tile by its folder", () => {
    expect(groupOf({ mediaType: "video" }, "images")).toBe("video");
    expect(groupOf({ mediaType: "voice" }, "images")).toBe("voice");
    expect(groupOf({ mediaType: "image" }, "images")).toBe("image");
    expect(groupOf({ kind: "note" }, "playbook")).toBe("note");
    expect(groupOf({}, "playbook")).toBe("rule");
    expect(groupOf({ kind: "board" }, "inspiration")).toBe("board");
    expect(groupOf({}, "ads")).toBe("ref");
  });
  it("puts pinned first, then newest, or sorts by name", () => {
    const items = [
      { name: "b", added: 1, group: "image" },
      { name: "a", added: 3, group: "video" },
      { name: "c", added: 2, group: "image", pin: true },
    ];
    expect(
      listOf(items, { group: "all", sort: "recent" }).map((x) => x.name),
    ).toEqual(["c", "a", "b"]);
    expect(
      listOf(items, { group: "all", sort: "name" }).map((x) => x.name),
    ).toEqual(["a", "b", "c"]);
    expect(
      listOf(items, { group: "image", sort: "recent" }).map((x) => x.name),
    ).toEqual(["c", "b"]);
    expect(items.map((x) => x.name)).toEqual(["b", "a", "c"]);
  });
});
