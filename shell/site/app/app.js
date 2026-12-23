// Setup asks three things. Then the shell opens: one screen for the brand and its ShopOS company.
import { esc, clone, readCss, styleOf, tokens, lightness } from "../shell/theme.js";
import { icon } from "../shell/icons.js";
import { morph, glide } from "../shell/morph.js";
import { make, act, ask, keep as remember, change, extra, nextOf, inTurn, callNotes, nameOf, shortOf, ownersOf } from "../shell/shell.js";
import { draw, has, VIEW } from "../shell/draw.js";
import { logo, clock } from "../shell/parts.js";
import { WEEK } from "./samples.js";
import { BRANDS, OUTCOMES, STUDIOS, KIT, OWNERS } from "./data.js";
import { findClaude, askClaude, quickEdit, forAgent, pasted, OPENER } from "./claude.js";
import { LOGO } from "./logo.js";

const root = document.getElementById("app"), KEY = "sloosh-shell-5", STEPS = ["warehouse", "skills", "outcome"];
let S = { step: 0, a: { brand: "northwind", name: "", css: BRANDS.northwind.css, outcome: "ads", owners: { brand: BRANDS.northwind.owner }, team: {}, use: Object.fromEntries(Object.keys(KIT).map((k) => [k, true])) }, shells: {}, seat: "brand" };
try { S = { ...S, ...JSON.parse(localStorage.getItem(KEY)) }; } catch { /* nothing kept */ }
S.a.team ??= {}; // shells kept from before names could be changed
if (!OUTCOMES[S.a.outcome]) S.a.outcome = "listening"; // 4Lunches used to be about calls
/** Names live in one place, S.a, and every shell shows them. */
const named = (all) => Object.fromEntries(Object.entries(all).filter(([k]) => OUTCOMES[k]).map(([k, x]) => [k, { ...x, owners: ownersOf(S.a, x.studio) }]));
S.shells = named(S.shells);
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* private mode */ } };
const calm = matchMedia("(prefers-reduced-motion:reduce)");
const copy = async (t) => { try { await navigator.clipboard.writeText(t); return true; } catch { return false; } };
function toast(t, undo) {
  document.querySelector(".toast")?.remove();
  const el = Object.assign(document.createElement("div"), { className: "toast", role: "status", innerHTML: `<span>${esc(t)}</span>${undo ? `<button data-act="undo">${icon("undo")}Undo</button>` : ""}` });
  document.body.append(el); setTimeout(() => el.remove(), undo ? 6000 : 3000);
}

