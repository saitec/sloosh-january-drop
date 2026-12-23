// The rules of a shell. No page, no network.
// A shell is one JSON object: the brand's look, its skills, the outcome, the company and the work.
// `set` keeps every other choice a person makes on a screen: a post moved to Friday, a picture that won, a question that was answered.
// Each piece of work is always someone's turn: "brand", "studio", or nobody's because it is "done".
import { clone, cleanKit, cleanCss, readCss } from "./theme.js";
import { BRANDS, OUTCOMES, STUDIOS, KIT, OWNERS } from "../app/data.js";
import { sample, scenes, best, worst } from "../app/samples.js";

const text = (v, max) => String(v ?? "").replace(/\s+/g, " ").trim().slice(0, max);
export const nameOf = (a) => (a.brand === "own" ? text(a.name, 40) || "Your brand" : BRANDS[a.brand].name);
export const shortOf = (name) => (name.length <= 13 ? name : name.split(" ")[0]);

/** The two people on a shell. A name somebody typed wins over the draft one. */
export const ownersOf = (a, studio) => ({ brand: text(a.owners.brand, 40), studio: text(a.team?.[studio] ?? OWNERS[studio], 40) });

/** A shell from the setup answers. Work and edits so far stay, unless the brand, its CSS or the outcome changed. */
export function make(a, was) {
  const o = OUTCOMES[a.outcome], key = BRANDS[a.brand] ? a.brand : "northwind", name = nameOf(a);
  const same = was?.from.brand === a.brand && was.from.outcome === a.outcome;
  const fresh = same ? was : clone(sample(a.outcome, key, BRANDS[key], o.why));
  return {
    name, short: shortOf(name), studio: o.studio,
    kit: same && was.from.css === a.css ? was.kit : readCss(a.css),
    css: same ? was.css : "",
    words: same ? was.words : { title: o.title, approve: "Approve", back: "Send back" },
    use: Object.keys(KIT).filter((k) => a.use[k]),
    owners: ownersOf(a, o.studio),
    rules: same ? was.rules : [...new Set([...o.rules, ...fresh.work.flatMap((w) => w.talk).flatMap((m) => m.rule ?? [])])],
    batches: fresh.batches ?? [], work: fresh.work, set: same ? was.set : {},
    from: { brand: a.brand, outcome: a.outcome, css: a.css },
  };
}

/** What the company's own screens show for this brand. */
export const extra = (s) => { const key = BRANDS[s.from.brand] ? s.from.brand : "northwind"; return sample(s.from.outcome, key, BRANDS[key], OUTCOMES[s.from.outcome].why); };
/** Keep one choice. Leaving out the value takes it back. */
export function keep(shell, key, value) { const s = clone(shell); if (value === undefined) delete s.set[key]; else s.set[key] = value; return s; }

/** What a person does to one piece, or to many at once. Gives a new shell; the old one is never touched. */
export function act(shell, { do: what, id, ids = [id], by, text: said, why = [], how, at, shot }) {
  const s = clone(shell), all = ids.map((x) => s.work.find((w) => w.id === x)), t = text(said, 600);
  if (!all.length || all.some((w) => !w)) throw new Error("Pick something first.");
  if (what !== "say" && all.some((w) => w.turn !== by || (what === "share") !== (by === "studio"))) throw new Error("It is not your turn on this one.");
  if (what === "say" && !t) throw new Error("Write something first.");
  if (what === "back" && !t && !why.length) throw new Error("Say what should change.");
  const teaches = OUTCOMES[s.from.outcome].why, rule = what === "back" && s.use.includes("teach") ? (why.length ? why.map((k) => teaches[k]).filter(Boolean) : [t]) : [];
  for (const r of rule) if (!s.rules.includes(r)) s.rules.push(r);
  for (const w of all) {
    const say = (kind, extra = {}) => w.talk.push({ by, kind, v: w.v, ...(t ? { text: t } : {}), ...extra });
    switch (what) {
      case "say": say("say"); break;
      case "approve": say("yes"); w.turn = "done"; break;
      case "back": say("back", { ...(why.length ? { why } : {}), ...(rule.length ? { rule } : {}), ...(at ? { at, shot } : {}) }); w.turn = "studio"; w.due = 2; break;
      case "share": if (w.shared) w.v += 1; say("share", w.shared && how ? { how } : {}); w.shared = true; w.turn = "brand"; w.due = 1; break;
      default: throw new Error("Unknown action.");
    }
  }
  return s;
}

