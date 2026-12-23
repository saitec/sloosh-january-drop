import { describe, expect, it } from "bun:test";
import { NOW_STATES } from "@/lib/contract";
import { describedText, drawerAiText, stateText } from "./ai-text";

describe("stateText", () => {
  it("words every state, and marks the two the brand should fix red", () => {
    const red = NOW_STATES.filter((s) => stateText(s).tone === "error");
    expect(red).toEqual(["must_open", "protected_search_only"]);
    expect(stateText("not_sent_no_ai").label).toBe("Not sent: No AI use");
    expect(stateText("must_open").label).toBe("Too long to send whole");
    expect(stateText("protected_search_only").label).toBe(
      "Protected but not sent",
    );
    for (const s of NOW_STATES) {
      const t = stateText(s).label;
      expect(t.length).toBeGreaterThan(0);
      expect(t).not.toMatch(/enterprise|\bENT\b/i);
    }
  });
});

describe("describedText", () => {
  it("marks a description written for an older version", () => {
    expect(describedText("Tone for Northwind Apparel", false)).toBe(
      "Tone for Northwind Apparel",
    );
    expect(describedText("Tone for Northwind Apparel", true)).toBe(
      "Tone for Northwind Apparel (written for an older version)",
    );
  });
});

describe("drawerAiText", () => {
  const base = {
    item: null,
    loading: false,
    failed: false,
    noAi: false,
    usage: "chats" as const,
  };

  it("uses the Now state when the file is in the list", () => {
    expect(drawerAiText({ ...base, item: { state: "must_open" } })).toBe(
      "Too long to send whole",
    );
    expect(
      drawerAiText({ ...base, item: { state: "always_read" }, noAi: true }),
    ).toBe("Always read in full");
  });

  it("says why a file is missing from the list from its own marks", () => {
    expect(drawerAiText({ ...base, loading: true })).toBe("Checking…");
    expect(drawerAiText({ ...base, noAi: true, failed: true })).toBe(
      "Not sent: No AI use",
    );
    expect(drawerAiText({ ...base, usage: "search" })).toBe(
      "Not sent: Search only",
    );
    expect(drawerAiText({ ...base, failed: true })).toBe(
      "Could not check right now",
    );
    expect(drawerAiText(base)).toBe("Found by searching");
  });
});