// ---- setup: the question on black, the answer on yellow ----
const pick = (name, value, on, inner, i) => `<label class="row" style="--i:${i}"><input type="radio" name="${name}" value="${value}"${on ? " checked" : ""}>${inner}</label>`;
const field = (name, label, value) => `<input name="${name}" maxlength="40" value="${esc(value)}" placeholder="${esc(label)}" aria-label="${esc(label)}" autocomplete="off">`;
const dots = (css) => { const t = tokens(readCss(css)); return `<span class="dots">${["--page", "--ink", "--accent"].map((k) => `<i style="background:${t[k]}"></i>`).join("")}</span>`; };
const SPOTS = [["left:2%", "8%", -5], ["right:4%", "14%", 4], ["left:5%", "31%", 3], ["right:0%", "38%", -4], ["left:0%", "56%", -3], ["right:6%", "62%", 5], ["left:6%", "80%", 4]];
const VIEWS = [
  { tab: "Warehouse", title: "Pick your brand", critter: "hedgehog-swatches",
    ask: (a) => `<div class="rows">${Object.entries(BRANDS).map(([k, b], i) => pick("brand", k, a.brand === k, `<img src="${b.cover}" alt=""><b>${b.name}</b>${dots(b.css)}`, i)).join("")}${pick("brand", "own", a.brand === "own", `<span class="own">${icon("plus")}</span><b>Your own</b>`, 3)}<i class="glide" data-js></i></div>${a.brand === "own" ? `<div class="fields"><span class="full">${field("name", "Brand name", a.name)}</span><textarea class="full" name="css" spellcheck="false" placeholder="Paste your site’s CSS" aria-label="Paste your site’s CSS">${esc(a.css)}</textarea></div>` : ""}`,
    show: (a) => { const b = BRANDS[a.brand], kit = readCss(a.css), tile = (n, cls, html) => `<div class="${cls}" data-key="${a.brand}${n}" style="--i:${n}">${html}</div>`, img = (n) => (b ? `<img src="img/${b.products[n][1]}.jpg" alt="">` : "");
      return `<div class="swatch" style="${esc(styleOf(kit))};--r:${Math.min(kit.radius, 24)}px">${kit.fonts ? `<style>@import url("${kit.fonts}");</style>` : ""}${tile(0, "cover", `${b ? `<img src="${b.cover}" alt="">` : ""}<b>${esc(nameOf(a))}</b>`)}${tile(1, "type", `Aa<small>${esc(kit.head || kit.body || "Your type")}</small>`)}${tile(2, "", img(1))}${tile(3, "tint", icon("check"))}${tile(4, "", img(3))}</div>`; } },
  { tab: "Skills", title: "Add your skills", critter: "octopus-tools",
    ask: (a) => `<div class="rows kit">${Object.entries(KIT).map(([k, x], i) => `<label class="row" style="--i:${i}"><input type="checkbox" role="switch" name="use.${k}"${a.use[k] ? " checked" : ""}><b>${x.name}<small>${x.kind}</small></b><span class="switch"></span></label>`).join("")}</div>`,
    show: (a) => `<div class="make"><img src="img/${(BRANDS[a.brand] ?? BRANDS.northwind).products[0][1]}.jpg" alt="">${Object.entries(KIT).map(([k, x], i) => `<span class="sticker${a.use[k] ? " on" : ""}" data-key="${k}" style="${SPOTS[i][0]};top:${SPOTS[i][1]};--t:${SPOTS[i][2]}deg">${icon(x.icon)}${x.name}</span>`).join("")}</div>` },
  { tab: "Outcome", title: "Pick an outcome", critter: "snail-flag",
    ask: (a) => `<div class="rows">${Object.entries(OUTCOMES).map(([k, o], i) => pick("outcome", k, a.outcome === k, `<b>${o.title}<small>${STUDIOS[o.studio].name}</small></b>${logo(o.studio, a.outcome !== k)}`, i)).join("")}<i class="glide" data-js></i></div><div class="fields">${field("owners.brand", `Owner at ${shortOf(nameOf(a))}`, a.owners.brand)}${field(`team.${OUTCOMES[a.outcome].studio}`, `Owner at ${STUDIOS[OUTCOMES[a.outcome].studio].name}`, a.team[OUTCOMES[a.outcome].studio] ?? OWNERS[OUTCOMES[a.outcome].studio])}</div>`,
    show: (a) => { return `<div class="frame"><div class="scale" inert>${draw(make(a, S.shells[a.outcome]))}</div></div>`; } },
];
const fit = () => { const f = root.querySelector(".frame"); if (f) f.firstElementChild.style.setProperty("--s", f.clientWidth / 1240); };
function setup(moved) {
  const v = VIEWS[S.step];
  root.className = "";
  morph(root, `<div class="setup${moved ? " new" : ""}" data-key="setup"><section class="ask"><header>${LOGO}<ol class="steps">${VIEWS.map((x, i) => `<li${i === S.step ? ' aria-current="true"' : ""}><button data-act="to" data-v="${i}">${x.tab}</button></li>`).join("")}<i class="glide" data-js></i></ol></header>
<h1 tabindex="-1">${v.title}</h1><form class="body" data-key="body${S.step}">${v.ask(S.a)}</form><footer>${S.step ? `<button class="btn square" data-act="to" data-v="${S.step - 1}" aria-label="Back">${icon("left")}</button>` : ""}<button class="btn main" ${S.step < 2 ? `data-act="to" data-v="${S.step + 1}">Next` : `data-act="enter">Open the shell`}${icon("right")}</button></footer></section>
<section class="show" aria-hidden="true"><img class="critter" data-key="${v.critter}" src="critters/${v.critter}.webp" alt=""><div class="scene" data-key="scene${S.step}">${v.show(S.a)}</div></section></div>`);
  fit(); glide(root);
  if (moved === "focus") { root.querySelector("h1").focus({ preventScroll: true }); scrollTo(0, 0); }
}

