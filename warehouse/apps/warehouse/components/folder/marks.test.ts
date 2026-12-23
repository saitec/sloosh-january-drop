import { describe, expect, it } from "bun:test";
import {
  CLEAR_MARK,
  MARK_ITEMS,
  markChange,
  markName,
  markPatch,
  markToast,
  noAiTags,
  noAiToast,
} from "./marks";

describe("markPatch", () => {
  // A research ad's tags: its own words, No AI use, and the machine tags research rewrites.
  const tags = ["ss27", "no-ai", "tier:winner", "started:2026-11-01", "active"];
  const others = [
    "ss27",
    "no-ai",
    "tier:winner",
    "started:2026-11-01",
    "active",
  ];

  it("sets a winner as a good example with the winner tag, keeping every other tag", () => {
    expect(markPatch(tags, "winner")).toEqual({
      role: "good",
      tags: [...others, "winner"],
    });
  });

  it("sets a good example without the winner tag", () => {
    expect(markPatch(["winner", ...tags], "good")).toEqual({
      role: "good",
      tags: others,
    });
  });

  it("sets a bad example without the winner tag", () => {
    expect(markPatch([...tags, "winner"], "bad")).toEqual({
      role: "bad",
      tags: others,
    });
  });

  it("clears the mark back to a plain reference and drops every mark tag", () => {
    expect(
      markPatch(["winner", "good example", ...tags, "bad example"], null),
    ).toEqual({ role: "reference", tags: others });
  });

  it("drops every spelling of the mark tags", () => {
    expect(
      markPatch([" Winner ", "Good Example", "bad example", "ss27"], "good"),
    ).toEqual({ role: "good", tags: ["ss27"] });
  });

  it("never treats the research rank tier:winner as the winner mark", () => {
    expect(markPatch(["tier:winner"], null)).toEqual({
      role: "reference",
      tags: ["tier:winner"],
    });
  });
});

describe("markChange", () => {
  it("sends nothing when the ref already holds the mark exactly", () => {
    expect(
      markChange({ role: "good", tags: ["winner", "ss27"] }, "winner"),
    ).toBeNull();
    expect(markChange({ role: "good", tags: ["ss27"] }, "good")).toBeNull();
    expect(markChange({ role: "bad", tags: ["ss27"] }, "bad")).toBeNull();
    expect(markChange({ role: "reference", tags: ["ss27"] }, null)).toBeNull();
  });

  it("writes a ticked mark when the AI reads another spelling of a mark tag", () => {
    expect(
      markChange({ role: "good", tags: ["ss27", "Winner"] }, "good"),
    ).toEqual({ role: "good", tags: ["ss27"] });
  });

  it("writes a ticked good example that has the tag but not the role", () => {
    expect(
      markChange({ role: "reference", tags: ["good example", "ss27"] }, "good"),
    ).toEqual({ role: "good", tags: ["ss27"] });
  });
});

describe("noAiTags", () => {
  it("adds and removes No AI use, keeping the other tags", () => {
    expect(noAiTags(["ss27"], true)).toEqual(["ss27", "no-ai"]);
    expect(noAiTags(["No-AI", "ss27"], true)).toEqual(["ss27", "no-ai"]);
    expect(noAiTags(["no-ai", "ss27", " NO-AI"], false)).toEqual(["ss27"]);
  });
});

describe("the mark items", () => {
  it("set each mark outright, then clear it", () => {
    expect(MARK_ITEMS.map((m) => [m.mark, m.label])).toEqual([
      ["good", "Mark as a good example"],
      ["bad", "Mark as a bad example"],
      ["winner", "Mark as a winner"],
    ]);
    expect(CLEAR_MARK).toBe("Clear the mark");
  });

  it("names the mark on the drawer's button", () => {
    expect(markName("winner")).toBe("Winner");
    expect(markName("good")).toBe("Good example");
    expect(markName("bad")).toBe("Bad example");
    expect(markName(null)).toBe("No mark");
  });
});

describe("toasts", () => {
  it("says what changed", () => {
    expect(markToast("winner")).toBe("Marked as a winner");
    expect(markToast("good")).toBe("Marked as a good example");
    expect(markToast("bad")).toBe("Marked as a bad example");
    expect(markToast(null)).toBe("Mark cleared");
    expect(noAiToast(true)).toBe("Marked No AI use");
    expect(noAiToast(false)).toBe("No AI use cleared");
  });
});