/** Something new for the company to make, asked for from a result or an idea. */
export function ask(shell, { id, title, image, text: said, by, page, day, n = 1 }) {
  const s = clone(shell), had = s.work.filter((w) => w.from === id).length;
  for (let i = 1; i <= n; i++) s.work.push({ id: `${id}-${had + i}`, from: id, title: n > 1 ? `${title} ${had + i + 1}` : title, ...(image ? { image } : {}), ...(page ? { page, day } : {}), ...(s.batches[1] ? { batch: s.batches[1].id } : {}), v: 1, turn: "studio", due: 3, shared: false, talk: [{ by, kind: "say", v: 1, text: said }] });
  return s;
}
/** What to try after an ad: keep the scene that holds people, change the one that loses them. */
export function nextOf(ad, usual) { const all = scenes(ad, usual); return { keep: best(all), change: worst(all) }; }

/** The rules, and how often each one was asked for. */
export const learned = (s) => s.rules.map((rule) => ({ rule, times: s.work.flatMap((w) => w.talk).filter((m) => m.rule?.includes(rule)).length }));
/** Of the pieces somebody has decided on, how many were right the first time. Oldest batch first. */
export const rightFirst = (s) => [...s.batches].reverse().map((b) => {
  const sent = (w) => w.talk.some((m) => m.kind === "back"), seen = s.work.filter((w) => w.batch === b.id && (w.turn === "done" || sent(w)));
  return { name: b.name, of: seen.length, right: seen.filter((w) => !sent(w)).length };
}).filter((b) => b.of);

export const inTurn = (s, turn) => s.work.filter((w) => w.turn === turn && !w.live).sort((a, b) => a.due - b.due);
/** The pieces next to this one: waiting for the same side, in the same batch. */
export const beside = (s, w) => inTurn(s, w.turn).filter((x) => x.batch === w.batch && !x.live);
export const isLate = (w) => w.turn !== "done" && w.due < 0;
export const dueText = (w) => (w.turn === "done" ? "Approved" : w.due < 0 ? `${-w.due} ${w.due === -1 ? "day" : "days"} late` : w.due === 0 ? "Due today" : w.due === 1 ? "Due tomorrow" : `Due in ${w.due} days`);
/** What to look at next: this side's oldest turn, then the other side's, then what is done. */
export const firstOf = (s, side = "brand") => (inTurn(s, side)[0] ?? inTurn(s, side === "brand" ? "studio" : "brand")[0] ?? s.work[0]).id;

/** The call, written down. Counted from the work, so it always agrees with the screen. */
export function callNotes(s) {
  const studio = STUDIOS[s.studio].name, who = { brand: s.owners.brand || s.short, studio: s.owners.studio || studio, done: "Done" };
  if (s.batches.length) return [`${s.words.title}. ${s.name} and ${studio}.`, ...s.batches.map((b) => { const n = (k) => s.work.filter((w) => w.batch === b.id && w.turn === k).length; return `- ${b.name}: ${n("brand")} with ${who.brand}, ${n("studio")} with ${who.studio}, ${n("done")} done`; })].join("\n");
  return [`${s.words.title}. ${s.name} and ${studio}.`, ...["brand", "studio", "done"].filter((k) => inTurn(s, k).length).map((k) => `\n${who[k]}\n${inTurn(s, k).map((w) => `- ${w.title}${k === "done" ? "" : `: ${dueText(w).toLowerCase()}`}`).join("\n")}`)].join("\n");
}

/** What Claude, or a pasted answer, may change. Everything is checked; anything else is ignored. */
export const editable = ({ kit, words, css }) => ({ kit, words, css });
export function change(shell, given) {
  if (!given || typeof given !== "object" || Array.isArray(given)) throw new Error("That is not a shell.");
  const s = clone(shell);
  if (given.kit && typeof given.kit === "object") s.kit = cleanKit({ ...s.kit, ...given.kit });
  for (const k of Object.keys(s.words)) s.words[k] = text(given.words?.[k], k === "title" ? 60 : 22) || s.words[k];
  if (typeof given.css === "string") s.css = cleanCss(given.css);
  return s;
}