// ---- the opening: what a new shell says before it opens ----
let leave = null;
async function welcome() {
  const s = cur(), b = BRANDS[s.from.brand] ?? BRANDS.northwind;
  const pictures = b.catalogue.flatMap(([, photo, colours = [""]]) => colours.map((c, i) => `img/${colours.length > 1 ? "c/" : ""}${photo}${i ? "-" + c.toLowerCase() : ""}.jpg`));
  const show = await import("../opening/opening.js").catch(() => null);
  if (location.hash !== "#welcome") return;
  if (!show) return void (location.hash = S.a.outcome);
  root.className = ""; morph(root, `<div data-key="welcome"></div>`);
  leave = show.play(root.firstChild, { brand: s.name, short: s.short, studio: STUDIOS[s.studio].name, style: styleOf(s.kit), fonts: s.kit.fonts, pictures }, () => (location.hash = S.a.outcome));
}

// ---- the shell ----
let past = [], v = { ...VIEW }, edit = null, playing = 0; // edit: { said, busy } while the box is open
const host = () => root.querySelector(".host"), $ = (q) => host()?.querySelector(q), cur = () => S.shells[S.a.outcome], item = () => cur().work.find((w) => w.id === v.id.split("/")[0]);
const CLOSED = { picked: [], back: false, why: [], draft: "" };
const url = (screen = v.screen, id = v.id) => `#${S.a.outcome}/${screen}${id ? "/" + id : ""}`;
/** Any of the five companies opens at once: the brand, its look and its people stay the same. */
const ready = (outcome) => { const was = Object.values(S.shells)[0]; S.shells[outcome] ??= { ...make({ ...S.a, outcome }), ...(was ? { kit: was.kit, css: was.css } : {}) }; };
function shell(first) {
  root.className = "open"; if (!host()) morph(root, `<div class="host" data-key="host"></div>`);
  if (first && !calm.matches) { paint({ fresh: true }); requestAnimationFrame(() => requestAnimationFrame(() => paint())); } else paint();
}
function paint(extra) {
  if (!host()) return;
  morph(host(), draw(cur(), { ...v, seat: S.seat, team: S.a.team, ...extra })); glide(root);
  const ol = $(".talk ol"); if (ol) ol.scrollTop = ol.scrollHeight;
}
/** Go to a screen. The picture you pressed grows into the page, and shrinks back when you leave. */
function open([outcome, screen = "overview", ...rest]) {
  const id = rest.join("/"), old = v, sameFilm = old.id.split("/")[0] === rest[0] && old.screen === screen, same = host() && S.a.outcome === outcome;
  const deeper = same && !old.id && id, back = same && old.id && !id;
  const from = deeper ? $(`[data-id="${CSS.escape(rest[0])}"] .pic`) : back ? $(".shared") : null;
  const change = () => {
    S.a.outcome = outcome; ready(outcome); stop();
    v = { ...v, ...CLOSED, screen: has(outcome, screen) ? screen : "overview", id, ...(sameFilm ? {} : { t: 0 }), ...(same ? {} : { show: "all", rank: "earn", goal: "all", find: "", turn: "", batch: "all", spot: null }) };
    if (same && old.screen !== v.screen) Object.assign(v, { show: "all", goal: "all", find: "" });
    keep(); shell(!same); $("details.who")?.removeAttribute("open");
    if (!sameFilm) $(".main").scrollTop = back ? scrolled : 0;
    $('.nav nav [aria-current="true"]')?.scrollIntoView({ block: "nearest", inline: "center" });
  };
  if (deeper) scrolled = $(".main").scrollTop;
  if (!from || calm.matches || !document.startViewTransition) return change();
  from.style.viewTransitionName = "piece";
  const run = document.startViewTransition(() => { from.style.viewTransitionName = ""; change(); const to = deeper ? $(".shared") : $(`[data-id="${CSS.escape(old.id.split("/")[0])}"] .pic`); if (to) { to.style.viewTransitionName = "piece"; run?.finished.finally(() => (to.style.viewTransitionName = "")); } });
}
let scrolled = 0;
const did = (next) => { past.push(S.shells); S.shells = { ...S.shells, [S.a.outcome]: next }; keep(); };
const mark = (key, value, say) => { did(remember(cur(), key, value)); paint(); if (say) toast(say, true); };
let busy = false;
async function doIt(what, { how, text } = {}) {
  if (busy) return;
  const many = !v.id, ids = many ? v.picked : [item().id], side = S.seat, line = inTurn(cur(), side).map((w) => w.id), at = line.indexOf(ids[0]), was = cur();
  let next; try { next = act(was, { do: what, ids, by: side, text, how, why: v.why }); } catch (e) { return toast(e.message); }
  if (many && !calm.matches) { busy = true; for (const e of host().querySelectorAll(".tile")) if (ids.includes(e.dataset.id)) e.classList.add("go"); await new Promise((r) => setTimeout(r, 220)); busy = false; if (!host() || cur() !== was) return; }
  const rule = next.rules.length > was.rules.length ? next.rules.at(-1) : null, seen = places(); did(next); Object.assign(v, CLOSED);
  if (what === "say") return paint();
  const left = line.filter((id) => !ids.includes(id)), to = STUDIOS[next.studio].name, n = ids.length > 1 ? ids.length + " " : "";
  if (many) { paint(); settle(seen); } else location.hash = left.length ? url("review", left[Math.min(at, left.length - 1)]) : url("review", "");
  toast(rule ? `New rule: ${rule}` : what === "approve" ? (n ? `${n}approved` : "Approved") : what === "back" ? `${n ? n + "sent" : "Sent"} to ${to}` : `${n ? n + "shared" : "Shared"} with ${next.short}`, true);
}
/** Things slide to their new place when others leave or move. */
const places = () => new Map([...host().querySelectorAll(".tile,.post")].map((e) => [e.dataset.id, e.getBoundingClientRect()]));
function settle(was) {
  if (calm.matches) return;
  for (const e of host().querySelectorAll(".tile,.post")) { const a = was.get(e.dataset.id), b = e.getBoundingClientRect(); if (a && (Math.abs(a.x - b.x) > 1 || Math.abs(a.y - b.y) > 1)) e.animate([{ transform: `translate(${a.x - b.x}px,${a.y - b.y}px)` }, { transform: "none" }], { duration: 420, easing: "cubic-bezier(.22,1,.36,1)" }); }
}

