import { FLOWS, WHO, LOOKS } from "../core/machine.js";
import { card, cards, DEMO, PEOPLE, WHO_SHOWS, JOBS } from "../core/cards.js";
import { INLINE, PLUS_JOBS } from "../core/plus.js";
import { findsFor } from "../core/taste.js";
import { promptWords, toPrompt } from "../core/ask.js";
import { Harness } from "../core/harness.js";
import { render } from "../core/render.js";
import { wire, inside } from "../core/live.js";
import { toText } from "../core/text.js";
import { fmtLeft } from "../core/wallet.js";
import { drawMap } from "./map.js";
import { HOSTS, styleOf } from "./hosts.js";

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const st = { person: "max", host: "claude", mode: "dark", log: [], h: null, step: 0, asking: null, timers: [] };
const EPISODE = { ...PLUS_JOBS.episode, ask: "Make the clips" }, RESEARCH = { ...PLUS_JOBS.research, ask: "Research Fernway" }, AD = { ...PLUS_JOBS.ad, ask: "Break down this ad" };
const demoCard = (id) => card(id, DEMO[WHO_SHOWS[id] ?? "max"](), { job: ["ask", "board"].includes(id) ? JOBS.video : JOBS.images });

/* ---------- live chat ---------- */
// [words, kind to look for, what to make]. No kind means there is nothing to look for first.
const ASKS = [
  ["Make a 10 second video", "video", JOBS.video, /video|film|reel/i], ["Make 4 product images", "image", JOBS.images, /image|photo|picture|poster|shot/i],
  ["How does Fernway grow?", null, RESEARCH, /grow|research|rival|teardown/i], ["Why does this ad work?", null, AD, /\bads?\b/i],
  ["Make a short drama", "episode", EPISODE, /drama|series|episode|story|clips/i], ["How many credits do I have?", null, "account", /credit|left|balance/i],
];
const ROAD = [["You ask", "In your own words"], ["It looks", "Five places, always"], ["It shows", "What it takes, and leaves"], ["It asks", "Above the prompt box"], ["It makes", "And remembers what you liked"]];
const LINE = { ask: "This one needs your OK.", done: "Ready. Want me to keep this look for next time?", partial: "Three landed. The fourth was free.", blocked: "That won't go through yet.", stopped: "Stopped.", declined: "Okay, leaving it.", failed: "That failed. It cost you nothing." };
const canAsk = () => st.host !== "older";
const later = (f, ms) => st.timers.push(setTimeout(f, ms));

