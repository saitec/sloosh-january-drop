import { beforeEach, describe, expect, it } from "bun:test";
import {
  BRAND_KEY,
  BRAND_SCRIPT,
  brandCss,
  contrast,
  forgetBrands,
  inkOn,
  wearKept,
  wearKit,
} from "./brand-theme";
import type { KitView } from "./contract";

type Kit = Pick<KitView, "status" | "palette" | "fonts">;
const kitOf = (hexes: string[], over: Partial<Kit> = {}): Kit => ({
  status: "ready",
  palette: hexes.map((hex) => ({ hex, name: null, group: "primary" })),
  fonts: [],
  ...over,
});
const root = document.documentElement;
const styles = () => document.querySelectorAll("#brand-look");

/** The tokens of one look. */
function tokens(css: string, look: "light" | "dark"): Record<string, string> {
  const block = css.split(`[data-theme="${look}"]{`)[1]?.split("}")[0] ?? "";
  return Object.fromEntries(
    block
      .split(";")
      .filter(Boolean)
      .map((l) => [l.slice(0, l.indexOf(":")), l.slice(l.indexOf(":") + 1)]),
  );
}

/** Every pair the app puts text on, and what it must reach. */
function reads(css: string): void {
  for (const look of ["light", "dark"] as const) {
    const t = tokens(css, look);
    const c = (a: string, b: string) => contrast(t[a] ?? "", t[b] ?? "");
    for (const g of ["--background", "--card", "--muted"]) {
      expect(c("--foreground", g)).toBeGreaterThanOrEqual(7);
      expect(c("--muted-foreground", g)).toBeGreaterThanOrEqual(4.5);
      expect(c("--brand-accent-text", g)).toBeGreaterThanOrEqual(4.5);
    }
    expect(
      c("--brand-accent", "--brand-accent-foreground"),
    ).toBeGreaterThanOrEqual(4.5);
    expect(c("--brand-accent", "--background")).toBeGreaterThanOrEqual(2);
  }
}

beforeEach(() => {
  localStorage.clear();
  forgetBrands();
});

describe("brandCss", () => {
  it("wears nothing until the kit has colours", () => {
    expect(brandCss(kitOf([]))).toBe("");
    expect(brandCss(kitOf(["#2F4A3A"], { status: "building" }))).toBe("");
    expect(brandCss(kitOf(["red", "url(x)", "#12"]))).toBe("");
  });

  it("takes a button colour from the brand's own palette, one that shows on each page", () => {
    const css = brandCss(kitOf(["#2F4A3A", "#C8643C", "#EADBC3", "#1E2422"]));
    expect(tokens(css, "light")["--brand-accent"]).toBe("#2F4A3A");
    expect(tokens(css, "dark")["--brand-accent"]).toBe("#C8643C");
  });

  it("reads for hard palettes: black, white, one yellow, greys", () => {
    for (const p of [
      ["#000000"],
      ["#FFFFFF"],
      ["#FFFF00"],
      ["#0000FF"],
      ["#777777", "#888888"],
      ["#FFFFFF", "#000000"],
    ])
      reads(brandCss(kitOf(p)));
  });

  it("reads for 2,000 made-up palettes", () => {
    let seed = 7;
    const rand = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
    for (let i = 0; i < 2000; i += 1)
      reads(
        brandCss(
          kitOf(
            Array.from(
              { length: 1 + Math.floor(rand() * 6) },
              () =>
                `#${Math.floor(rand() * 0xffffff)
                  .toString(16)
                  .padStart(6, "0")}`,
            ),
          ),
        ),
      );
  });

  it("adds the heading font only from a safe address", () => {
    const font = (fileUrl: string | null) =>
      brandCss(
        kitOf(["#2F4A3A"], {
          fonts: [{ family: "Recoleta", weight: null, size: null, fileUrl }],
        }),
      );
    expect(font("https://cdn.example.test/a.woff2")).toContain(
      'src:url("https://cdn.example.test/a.woff2")',
    );
    for (const bad of [null, "x", "http://a.test/a", "javascript:alert(1)"])
      expect(font(bad)).not.toContain("@font-face");
    expect(font('https://a.test/");}body{x:url("')).not.toContain('");}body');
  });
});

describe("wearing it", () => {
  const kit = kitOf(["#2F4A3A"]);

  it("dresses the page and keeps it for the next visit", () => {
    wearKit("a", kit);
    expect(root.dataset["brand"]).toBe("");
    expect(styles().length).toBe(1);
    // A fresh page: only what was kept, before anything loads.
    styles().forEach((s) => s.remove());
    delete root.dataset["brand"];
    new Function(BRAND_SCRIPT)();
    expect(root.dataset["brand"]).toBe("");
    expect(styles()[0]?.textContent).toBe(brandCss(kit));
  });

  it("never mixes brands", () => {
    wearKit("a", kit);
    wearKept("b");
    expect(root.dataset["brand"]).toBeUndefined();
    wearKept("a");
    expect(root.dataset["brand"]).toBe("");
  });

  it("holds its look while the brand is read again, and drops it with an empty kit", () => {
    wearKit("a", kit);
    wearKit("a", kitOf([], { status: "building" }));
    wearKit("a", kitOf([], { status: "failed" }));
    expect(root.dataset["brand"]).toBe("");
    wearKit("a", kitOf([]));
    expect(root.dataset["brand"]).toBeUndefined();
  });

  it("forgets every brand on sign-out", () => {
    wearKit("a", kit);
    forgetBrands();
    expect(root.dataset["brand"]).toBeUndefined();
    expect(localStorage.getItem(BRAND_KEY)).toBeNull();
  });

  it("survives a broken store", () => {
    localStorage.setItem(BRAND_KEY, "{");
    new Function(BRAND_SCRIPT)();
    wearKept("a");
    expect(root.dataset["brand"]).toBeUndefined();
  });
});

it("inkOn picks the ink that reads", () => {
  expect(["#FECC15", "#FFFFFF", "#FF0000"].map(inkOn)).toEqual(
    Array(3).fill("#0A0A0A"),
  );
  expect(inkOn("#2F4A3A")).toBe("#FAFAFA");
});