// ---- films and answers play, and follow the finger ----
const long = () => +($("[data-film]")?.dataset.long ?? 0);
function seek(t) {
  v.t = Math.max(0, Math.min(long(), t));
  for (const e of host().querySelectorAll("[data-film]")) e.style.setProperty("--at", (v.t / long()).toFixed(4));
  for (const e of host().querySelectorAll("[data-clock]")) e.textContent = clock(v.t);
  const starts = [...host().querySelectorAll(".cuts button,.lines button")].map((b) => +b.dataset.v), at = starts.findLastIndex((x) => v.t >= x);
  if (at !== seek.at) { seek.at = at; paint(); }
}
function stop() { cancelAnimationFrame(playing); playing = 0; v.play = false; }
function play() {
  if (v.play) { stop(); return paint(); }
  if (v.t >= long() - 0.05) v.t = 0;
  v.play = true; paint(); let last = performance.now();
  playing = requestAnimationFrame(function tick(at) { if (!v.play || !long()) return stop(); seek(v.t + (at - last) / 1000); last = at; if (v.t >= long()) { stop(); return paint(); } playing = requestAnimationFrame(tick); });
}

// ---- hands on: drag along a film, move yourself on the map, move a post to another day ----
let hand = null, dragged = false;
const within = (n) => Math.max(0.04, Math.min(0.96, n));
document.addEventListener("pointerdown", (e) => {
  if (e.button || !host()?.contains(e.target)) return;
  const film = e.target.closest("[data-scrub]"), you = e.target.closest("[data-spot]"), post = e.target.closest("[data-drag]");
  if (film) { const b = film.getBoundingClientRect(), to = (x) => seek(((x - b.x) / b.width) * long()); if (v.play) { stop(); paint(); } film.setPointerCapture(e.pointerId); to(e.clientX); hand = { move: (m) => to(m.clientX) }; }
  else if (you) {
    const box = $("[data-herd]").getBoundingClientRect(), b = you.getBoundingClientRect(), dx = e.clientX - (b.x + b.width / 2), dy = e.clientY - (b.y + b.height / 2); you.setPointerCapture(e.pointerId);
    hand = { move: (m) => { v.spot = [within((m.clientX - dx - box.x) / box.width), within((m.clientY - dy - box.y) / box.height)]; paint(); } };
  } else if (post) {
    const x = e.clientX, y = e.clientY, lane = post.closest(".lane"), cells = [...lane.querySelectorAll(".cell")]; let on = false, trail = [[e.timeStamp, x]], over = null;
    hand = {
      move: (m) => {
        if (!on) { if (Math.abs(m.clientX - x) < 8) return; on = true; dragged = true; post.setPointerCapture(m.pointerId); post.classList.add("held"); }
        post.style.transform = `translate(${m.clientX - x}px,${(m.clientY - y) * 0.2}px)`; trail = [...trail.slice(-4), [m.timeStamp, m.clientX]];
        const [t0, x0] = trail[0], speed = (m.clientX - x0) / Math.max(1, m.timeStamp - t0), b = post.getBoundingClientRect(), aim = b.x + b.width / 2 + speed * 80; // where it is going, not where it is
        const next = cells.reduce((p, q) => { const d = (k) => { const r = k.getBoundingClientRect(); return Math.abs(r.x + r.width / 2 - aim); }; return d(q) < d(p) ? q : p; });
        if (next !== over) { over?.classList.remove("over"); (over = next).classList.add("over"); }
      },
      up: (cancel) => {
        if (!on) return; const seen = places(); post.classList.remove("held"); post.style.transform = ""; over?.classList.remove("over"); setTimeout(() => (dragged = false));
        if (!cancel && over && over !== post.parentElement) moveTo(post.dataset.id, +over.dataset.day, seen); else settle(seen);
      },
    };
  }
});
document.addEventListener("pointermove", (e) => hand?.move(e));
for (const k of ["pointerup", "pointercancel"]) document.addEventListener(k, (e) => { hand?.up?.(k === "pointercancel"); hand = null; });
/** A post takes another day. Whatever was there takes its old one. */
function moveTo(id, day, seen = places()) {
  const s = cur(), dayOf = (w) => s.set["day:" + w.id] ?? w.day, w = s.work.find((x) => x.id === id), there = s.work.find((x) => x.page === w.page && x !== w && dayOf(x) === day), was = dayOf(w);
  if (was === day) return; if (there?.turn === "done") { paint(); settle(seen); return toast("That day is already set"); }
  let n = remember(s, "day:" + id, day); if (there) n = remember(n, "day:" + there.id, was);
  did(n); paint(); settle(seen); toast(`Moved to ${WEEK[day]}`, true);
}