function reset(first = 0) { st.timers.forEach(clearTimeout); st.timers = []; st.h = new Harness(DEMO[st.person](), { rate: 1.4 }); st.log = []; st.asking = null; send(first); }
function route(words) { return Math.max(0, ASKS.findIndex((a) => a[3].test(words)) === -1 ? 1 : ASKS.findIndex((a) => a[3].test(words))); }
function send(i, words) {
  const [text, kind, want] = ASKS[i];
  st.timers.forEach(clearTimeout); st.timers = []; st.asking = null; st.step = 0; for (const e of st.log) { e.want = null; if (e.r?.state === "look") e.old = true; } // a new ask drops the old one
  st.log = st.log.slice(-2); st.log.push({ you: words ?? text });
  if (want === "account") { push(st.h.account()); st.step = -1; return chat(true); }
  if (!kind) { chat(true); return later(() => begin(want), 500); }
  st.step = 1; push(st.h.look(kind, text)); st.log.at(-1).want = want; chat(true);
}
/** The tool call. If it needs a yes, the app asks above its own prompt box. */
function begin(want, taste) {
  const r = typeof want === "function" ? want() : st.h.create(want, taste), p = ["ask", "blocked", "rule"].includes(r.state) && st.h.prompt(r.job);
  if (p && canAsk()) { st.asking = { r, p, on: 0 }; st.step = 3; return chat(true); }
  push(r); st.step = r.state === "making" ? 4 : 3; chat(true);
}
function answer(yes) {
  const { r, on, p } = st.asking; st.asking = null;
  const n = yes ? st.h.accept(r.job, p.options[on]?.id) : st.h.press("decline", r.job);
  st.step = n.state === "making" ? 4 : -1; push(n); chat(true);
}
function push(r) { for (const e of st.log) if (e.r && r.job && e.r.job === r.job) e.old = true; st.log.push({ r, now: { on: 0 } }); }
const low = (s) => s[0].toLowerCase() + s.slice(1);
function lineFor({ r }) {
  if (r.state === "board") { const f = findsFor(st.h.jobs.get(r.job).kind); return `Taking: ${low(f.take)}. Leaving: ${low(f.leave)}.`; }
  return LINE[r.state] ?? "";
}
const show = (c, now, term) => term ? `<pre>${esc(toText(c))}</pre>` : render(c, { now });
function chat(jump) {
  const box = $("#chat"), term = st.host === "terminal", t = $("#thread");
  box.className = `chat is-${st.host}`; box.style.cssText = styleOf(st.host, st.mode); box.style.colorScheme = term ? "dark" : st.mode;
  const x = $$(".sc-tiles", t).map((e) => e.scrollLeft);
  t.innerHTML = st.log.map((e, i) => e.you ? `<p class="you">${esc(e.you)}</p>` : `<div class="turn ${e.old ? "is-old" : ""}" data-i="${i}">${show(e.r.card, e.now, term)}${e.old || !lineFor(e) ? "" : `<p class="agent">${esc(lineFor(e))}</p>`}</div>`).join("") + (st.asking ? `<p class="wait">Waiting for you</p>` : "");
  $$(".sc-tiles", t).forEach((e, i) => (e.scrollLeft = x[i] ?? 0));
  const a = st.asking;
  $("#form").innerHTML = a ? askForm(a.p, a.on) : "";
  if (jump) { const last = t.querySelector(".turn:last-of-type"); t.scrollTop = last && last.offsetHeight > t.clientHeight - 60 ? last.offsetTop - t.offsetTop - 14 : t.scrollHeight; }
  $("#road").innerHTML = ROAD.map(([n, s], i) => `<li class="${i === st.step ? "is-now" : i < st.step ? "is-done" : ""}"${i === st.step ? ' aria-current="step"' : ""}><i>${i + 1}</i><span><b>${n}</b><small>${s}</small></span></li>`).join("");
  $("#purse").innerHTML = `<b>${fmtLeft(st.h.a.left)}</b> credits left`;
}
/** Drawn in the chat app's own style on purpose: Sloosh only sends the words. */
const askForm = (p, on) => `<div class="ask" role="group" aria-label="Sloosh is asking"><p>${esc(promptWords(p))}</p>${p.options.length > 1 ? `<div>${p.options.map((o, i) => `<button type="button" data-opt="${i}" aria-pressed="${i === on}"><i></i>${esc(o.label)}</button>`).join("")}</div>` : ""}<footer><button type="button" data-no>${esc(p.no)}</button><button type="button" data-yes class="go">${esc(p.yes)}</button></footer></div>`;
$("#form").addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b || !st.asking) return; if (b.dataset.opt != null) { st.asking.on = +b.dataset.opt; chat(); return $(`#form [data-opt="${st.asking.on}"]`).focus(); } answer(b.dataset.yes != null); });
$("#type").addEventListener("submit", (e) => { e.preventDefault(); const v = $("#words").value.trim(); if (!v) return; $("#words").value = ""; send(route(v), v); });

