// The look. A brand's own CSS goes in, colours, type and shapes come out, and every pair of colours reads.
export const clone = (v) => JSON.parse(JSON.stringify(v));
export const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

// ---- colour ----
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const hex2 = (n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, "0");
export const mix = (a, b, t) => "#" + rgb(a).map((v, i) => hex2(v + (rgb(b)[i] - v) * t)).join("").toUpperCase();
export function lightness(h) {
  const [r, g, b] = rgb(h).map((v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export const contrast = (a, b) => {
  const [x, y] = [lightness(a), lightness(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};
const NAMES = { white: "#FFFFFF", black: "#111111", red: "#D92D20", orange: "#F26B1D", yellow: "#FFCC15", green: "#1F7A4D", teal: "#0F7F7A", blue: "#1F5BFF", navy: "#1D2A44", purple: "#6B3FD4", pink: "#F2569B", brown: "#7A4B2A", grey: "#6B6B6B", gray: "#6B6B6B", beige: "#EFE6D6", cream: "#FBF5E6", coral: "#F07B5B", maroon: "#7A1F2B", gold: "#C79A2B", silver: "#C4C7CC", tomato: "#FF6347" };
export function toHex(v) {
  const s = String(v ?? "").trim().toLowerCase();
  let m;
  if ((m = s.match(/^#([0-9a-f]{3,4})$/))) return "#" + [...m[1].slice(0, 3)].map((c) => c + c).join("").toUpperCase();
  if ((m = s.match(/^#([0-9a-f]{6})([0-9a-f]{2})?$/))) return "#" + m[1].toUpperCase();
  if ((m = s.match(/^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)(?:[\s,/]+([\d.]+)(%?))?/))) return m[4] !== undefined && +m[4] === 0 ? null : "#" + [m[1], m[2], m[3]].map(hex2).join("").toUpperCase();
  if ((m = s.match(/^hsla?\(\s*([\d.]+)(?:deg)?[\s,]+([\d.]+)%[\s,]+([\d.]+)%/))) {
    const [h, S, l] = [+m[1], m[2] / 100, m[3] / 100];
    const f = (n) => { const k = (n + h / 30) % 12; return l - S * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1)); };
    return "#" + [f(0), f(8), f(4)].map((x) => hex2(x * 255)).join("").toUpperCase();
  }
  return NAMES[s] ?? null;
}
/** `h`, moved towards `to` only as far as it must to read on every ground. */
function until(h, to, want, grounds) {
  for (let t = 0; t < 1; t += 0.04) { const c = mix(h, to, t); if (grounds.every((g) => contrast(c, g) >= want)) return c; }
  return to;
}
const bestInk = (h) => (contrast(h, "#111111") >= contrast(h, "#FFFFFF") ? "#111111" : "#FFFFFF");

// ---- the kit ----
export const RAW = { page: "#FFFFFF", ink: "#222222", accent: "#777777", onAccent: "#FFFFFF", head: "", body: "", weight: 600, caps: false, track: 0, radius: 0, border: 1, dark: false, fonts: "" };
const LIMITS = { radius: [0, 40], border: [0, 6], weight: [300, 900], track: [-0.06, 0.12] };

export function cleanKit(kit) {
  const k = { ...RAW };
  for (const c of ["page", "ink", "accent"]) k[c] = toHex(kit[c]) ?? RAW[c];
  k.onAccent = toHex(kit.onAccent) ?? bestInk(k.accent);
  for (const [n, [lo, hi]] of Object.entries(LIMITS)) if (Number.isFinite(+kit[n])) k[n] = Math.min(hi, Math.max(lo, +kit[n]));
  for (const f of ["head", "body"]) k[f] = String(kit[f] ?? "").replace(/[^\p{L}\p{N} _-]/gu, "").trim().slice(0, 60);
  k.caps = !!kit.caps; k.dark = !!kit.dark;
  k.fonts = /^https:\/\/fonts\.googleapis\.com\/css2?\?[\w=&:;@.,+%|-]+$/.test(kit.fonts ?? "") ? kit.fonts : "";
  return k;
}

/** The kit as CSS values. Every text colour is moved until it reads (4.6 to 1) on every ground it sits on. */
export function tokens(kit) {
  const k = cleanKit(kit);
  let { page, ink } = k;
  if (k.dark !== lightness(page) < 0.18) [page, ink] = k.dark ? [mix(ink, "#0B0B0B", lightness(ink) > 0.1 ? 0.85 : 0.35), mix(page, "#FFFFFF", 0.4)] : [mix(ink, "#FFFFFF", 0.6), mix(page, "#000000", 0.5)];
  // A middling grey page takes neither black nor white well, so it moves a little first.
  page = until(page, bestInk(page) === "#111111" ? "#FFFFFF" : "#000000", 4.7, [bestInk(page)]);
  ink = until(ink, bestInk(page), 7, [page]);
  const up = (t) => mix(page, ink, t);
  // On a middling page the panels step away from the ink, so words on them still read.
  const away = bestInk(page) === "#111111" ? "#FFFFFF" : "#000000", panel = (c) => (contrast(ink, c) >= 4.6 ? c : mix(page, away, 0.2));
  const card = panel(k.dark ? up(0.07) : mix(page, "#FFFFFF", 0.7)), soft = panel(up(0.07));
  const grounds = [page, card, soft];
  // A brand's button keeps its own two colours when they read; if not, the letters give way first.
  const accent = k.accent;
  let face = contrast(accent, page) >= 1.6 ? accent : until(accent, ink, 1.6, [page]);
  const on = contrast(k.onAccent, face) >= 4.5 ? k.onAccent : bestInk(face);
  face = until(face, on === "#111111" ? "#FFFFFF" : "#000000", 4.5, [on]); // a middling grey takes neither ink well
  const stack = (f) => (f ? `"${f}",` : "") + "system-ui,-apple-system,'Segoe UI',sans-serif";
  return {
    "--page": page, "--ink": ink, "--card": card, "--soft": soft, "--lift": k.dark ? panel(up(0.2)) : contrast(card, soft) > 1.03 ? card : panel(up(0.14)), "--line": up(0.16), "--quiet": until(up(0.6), ink, 4.6, grounds),
    "--accent": face, "--on-accent": on, "--mark": until(face, ink, 3, [card, page]), "--mark-dark": until(face, page, 3, [ink]), "--accent-ink": until(face, ink, 4.6, grounds),
    "--head": stack(k.head || k.body), "--body": stack(k.body), "--hw": k.weight, "--caps": k.caps ? "uppercase" : "none", "--track": k.track + "em",
    "--good": until("#1F8A4C", ink, 4.6, grounds), "--bad": until("#CF3A2B", ink, 4.6, grounds),
    // Corners sit on the 8px grid like everything else.
    "--r": Math.round(k.radius / 8) * 8 + "px", "--r-s": Math.min(Math.round(k.radius / 8) * 8, 8) + "px", "--b": k.border + "px",
  };
}
export const styleOf = (kit) => Object.entries(tokens(kit)).map(([k, v]) => `${k}:${v}`).join(";");

/** Rules out of plain CSS, or out of a page's <style> tags. @media and friends are left out: the wide, plain look counts. */
function rulesOf(text) {
  let css = String(text ?? "").slice(0, 400000);
  if (/<[a-z!]/i.test(css)) css = [...css.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)].map((m) => m[1]).join("\n") + "\n" + [...css.matchAll(/<(body|h1|h2|button)[^>]*\sstyle="([^"]*)"/gi)].map((m) => `${m[1]}{${m[2]}}`).join("\n");
  css = css.replace(/\/\*[\s\S]*?\*\//g, "").replace(/@(import|charset)\s*(?:url\([^)]*\)|"[^"]*"|'[^']*')?[^;{]*;/g, "");
  const out = [];
  let i = 0;
  while (i < css.length) {
    const open = css.indexOf("{", i);
    if (open < 0) break;
    let depth = 1, j = open + 1;
    while (j < css.length && depth) { if (css[j] === "{") depth++; else if (css[j] === "}") depth--; j++; }
    const sel = css.slice(i, open).trim(), body = css.slice(open + 1, j - 1);
    if (/^@layer/.test(sel)) out.push(...rulesOf(body)); // Tailwind keeps everything in layers
    else if (!sel.startsWith("@")) {
      const d = {};
      for (const part of body.split(/;(?![^(]*\))/)) { const c = part.indexOf(":"); if (c > 0) d[part.slice(0, c).trim().toLowerCase().replace(/^--.*/, (x) => x)] = part.slice(c + 1).replace(/!important/, "").trim(); }
      out.push({ sel, d });
    }
    i = j;
  }
  return out;
}

const COLOUR = /#[0-9a-f]{3,8}\b|(?:rgb|hsl)a?\([^)]*\)/gi;
/** A kit from a brand's own HTML or CSS. */
export function readCss(text) {
  const rules = rulesOf(text), vars = {};
  for (const { d } of rules) for (const [k, v] of Object.entries(d)) if (k.startsWith("--") && !(k in vars)) vars[k] = v;
  const val = (v, n = 0) => (v && n < 8 && v.includes("var(") ? val(v.replace(/var\(\s*(--[\w-]+)\s*(?:,([^()]*))?\)/g, (_, k, f) => vars[k] ?? f ?? ""), n + 1) : v);
  const pick = (re, ...props) => { let hit = null; for (const { sel, d } of rules) if (sel.split(",").some((s) => re.test(s.trim()))) for (const p of props) if (d[p]) hit = val(d[p]); return hit; };
  const colourIn = (v) => { const m = (v ?? "").match(COLOUR); return m ? toHex(m[0]) : toHex((v ?? "").split(/\s+/)[0]); };
  const family = (v) => (v ?? "").split(",")[0].replace(/["']/g, "").trim();
  const px = (v) => { const m = (v ?? "").match(/([\d.]+)(px|rem|em|%)?/); return m ? Math.min(40, m[1] * (m[2] === "rem" || m[2] === "em" ? 16 : m[2] === "%" ? 0.8 : 1)) : null; };
  const ROOT = /^(html|body|:root|html body)$/i, H = /^(h1|h2|\.h1|\.hero h1|\.(?:hero__)?title|\.heading)$/i;
  const BTN = /(^|[\s.])(button|btn|cta|button--primary|btn-primary|add-to-cart)$|\[type=["']?submit/i, CARD = /card|product|tile|panel/i;
  const kit = { ...RAW };
  const take = (name, v) => { if (v !== null && v !== undefined && v !== "" && !Number.isNaN(v)) kit[name] = v; };
  take("page", colourIn(pick(ROOT, "background", "background-color")));
  take("ink", colourIn(pick(ROOT, "color")));
  const generic = /^(inherit|initial|sans-serif|serif|system-ui|-apple-system|monospace)$/i;
  for (const [n, re] of [["body", ROOT], ["head", H]]) { const f = family(pick(re, "font-family")); if (f && !generic.test(f)) take(n, f); }
  if (!kit.head) kit.head = kit.body;
  const w = pick(H, "font-weight"); take("weight", w === "bold" ? 700 : w === "normal" ? 400 : w ? +w : null);
  take("caps", /uppercase/.test(pick(H, "text-transform") ?? "") || null);
  const ls = (pick(H, "letter-spacing") ?? "").match(/(-?[\d.]+)em/); take("track", ls ? +ls[1] : null);
  const btn = colourIn(pick(BTN, "background", "background-color"));
  // Without a button rule, the most used colourful colour stands in.
  const count = {};
  for (const { d } of rules) for (const v of Object.values(d)) for (const m of v.match(COLOUR) ?? []) { const h = toHex(m); if (h) count[h] = (count[h] ?? 0) + 1; }
  const vivid = Object.keys(count).filter((h) => { const c = rgb(h); return Math.max(...c) - Math.min(...c) > 40; }).sort((a, b) => count[b] - count[a]);
  take("accent", btn ?? vivid[0] ?? kit.ink);
  take("onAccent", btn ? colourIn(pick(BTN, "color")) : bestInk(kit.accent));
  take("radius", px(pick(CARD, "border-radius") ?? pick(BTN, "border-radius")));
  const bd = pick(CARD, "border") ?? pick(BTN, "border"); take("border", bd ? (/none|^0/.test(bd) ? 0 : px(bd)) : null);
  kit.dark = lightness(kit.page) < 0.18;
  const link = String(text ?? "").replace(/&amp;/g, "&").match(/https:\/\/fonts\.googleapis\.com\/css2?\?[^"'\s)]+/); if (link) kit.fonts = link[0];
  return cleanKit(kit);
}

/** Extra CSS for the shell. It may restyle, never load a file or cover the page. */
export function cleanCss(css) {
  const c = String(css ?? "").slice(0, 8000).replace(/\/\*[\s\S]*?\*\//g, "");
  if (/[<\\]|@import|@font-face|url\s*\(|image-set|expression|position\s*:\s*fixed/i.test(c)) throw new Error("Extra CSS cannot load files or cover the page.");
  let d = 0;
  for (const ch of c) { if (ch === "{") d++; if (ch === "}" && --d < 0) break; }
  if (d) throw new Error("That CSS has a missing bracket.");
  return c.trim();
}