// ---- Edit in Claude ----
function box(focus) {
  document.querySelector(".edit") ?? (edit && document.body.append(Object.assign(document.createElement("form"), { className: "edit" })));
  const el = document.querySelector(".edit"); if (!edit) return el?.remove();
  const dark = lightness(tokens(cur().kit)["--page"]) < 0.2, idea = (t) => `<button type="button" class="idea" data-act="idea">${t}</button>`;
  el.className = "edit" + (edit.busy ? " busy" : "");
  morph(el, `<img src="critters/octopus-tools.webp" alt=""><button type="button" class="shut" data-act="edit" aria-label="Close">${icon("x")}</button>
<div aria-live="polite">${edit.busy ? `<p class="said thinking">Changing it…</p>` : edit.said ? `<p class="said">${esc(edit.said)}</p>` : ""}</div>
<div class="bar"><textarea id="ask" rows="1" placeholder="What should change?" aria-label="What should change?">${esc(edit.draft)}</textarea><button class="go" aria-label="Change it"${edit.busy ? " disabled" : ""}>${icon("up")}</button></div>
<nav>${past.length && edit.said ? `<button type="button" class="idea" data-act="undo">${icon("undo")}Undo</button>` : ""}${idea("Rounder corners")}${idea(dark ? "Make it light" : "Make it dark")}<button type="button" class="idea" data-act="to" data-v="2">Change outcome</button><a class="idea dark" data-act="claude" href="https://claude.ai/new?q=${encodeURIComponent(OPENER)}" target="_blank" rel="noopener noreferrer">Open Claude${icon("open")}</a></nav>`);
  if (focus) el.querySelector("textarea").focus();
}
/** The look belongs to the brand, so a change to it reaches every company. */
async function tell(t) {
  if (!t.trim() || edit.busy) return;
  const was = cur(), mine = (edit = { busy: true, draft: "", said: "" }); box();
  let said;
  try {
    const r = pasted(t) ?? ((await findClaude()) ? await askClaude(was, t).catch(() => null) : null) ?? quickEdit(was, t);
    if (!r) said = "Open Claude for that one.";
    else if (cur() !== was) said = "The shell changed meanwhile. Ask again.";
    else { const next = change(was, r.change); said = r.say; if (JSON.stringify(next) !== JSON.stringify(was)) { did(next); for (const [k, x] of Object.entries(S.shells)) S.shells[k] = { ...x, kit: next.kit, css: next.css }; keep(); paint(); } }
  } catch (e) { said = "Nothing changed. " + e.message; }
  if (edit !== mine) return;
  edit = { busy: false, said, draft: "" }; box(true);
}