function press(e, act) {
  const { r, now } = e, a = st.h.a;
  if (act.link) {
    if (act.link === a.urls.credits || act.link === a.urls.plans) { a.left += 100; const s = a.sources.find((x) => x.id === "extra"); s ? (s.left += 100) : a.sources.push({ id: "extra", total: null, left: 100 }); toast("Opens Sloosh. Demo adds 100 credits."); push(st.h.account()); return chat(true); }
    return toast("Opens Sloosh");
  }
  if (act.mode) { e.back = r.card; e.r = { ...r, card: card("gallery", a, { job: st.h.jobs.get(r.job) }) }; return chat(); }
  if (act.copy) { navigator.clipboard?.writeText(act.copy).catch(() => {}); return toast("Copied"); }
  if (act.save) return toast("The app asks where to save it");
  if (act.say) {
    if (act.say.startsWith("Use take")) { if (e.back) e.r = { ...r, card: e.back }; st.log.push({ you: `Use take ${now.on + 1}` }); return begin(() => st.h.rule("Wet leaves, low sun, bottle in front")); }
    return say(act.say);
  }
  if (!r.job) { if (act.press === "home") push(st.h.home()); return chat(true); }
  const n = st.h.press(act.press, r.job, r.pass, now.on);
  if (n.job === r.job) e.r = n; else { e.old = true; push(n); } st.step = n.state === "making" ? 4 : st.step; chat(n.job !== r.job);
}
const say = (words) => send(route(words), words);
$("#thread").addEventListener("click", (ev) => {
  const b = ev.target.closest("button"); if (!b) return; const e = st.log[+b.closest(".turn").dataset.i], d = b.dataset;
  if (inside(b, e.now, () => chat())) return;
  if (d.credits != null) { push(st.h.account()); return chat(true); }
  if (d.open != null) { e.now.on = +d.open; return press(e, { mode: 1 }); }
  if (d.say) return say(d.say);
  if (d.act != null) press(e, e.r.card.acts[+d.act]);
});
setInterval(() => { // each card follows its own run
  let moved = false, ended = false;
  for (const e of st.log) if (["making", "look"].includes(e.r?.state) && !e.old) {
    e.r = st.h.refresh(e.r.job); moved = true;
    if (e.r.state === "board") { ended = true; st.step = 2; if (e.want) later(() => begin(e.want, e.r.job), 1600); } else if (e.r.state !== "look" && e.r.state !== "making") ended = true;
  }
  if (moved && !document.hidden) chat(ended);
}, 450);
$("#asks").innerHTML = ASKS.map(([t], i) => `<button data-ask="${i}">${t}</button>`).join("");
$("#asks").addEventListener("click", (e) => { const b = e.target.closest("[data-ask]"); if (b) send(+b.dataset.ask); });
const seg = (id, items, key, after) => {
  const el = $(id), draw = () => el.innerHTML = items.map(([k, n]) => `<button data-k="${k}" aria-pressed="${st[key] === k}">${n}</button>`).join(""); draw();
  el.addEventListener("click", (e) => { const b = e.target.closest("[data-k]"); if (!b) return; st[key] = b.dataset.k; draw(); after(); });
};
const redraw = () => { lane(); wall(); stage(); };
seg("#hosts", Object.entries(HOSTS).map(([k, h]) => [k, h.name]), "host", () => { reset(); redraw(); });
seg("#people", PEOPLE, "person", () => reset());
seg("#modes", [["light", "Light"], ["dark", "Dark"]], "mode", () => { chat(); redraw(); });
let tt; function toast(t) { const el = $("#toast"); el.textContent = t; el.classList.add("on"); clearTimeout(tt); tt = setTimeout(() => el.classList.remove("on"), 2200); }

/* ---------- how it works ---------- */
const skin = () => ["terminal", "older"].includes(st.host) ? "claude" : st.host;
function lane() {
  const a = DEMO.max(), p = toPrompt(null, { a, job: { ...JOBS.video, state: "ask" } });
  const inBox = (html) => `<div class="mini">${html}<div class="fake">Reply to Claude</div></div>`;
  const BITS = [inBox(`<p class="you">Make a 10 second video</p>`), render(card("look", a, { p: 0.5 })), render(card("board", a, { job: JOBS.video })), inBox(askForm(p, 0)), render(card("done", a, { job: { ...JOBS.video, used: 34.67 } }))];
  const el = $("#lane"); el.style.cssText = styleOf(skin(), st.mode);
  el.innerHTML = ROAD.map(([n, s], i) => `<div class="stop"><h3><i>${i + 1}</i>${n}</h3><p>${s}</p><div class="bit" inert>${BITS[i]}</div></div>`).join("");
}

