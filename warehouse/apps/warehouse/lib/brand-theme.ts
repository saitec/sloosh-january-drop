import type { KitView } from "./contract";
import { coloursOf, facesOf } from "./design-md";

// The Warehouse wears the brand. Once GET /kit has a brand's colours, they replace Sloosh's own
// tokens, in light and in dark, and its heading font replaces ours. Until then it is plain Sloosh.
// The result is kept in this browser per brand, so BRAND_SCRIPT puts it on before the first paint
// the next time. Only colours checked by coloursOf get into the CSS, and every text colour is
// moved until it reads (4.6:1) on every ground it sits on.

export type Rgb = readonly [number, number, number];

const WHITE = "#FAFAFA";
const INK = "#0A0A0A";
/** What text needs, a hair over WCAG AA. */
const TEXT = 4.6;
/** What a button's face needs against the page to be seen as one. */
const FACE = 2.2;

const rgb = (hex: string): Rgb => {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

/** `a` moved towards `b`: 0 is a, 1 is b. */
export function mix(a: string, b: string, t: number): string {
  const [x, y] = [rgb(a), rgb(b)];
  const at = (i: 0 | 1 | 2): string =>
    Math.round(x[i] + (y[i] - x[i]) * t)
      .toString(16)
      .padStart(2, "0");
  return `#${at(0)}${at(1)}${at(2)}`.toUpperCase();
}

/** How light a colour is, 0 to 1 (WCAG relative luminance). */
export function lightness(hex: string): number {
  const [r, g, b] = rgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as unknown as Rgb;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a: string, b: string): number {
  const [x, y] = [lightness(a), lightness(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

/** Black or white, whichever reads better on this colour. */
export const inkOn = (hex: string): typeof INK | typeof WHITE =>
  contrast(hex, INK) >= contrast(hex, WHITE) ? INK : WHITE;

/** How far from grey, 0 to 1. */
const colourful = (hex: string): number => {
  const c = rgb(hex);
  return (Math.max(...c) - Math.min(...c)) / 255;
};

/** `hex`, moved towards `to` only as far as it must to reach `want` on every ground. */
function until(
  hex: string,
  to: string,
  want: number,
  grounds: readonly string[],
): string {
  for (let t = 0; t < 1; t += 0.04) {
    const c = mix(hex, to, t);
    if (grounds.every((g) => contrast(c, g) >= want)) return c;
  }
  return to;
}

type Look = "light" | "dark";
type Tokens = Record<`--${string}`, string>;

/** The brand's own colour for buttons: a real one from its palette that shows on this page. */
function accentOf(hexes: readonly string[], page: string, ink: string): string {
  const seen = hexes.filter((h) => contrast(h, page) >= FACE);
  return (
    seen.find((h) => colourful(h) > 0.08) ??
    seen[0] ??
    until(hexes[0] ?? ink, ink, FACE, [page])
  );
}

function tokensOf(hexes: readonly string[], look: Look): Tokens {
  const dark = look === "dark";
  const [base, ink] = dark ? [INK, WHITE] : [WHITE, INK];
  // The page takes the brand's own near-black or near-white when it has one, else a breath of its
  // first colour.
  const near = hexes.find((h) =>
    dark ? lightness(h) < 0.03 : lightness(h) > 0.8 && h !== "#FFFFFF",
  );
  const page = near
    ? mix(base, near, 0.6)
    : mix(base, hexes[0] ?? base, dark ? 0.1 : 0.04);
  const up = (t: number): string => mix(page, ink, t);
  const [card, muted, strong, line] = dark
    ? [up(0.06), up(0.12), up(0.24), up(0.12)]
    : [mix(page, "#FFFFFF", 0.6), up(0.07), up(0.16), up(0.14)];
  const grounds = [page, card, muted];
  const quiet = until(up(0.5), ink, TEXT, grounds);
  const own = accentOf(hexes, page, ink);
  const on = inkOn(own);
  // A middling grey takes neither ink well, so it gives a shade.
  const accent = until(own, on === INK ? "#FFFFFF" : "#000000", TEXT, [on]);
  // A keycap's lower edge is its own colour, darker; near-black has to go lighter to show.
  const edge =
    lightness(accent) < 0.02
      ? mix(accent, "#FFFFFF", 0.3)
      : mix(accent, "#000000", 0.35);
  const text = until(accent, ink, TEXT, grounds);
  return {
    "--background": page,
    "--foreground": ink,
    "--foreground-subtle": up(0.86),
    "--card": card,
    "--card-foreground": ink,
    "--popover": card,
    "--popover-foreground": ink,
    "--muted": muted,
    "--muted-foreground": quiet,
    "--secondary": muted,
    "--secondary-foreground": ink,
    "--accent": strong,
    "--accent-foreground": ink,
    "--border": line,
    "--border-strong": up(0.24),
    "--brand-accent": accent,
    "--brand-accent-foreground": on,
    "--brand-accent-hover": mix(accent, on, 0.1),
    "--brand-accent-edge": edge,
    "--brand-accent-surface": mix(page, accent, 0.18),
    "--brand-accent-text": text,
    "--brand-accent-border": mix(page, accent, 0.45),
    "--ring": ink,
    "--picked-ring": text,
    "--shadow-lip": `inset 0 -2px 0 0 ${edge}`,
    "--shadow-lip-lg": `inset 0 -4px 0 0 ${edge}`,
  };
}

/** The brand's heading font, when the kit has its file. */
function faceCss(kit: Pick<KitView, "fonts">): { face: string; stack: string } {
  const none = { face: "", stack: "" };
  const i = kit.fonts.findIndex((f) => (f.family ?? "").trim());
  const family = facesOf(kit)[0]?.family;
  const file = kit.fonts[i]?.fileUrl;
  if (!family || !file) return none;
  let url: URL;
  try {
    url = new URL(file, "https://none.invalid");
  } catch {
    return none;
  }
  const local = url.hostname === "none.invalid";
  if (url.protocol !== "https:" || (local && !file.startsWith("/")))
    return none;
  const src = (local ? url.pathname : url.href).replace(
    /["'\\()\s]/g,
    encodeURIComponent,
  );
  // "fallback" swaps it in within three seconds or leaves it, so a slow font never moves a page
  // someone is reading.
  return {
    face: `@font-face{font-family:"Brand";src:url("${src}");font-weight:100 900;font-display:fallback}`,
    stack: `--font-display:"Brand","Outfit Variable",system-ui,sans-serif;`,
  };
}

/** The brand as CSS over Sloosh's tokens, or "" while there is nothing to wear. */
export function brandCss(
  kit: Pick<KitView, "status" | "palette" | "fonts">,
): string {
  const order = { primary: 0, secondary: 1, other: 2 } as const;
  const hexes = coloursOf({
    palette: [...kit.palette].sort((a, b) => order[a.group] - order[b.group]),
  }).map((c) => c.hex);
  if (kit.status !== "ready" || hexes.length === 0) return "";
  const { face, stack } = faceCss(kit);
  const block = (look: Look): string =>
    `html[data-brand][data-theme="${look}"]{${stack}${Object.entries(
      tokensOf(hexes, look),
    )
      .map(([k, v]) => `${k}:${v};`)
      .join("")}}`;
  return face + block("light") + block("dark");
}

// ---- kept in this browser ----

export const BRAND_KEY = "wh-brand";
const STYLE_ID = "brand-look";
/** The most brands remembered. */
const KEEP = 8;

interface Kept {
  /** The brand that was open last. */
  last: string;
  /** Each brand's CSS, the newest last. */
  css: Record<string, string>;
}

function kept(): Kept {
  try {
    const v: unknown = JSON.parse(localStorage.getItem(BRAND_KEY) ?? "");
    if (v && typeof v === "object" && "css" in v && "last" in v)
      return v as Kept;
  } catch {
    // Nothing kept, or not ours.
  }
  return { last: "", css: {} };
}

function keep(v: Kept): void {
  try {
    localStorage.setItem(BRAND_KEY, JSON.stringify(v));
  } catch {
    // Private mode or full: the look still applies to this page.
  }
}

function wear(css: string): void {
  const root = document.documentElement;
  const old = document.getElementById(STYLE_ID);
  if ((old?.textContent ?? "") === css) return;
  // The page eases into its new colours instead of flashing.
  root.classList.add("is-dressing");
  setTimeout(() => root.classList.remove("is-dressing"), 600);
  old?.remove();
  delete root.dataset["brand"];
  if (!css) return;
  const el = document.createElement("style");
  el.id = STYLE_ID;
  el.textContent = css;
  document.head.append(el);
  root.dataset["brand"] = "";
}

/** The brand `ws` is open and its kit is not here yet: wear what this browser kept for it. */
export function wearKept(ws: string): void {
  const all = kept();
  if (all.last !== ws) keep({ ...all, last: ws });
  wear(all.css[ws] ?? "");
}

/** The kit of `ws` is here: wear it, and keep it for next time. A read under way, or one that failed, changes nothing. */
export function wearKit(
  ws: string,
  kit: Pick<KitView, "status" | "palette" | "fonts">,
): void {
  if (kit.status === "building" || kit.status === "failed") return;
  const css = brandCss(kit);
  const { [ws]: _, ...rest } = kept().css;
  const others = Object.entries(rest).slice(1 - KEEP);
  keep({
    last: ws,
    css: Object.fromEntries(css ? [...others, [ws, css]] : others),
  });
  wear(css);
}

/** Signed out, or someone else signed in: back to plain Sloosh. */
export function forgetBrands(): void {
  try {
    localStorage.removeItem(BRAND_KEY);
  } catch {
    // Nothing was kept.
  }
  wear("");
}

/**
 * Runs in <head> before the first paint, so a returning brand opens in its own look. A constant;
 * the CSS it adds is only ever written by wearKit.
 */
export const BRAND_SCRIPT = `(function(){try{var k=JSON.parse(localStorage.getItem("${BRAND_KEY}")),c=k&&k.css[k.last];if(!c||/^\\/(signin|sign-up|setup)/.test(location.pathname))return;var s=document.createElement("style");s.id="${STYLE_ID}";s.textContent=c;document.head.appendChild(s);document.documentElement.dataset.brand=""}catch(e){}})();`;