const ACTS = {
  to: (v) => { S.step = +v; edit = null; box(); keep(); if (location.hash === "#" + STEPS[S.step]) route(); else location.hash = STEPS[S.step]; },
  enter: () => { const was = S.shells, first = Object.values(was)[0], known = first?.from.brand === S.a.brand && first.from.css === S.a.css && first.name === nameOf(S.a); S.shells = {}; for (const k of Object.keys(OUTCOMES)) if (known && was[k]) S.shells[k] = make({ ...S.a, outcome: k }, was[k]); S.shells[S.a.outcome] ??= make(S.a); past = []; v = { ...VIEW }; keep(); location.hash = known ? S.a.outcome : "welcome"; },
  ui: (x) => { const [k, ...r] = x.split("="), val = r.join("="); v[k] = k === "days" ? +val : val; if (k === "turn" || k === "batch") Object.assign(v, CLOSED); paint(); },
  seat: (k) => { S.seat = k; Object.assign(v, CLOSED, { turn: "" }); keep(); paint(); },
  open: (batch) => { v.batch = batch; v.turn = ""; location.hash = url("review", ""); },
  tick: (id) => { v.picked = v.picked.includes(id) ? v.picked.filter((x) => x !== id) : [...v.picked, id]; if (!v.picked.length) v.back = false; paint(); },
  all: () => { v.picked = [...host().querySelectorAll(".tile")].map((e) => e.dataset.id); paint(); }, none: () => { Object.assign(v, CLOSED); paint(); },
  why: (k) => { v.why = v.why.includes(k) ? v.why.filter((x) => x !== k) : [...v.why, k]; paint(); },
  back: () => { v.back = true; paint(); $(".pick")?.focus(); }, keep: () => { Object.assign(v, { back: false, why: [] }); paint(); $('[data-act="back"]')?.focus(); },
  send: () => doIt("back", { text: v.draft }), approve: () => doIt("approve"), share: (how) => doIt("share", { how }),
  play, seek: (t) => { seek.at = -1; seek(+t); },
  make: (id) => { const x = extra(cur()), ad = x.live.find((a) => a.id === id), { keep: k, change: q } = nextOf(ad, x.usual); did(ask(cur(), { id, title: ad.title, image: q.image, by: S.seat, n: 3, text: `Keep the ${k.name.toLowerCase()}. Try a new ${q.name.toLowerCase()}.` })); paint(); toast(`3 new ads for ${STUDIOS.crafeed.name} to make`, true); },
  push: (id) => mark("push:" + id, 1, "Asked Crafeed"), live: (id) => mark("live:" + id, 1, "Launched"),
  win: (x) => { const [id, k] = x.split("="); mark("win:" + id, k === "" ? undefined : +k, k === "" ? "Your picture is back" : "It is on your page"); },
  night: (id) => { const n = extra(cur()).night.find((y) => y.id === id); did(remember(ask(cur(), { id, title: n.product, image: n.image, by: S.seat, text: `${n.title}. ${n.text}.` }), "night:" + id, 1)); paint(); toast("KTLG is making new pictures", true); },
  "idea-yes": (id) => { const i = extra(cur()).ideas.find((y) => y.id === id), day = 5; did(remember(ask(cur(), { id, title: i.title, image: i.image, by: S.seat, page: i.page, day, text: i.because + "." }), "idea:" + id, "yes")); paint(); toast(`On the calendar for ${WEEK[day]}`, true); },
  "idea-no": (id) => mark("idea:" + id, cur().set["idea:" + id] ? undefined : "no"),
  "pick-idea": (id) => { if ((cur().set.idea ?? "k1") !== id) mark("idea", id, "That is the one now"); },
  spot: () => { const at = v.spot ?? [0.2, 0.2]; v.spot = null; mark("spot", at, "This is your ground"); },
  day: (x) => { const [id, d] = x.split("="); moveTo(id, +d); },
  answered: (id) => mark("answered:" + id, cur().set["answered:" + id] ? undefined : 1), gave: (id) => mark("gave:" + id, cur().set["gave:" + id] ? undefined : 1),
  /** What customers said becomes work for the company that can use it. */
  give: (id) => { const i = extra(cur()).insights.find((y) => y.id === id); ready(i.to); did(remember(cur(), "gave:" + id, 1)); const there = S.shells[i.to]; S.shells = { ...S.shells, [i.to]: ask(there, { id: "heard" + id, title: i.title, image: i.image, by: S.seat, text: `${i.n} of ${i.of} customers said it. ${i.todo}` }) }; keep(); paint(); toast(`${STUDIOS[there.studio].name} has it now`, true); },
  undo: () => { const p = past.pop(); if (!p) return; const seen = host() && places(); S.shells = named(p); Object.assign(v, CLOSED); keep(); document.querySelector(".toast")?.remove(); if (host()) { if (v.screen === "review" && v.id && !item()) location.hash = url("review", ""); paint(); settle(seen); } if (edit) { edit.said = "Undone."; box(); } },
  notes: async () => toast((await copy(callNotes(cur()))) ? "Report copied" : "Your browser blocked the copy"),
  edit: () => { edit = edit ? null : { said: "", busy: false, draft: "" }; box(true); if (!edit) $(".claude")?.focus(); },
  idea: (_, t) => tell(t.textContent),
  claude: async () => { const ok = await copy(forAgent(cur())); edit.said = ok ? "Copied. Paste it in Claude, then paste the answer here." : "Your browser blocked the copy."; box(); },
};
document.addEventListener("click", (e) => {
  if (dragged) return e.preventDefault();
  const t = e.target.closest("[data-act]"); if (t) { e.preventDefault(); if (t.matches("a[target]")) window.open(t.href, "_blank", "noopener"); return ACTS[t.dataset.act](t.dataset.v, t); }
  const d = document.querySelector("details.who[open]"); if (d && !d.contains(e.target)) d.open = false;
});
document.addEventListener("submit", (e) => { e.preventDefault(); if (e.target.matches(".edit")) tell(edit.draft); else if (e.target.matches(".write")) doIt(v.back ? "back" : "say", { text: v.draft }); });
document.addEventListener("keydown", (e) => {
  const typing = e.target.matches("textarea,input:not([type=range])"), arrow = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
  if (e.key === "Enter" && !e.shiftKey && !e.isComposing && e.target.id === "ask") { e.preventDefault(); e.target.form.requestSubmit(); }
  else if (e.key === "Enter" && e.target.dataset.who) e.target.blur();
  else if (e.key === "Escape" && edit) ACTS.edit();
  else if (!host()) return;
  else if (e.key === "Escape") { const d = $("details.who[open]"); if (d) { d.open = false; d.firstElementChild.focus(); } else if (v.back) ACTS.keep(); else if (v.picked.length) ACTS.none(); else if (!typing) $(".up")?.click(); }
  else if (arrow && e.target.matches("[data-spot]")) { e.preventDefault(); v.spot = [0, 1].map((i) => within((v.spot ?? cur().set.spot ?? [0.2, 0.2])[i] + arrow[i] * 0.04)); paint(); }
  else if (e.key === " " && !typing && long() && !e.target.closest("button,a,summary")) { e.preventDefault(); play(); }
  else if (arrow?.[0] && !typing && !e.target.matches("input") && v.screen === "review" && v.id) $(`.tools [aria-label="${arrow[0] < 0 ? "Previous" : "Next"}"]`)?.click();
});
document.addEventListener("input", (e) => {
  const { name, value, id, checked } = e.target;
  if (id === "say") v.draft = value; else if (id === "ask") edit.draft = value; else if (id === "find") { v.find = value; return paint(); }
  else if (e.target.dataset.var) return e.target.parentElement.style.setProperty(e.target.dataset.var, value + "%"); else if ("seek" in e.target.dataset) return seek(+value);
  if (e.target.dataset.who) { const k = e.target.dataset.who; if (k === "brand") S.a.owners.brand = value; else S.a.team[k] = value; S.shells = named(S.shells); return keep(); } // drawn when you leave the field, so typing is never touched
  if (!e.target.closest(".body")) return;
  if (name === "brand") Object.assign(S.a, { brand: value, css: BRANDS[value]?.css ?? "", owners: { ...S.a.owners, brand: BRANDS[value]?.owner ?? "" } });
  else if (name === "outcome") S.a.outcome = value;
  else if (name.startsWith("use.")) S.a.use[name.slice(4)] = checked;
  else if (name.startsWith("owners.")) S.a.owners[name.slice(7)] = value; else if (name.startsWith("team.")) S.a.team[name.slice(5)] = value; else S.a[name] = value;
  keep(); setup();
});
document.addEventListener("change", (e) => { if (e.target.dataset.who && host()) { paint(); toast("Name changed"); } });
function route(first) {
  const h = location.hash.slice(1), i = STEPS.indexOf(h), at = h.split("/"), started = Object.keys(S.shells).length > 0;
  if (started && h === "welcome") return void welcome();
  const go = (f) => { leave?.(); leave = null; f(); };
  if (started && i < 0) { const f = () => go(() => open(OUTCOMES[at[0]] ? at : [S.a.outcome])); return root.querySelector(".frame,.op-screen") && document.startViewTransition && !calm.matches ? void document.startViewTransition(f) : f(); }
  if (i >= 0) S.step = i;
  go(() => setup(first === true ? "new" : "focus"));
}
addEventListener("hashchange", route);
addEventListener("resize", () => { fit(); glide(root); });
document.fonts?.addEventListener("loadingdone", () => glide(root));
findClaude();
route(true);