/* ---------- states ---------- */
const m = { flow: "taste", on: "board", over: null, map: null, now: {} };
const flows = FLOWS.filter((f) => f.id !== "all"), find = () => flows.find((f) => f.id === m.flow);
function rows() {
  $("#rows").innerHTML = flows.map((f) => {
    const chip = (s) => `<button class="chip is-${s[2]}" data-flow="${f.id}" data-state="${s[0]}" aria-pressed="${f.id === m.flow && s[0] === m.on}"><i></i>${esc(s[1])}</button>`;
    const by = (x) => f.states.filter((s) => (s[5] === 0) === x).sort((a, b) => a[5] - b[5] || a[4] - b[4]).map(chip).join("");
    return `<div class="flow"><h3>${esc(f.name)}</h3><div class="chips">${by(true)}</div>${by(false) ? `<div class="chips side">${by(false)}</div>` : ""}<button class="arrows" data-map="${f.id}" aria-expanded="${m.map === f.id}">${m.map === f.id ? "Hide arrows" : "Show arrows"}</button>${m.map === f.id ? `<div class="mapbox">${drawMap(f, f.id === m.flow ? m.on : null)}</div>` : ""}</div>`;
  }).join("");
}
function stage() {
  const f = find(), s = f.states.find((x) => x[0] === m.on), out = f.moves.filter((x) => x[0] === m.on);
  $("#stage").style.cssText = styleOf(skin(), st.mode); $("#stagecard").innerHTML = render(demoCard(m.over ?? s[3]), { now: m.now });
  $("#next").innerHTML = out.map((x) => `<button data-go="${x[1]}"><span>${esc(x[2])}</span><small>${WHO[x[3]]}</small></button>`).join("");
}
function go(flow, on, over = null) { m.flow = flow; m.on = on; m.over = over; m.now = {}; const y = scrollY; rows(); stage(); scrollTo({ top: y, behavior: "instant" }); }
$("#states").addEventListener("click", (e) => {
  const map = e.target.closest("[data-map]"), s = e.target.closest("[data-state]"), g = e.target.closest("[data-go]"), b = e.target.closest("#stagecard button");
  if (map) { m.map = m.map === map.dataset.map ? null : map.dataset.map; rows(); return $(`[data-map="${map.dataset.map}"]`).focus(); }
  if (s) { const f = s.dataset.flow ?? s.closest(".flow").querySelector("[data-map]").dataset.map; go(f, s.dataset.state); return $(`.chip[data-flow="${f}"][data-state="${s.dataset.state}"]`)?.focus({ preventScroll: true }); }
  if (g) return go(m.flow, g.dataset.go);
  if (!b || inside(b, m.now, () => stage())) return;
  const a = b.dataset.act != null && demoCard(m.over ?? find().states.find((x) => x[0] === m.on)[3]).acts[+b.dataset.act], to = a && find().states.find((x) => x[3] === a.go || x[0] === a.go);
  if (to) return go(m.flow, to[0]); if (a?.go && cards[a.go]) { m.over = a.go; return stage(); } toast(a?.say ? `Says: ${a.say}` : a?.link ? "Opens Sloosh" : "Works in the live chat");
});
$("#states").addEventListener("keydown", (e) => { const g = e.target.closest?.("g[data-state]"); if (g && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); go(g.closest(".flow").querySelector("[data-map]").dataset.map, g.dataset.state); } });
$("#looks").innerHTML = Object.entries(LOOKS).filter(([k]) => k !== "none").map(([k, n]) => `<span class="is-${k}"><i></i>${n}</span>`).join("");

/* ---------- inline ---------- */
const TAG = { now: "Feature is live", new: "New idea", soon: "Not open yet" }, seen = {};
function one(id) { $(`#wall [data-one="${id}"]`).innerHTML = render(demoCard(id), { now: seen[id] ??= {} }); }
function wall() {
  const w = $("#wall"); w.style.cssText = styleOf(skin(), st.mode);
  w.innerHTML = INLINE.map(([id, n, s, t]) => `<figure><figcaption><b>${esc(n)}</b><span>${esc(s)}</span><em class="is-${t}">${TAG[t]}</em></figcaption><div data-one="${id}"></div></figure>`).join(""); INLINE.forEach((x) => one(x[0]));
}
$("#wall").addEventListener("click", (e) => { const b = e.target.closest("button"), box = e.target.closest("[data-one]"); if (!b || !box) return; const id = box.dataset.one; if (inside(b, seen[id], (f) => { one(id); box.querySelector(f)?.focus({ preventScroll: true }); })) return; const a = b.dataset.act != null && demoCard(id).acts[+b.dataset.act], s = a ? a.say : b.dataset.say; toast(s ? `Says: ${s}` : "Works in the live chat"); });
const TRY = ["How many Sloosh credits do I have?", "Make a 10 second video of my serum", "Research how Fernway grows", "Break down the sample ad", "Show me the storyboard example", "What can you show me inline?", "Switch to the free wallet and make 4 images"];
$("#say").innerHTML = TRY.map((t) => `<button>${t}</button>`).join("");
$("#say").addEventListener("click", async (e) => { const b = e.target.closest("button"); if (b) toast(await navigator.clipboard.writeText(b.textContent).then(() => "Copied", () => "Select it to copy")); });
[$("#thread"), $("#stagecard"), $("#wall")].forEach(wire);
reset(); redraw(); rows();
