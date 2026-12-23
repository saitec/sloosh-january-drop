// The same card as words: what the agent reads, and what a terminal shows.
import { fmtLeft } from "./wallet.js";
const bar = (p, w = 16) => "█".repeat(Math.round(p * w)).padEnd(w, "░");
const spark = (v) => v.map((x) => "▁▂▃▄▅▆▇█"[Math.min(7, Math.floor((x / Math.max(...v)) * 7.99))]).join("");
const MARK = { ask: "?", work: "…", done: "✓", stop: "!", fail: "×", idle: "-" };

export function toText(c, { links = true } = {}) {
  if (c.none) return c.text;
  const out = [`${MARK[c.look]} ${c.title}${c.pill ? `  [${c.pill}]` : ""}`];
  for (const b of c.body) {
    if (b.t === "facts") for (const [k, v] of b.rows) v && out.push(`  ${k.padEnd(11)} ${v}`);
    else if (b.t === "meters") for (const m of b.items) out.push(`  ${m.name.padEnd(12)} ${m.total ? bar(Math.min(1, m.left / m.total)) + " " : ""}${fmtLeft(m.left)}${m.total ? ` of ${fmtLeft(m.total)}` : ""} left${m.note ? `. ${m.note}` : ""}`);
    else if (b.t === "progress") out.push(`  ${bar(b.p)} ${Math.round(b.p * 100)}%`);
    else if (b.t === "steps") for (const s of b.items) out.push(`  ${{ done: "✓", now: "…", ask: "?", next: " " }[s.is]} ${s.text}`);
    else if (b.t === "options") b.items.forEach((o, i) => out.push(`  ${i + 1}. ${o.label.padEnd(26)} ${o.cost} credits`));
    else if (b.t === "refs") for (const r of b.items) out.push(`  ${r.skip ? "-" : "+"} ${r.from.padEnd(16)} ${r.title}. ${r.why}`);
    else if (b.t === "menu") for (const x of b.items) out.push(`  ${x.name.padEnd(16)} ${x.sub}`);
    else if (b.t === "tabs") for (const x of b.items) { out.push("", `  ${x.name.toUpperCase()}`); out.push(...toText({ look: "done", title: "", body: x.body, acts: [] }).split("\n").slice(1)); }
    else if (b.t === "chart") out.push(`  ${b.name}: ${b.points[0]}${b.unit} to ${b.points.at(-1)}${b.unit}`, `  ${spark(b.points)}`, ...b.marks.map((m) => `  ${b.labels[m.i]}: ${m.text}`));
    else if (b.t === "wall") for (const x of b.items) out.push(`  ${x.title.padEnd(20)} ${x.sub}`);
    else if (b.t === "path") for (const [k, v, s] of b.items) out.push(`  ${k.padEnd(12)} ${v} (${s.toLowerCase()})`);
    else if (b.t === "plays") b.items.forEach(([x, t], i) => out.push(`  ${i + 1}. ${x} (${t.toLowerCase()})`));
    else if (b.t === "beats") for (const x of b.items) out.push(`  ${`${x.at}-${x.to}s`.padEnd(7)} ${x.name.padEnd(9)} ${x.text}`);
    else if (b.t === "shots") b.items.forEach((x, i) => out.push(`  ${i + 1}. ${x.title}`));
    else if (b.t === "compare") out.push(`  1. ${b.a.alt}`, `  2. ${b.b.alt}`);
    else if (b.t === "tiles") for (const x of b.items) out.push(`  ${x.title.padEnd(15)} ${x.sub}`);
    else if (b.t === "files") for (const f of b.items) out.push(`  ${typeof f.p === "string" ? "×" : f.p === 1 ? "✓" : "…"} ${f.name}${typeof f.p === "string" ? `. ${f.p}` : ""}`);
    else if (b.t === "choices") out.push(`  ${b.items.join(" / ")} ${b.unit}`);
    else if (b.t === "media" && b.pick) b.items.forEach((m, i) => out.push(`  ${i + 1}. ${m.alt}`));
    else if (b.text) out.push(`  ${b.text}`);
  }
  for (const a of c.acts) if (a.cost != null) out.push(`  ${a.label.padEnd(11)} ${a.cost} credits`);
  const w = c.wallet;
  if (w) out.push(`  ${w.used ? `Used ${Math.ceil(w.used * 10 - 1e-6) / 10}. ` : ""}${w.after != null ? `${fmtLeft(w.after)} credits left after` : `${fmtLeft(w.left)} credits left`}`);
  if (links) for (const a of c.acts) if (a.link) out.push(`  ${a.label}: ${a.link}`);
  return out.join("\n");
}

/** In a chat with no cards the yes happens in words, through create's own confirm step. */
export function askInWords(c) {
  const b = c.acts.find((a) => a.press === "approve");
  return b ? `Ask the user first. They can answer "yes" (${b.label}${b.cost ? `, ${b.cost} credits` : ""}) or "no".` : "";
}
