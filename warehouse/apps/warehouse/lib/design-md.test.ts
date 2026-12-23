import { describe, expect, test } from "bun:test";
import { kit } from "@/demo/data";
import {
  codeOf,
  coloursOf,
  cssOf,
  designMd,
  hasCode,
  tailwindOf,
  tokensOf,
} from "./design-md";

const blank = {
  ...kit(),
  name: null,
  tagline: null,
  overview: null,
  voice: [],
  tone: [],
  vocabulary: { preferred: [], forbidden: [] },
  palette: [],
  fonts: [],
};

describe("the brand as files", () => {
  test("every colour and typeface in the kit is in every file", () => {
    const k = kit();
    for (const kind of ["md", "css", "tailwind", "tokens"] as const) {
      const text = codeOf(k, kind).toLowerCase();
      for (const c of k.palette) expect(text).toContain(c.hex.toLowerCase());
      for (const f of k.fonts)
        expect(text).toContain((f.family ?? "").toLowerCase());
    }
  });

  test("tokens are valid JSON with sRGB parts from 0 to 1", () => {
    const t = JSON.parse(tokensOf(kit()));
    const first = t.color.forest.$value;
    expect(first.colorSpace).toBe("srgb");
    for (const n of first.components) {
      expect(n).toBeGreaterThanOrEqual(0);
      expect(n).toBeLessThanOrEqual(1);
    }
  });

  test("nothing is made up for an empty kit", () => {
    expect(hasCode(blank)).toBe(false);
    expect(designMd(blank)).toBe("# Brand\n");
    expect(JSON.parse(tokensOf(blank))).toEqual({});
  });

  test("two colours with one name get two tokens; a bad hex is skipped", () => {
    const list = coloursOf({
      palette: [
        { hex: "#abc", name: "Sand", group: "primary" },
        { hex: "#E9DCC5", name: "Sand", group: "primary" },
        { hex: "red", name: "Red", group: "primary" },
      ],
    });
    expect(list.map((c) => [c.key, c.hex])).toEqual([
      ["sand", "#AABBCC"],
      ["sand-2", "#E9DCC5"],
    ]);
  });

  test("a name cannot break out of the CSS or the table", () => {
    const k = {
      ...blank,
      palette: [{ hex: "#000000", name: "a */ } | b", group: "primary" }],
      fonts: [
        {
          family: 'X"; } body { x: "',
          weight: "bold",
          size: "1px;",
          fileUrl: null,
        },
      ],
    } as Parameters<typeof cssOf>[0];
    expect(cssOf(k).match(/[{}]/g)).toEqual(["{", "}"]);
    expect(tailwindOf(k).split('"').length).toBe(5);
    expect(designMd(k)).toContain("| a b | #000000 | --color-a-b | Primary |");
  });

  test("the brand's own DESIGN.md wins over the one made from the kit", () => {
    expect(codeOf(kit(), "md", "# Ours")).toBe("# Ours");
    expect(codeOf(kit(), "md", "  ")).toBe(designMd(kit()));
    expect(designMd(kit())).toContain("## Voice");
  });
});
