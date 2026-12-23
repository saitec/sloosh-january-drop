import { test } from "node:test";
import assert from "node:assert/strict";
import { FLOWS } from "../core/machine.js";
import { card, cards, credits, DEMO, WHO_SHOWS, JOBS, RAW } from "../core/cards.js";
import { decide } from "../core/guard.js";
import { toAccount, walletState, spendable, fmtLeft, fmtCost } from "../core/wallet.js";
import { Harness, ASK_LASTS, LOOK_TIME } from "../core/harness.js";
import { render } from "../core/render.js";
import { toText } from "../core/text.js";
import { toForm } from "../core/ask.js";
import { INLINE, RESEARCH, PLUS_JOBS } from "../core/plus.js";
import { jobFrom, refusalCard } from "../server/live.js";

// Every rig has already looked at the five places, so each test starts at the money.
const rig = (who) => { let t = 0; const h = new Harness(DEMO[who](), { now: () => t }); const b = h.look("image"); t += LOOK_TIME; h.refresh(b.job); const make = h.create.bind(h); h.create = (w, x) => make(w, x ?? b.job); return { h, go: (ms) => (t += ms) }; };
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, `${a} vs ${b}`);

test("every state is reachable, has a card, and every move joins real states", () => {
  for (const f of FLOWS) {
    const ids = new Set(f.states.map((s) => s[0]));
    assert.ok(f.states.length <= 9 && f.moves.length <= 12, f.id);
    for (const [a, b, label] of f.moves) { assert.ok(ids.has(a) && ids.has(b), `${f.id} ${a}>${b}`); assert.ok(label.length <= 14, `${f.id}: "${label}"`); }
    const seen = new Set([f.start]); let grew = true;
    while (grew) { grew = false; for (const [a, b] of f.moves) if (seen.has(a) && !seen.has(b)) { seen.add(b); grew = true; } }
    assert.deepEqual([...ids].filter((i) => !seen.has(i)), [], `${f.id} unreachable`);
    for (const s of f.states) assert.ok(cards[s[3]], `${f.id}/${s[0]} has no card`);
  }
});
test("card rules: one yellow key, one way out, eight words, no codes", () => {
  for (const id of Object.keys(cards)) {
    const c = card(id, DEMO[WHO_SHOWS[id] ?? "max"]());
    if (c.none) continue;
    assert.ok(c.acts.filter((a) => a.kind !== "quiet").length <= 1, id); assert.ok(c.acts.length <= 2, id);
    for (const s of [c.title, ...c.body.filter((b) => typeof b.text === "string").map((b) => b.text)]) assert.ok(s.split(" ").length <= 8, `${id}: ${s}`);
    const html = render(c), text = toText(c);
    for (const out of [html, text]) assert.ok(!/undefined|NaN|\bnull\b|\[object|_[a-z]+_/.test(out), `${id}: ${out.match(/.{20}(undefined|NaN|null|\[object).{20}/)?.[0]}`);
    for (const a of c.acts) assert.ok(a.press || a.link || a.say || a.mode || a.copy || a.save || a.go, `${id}: "${a.label}" does nothing`);
    if (["stop", "fail"].includes(c.look) && !["busy"].includes(id)) assert.ok(c.acts.length, `${id} is a dead end`);
  }
});
test("wallet: the bar never overflows and unknown dates stay unknown", () => {
  const a = toAccount({ plan: { name: "Max", creditsNextStep: "top_up" }, wallet: { totalCredits: 1500, remainingMonthlyCredits: 1136.5, totalMonthlyCredits: 1135, freeCredits: 363.5 }, budget: { configured: true, dailyLimitUnits: 750000, settledTodayUnits: 232335, outstandingUnits: 4072, remainingUnits: 513593, confirmationThresholdUnits: 20000 } });
  const m = credits(a).body[0].items[0];
  assert.equal(m.left, 1135); assert.equal(m.note, null); near(a.today.left, 513.593); near(spendable(a), 513.593);
  assert.equal(fmtLeft(2.69), "2.6"); assert.equal(fmtCost(3.16), "3.2"); assert.equal(fmtCost(34.67), "34.7");
});
test("each person lands in their own wallet state", () => {
  for (const [who, want] of [["first", "first"], ["low", "low"], ["out", "out"], ["max", "ok"], ["day", "day"], ["cap", "cap"]]) assert.equal(walletState(DEMO[who]()), want);
  assert.equal(walletState(toAccount({ signedIn: false })), "signedout");
});
test("the gate, person by person", () => {
  const g = (who, job, x) => { const d = decide({ ...DEMO[who](), ...x }, { ...JOBS[job] }); return `${d.go}:${d.why}`; };
  assert.equal(g("max", "images"), "start:under"); assert.equal(g("max", "video"), "ask:over");
  assert.equal(g("first", "images"), "ask:nolimit"); assert.equal(g("first", "video"), "ask:firstrun");
  assert.equal(g("low", "images"), "block:out"); assert.equal(g("out", "free"), "start:free"); assert.equal(g("out", "images"), "block:out");
  assert.equal(g("day", "images"), "block:day"); assert.equal(g("day", "free"), "start:free"); assert.equal(g("cap", "images"), "block:cap");
  assert.equal(g("max", "images", { signedIn: false }), "block:signedout");
  assert.equal(decide(DEMO.max(), { ...JOBS.images, needsPlan: true }).go, "start");
  assert.equal(decide(DEMO.low(), { ...JOBS.images, needsPlan: true }).why, "plan");
  const fit = decide(DEMO.low(), JOBS.images).fits; assert.equal(fit.count, 3); near(fit.cost, 2.37);
});
test("a small job runs by itself and is charged once", () => {
  const { h, go } = rig("max"); const r = h.create("images");
  assert.equal(r.state, "making"); near(h.a.left, 912 - 3.16); go(6000);
  assert.equal(h.refresh(r.job).state, "done"); h.refresh(r.job); near(h.a.left, 912 - 3.16);
});
test("a big job waits for a real press, once", () => {
  const { h } = rig("max"); const r = h.create("video");
  assert.equal(r.state, "ask"); near(h.a.left, 912);
  assert.throws(() => h.press("approve", r.job, "guess")); assert.throws(() => h.press("approve", r.job)); near(h.a.left, 912);
  assert.equal(h.press("approve", r.job, r.pass).state, "making"); h.press("approve", r.job, r.pass); near(h.a.left, 912 - 34.67);
  assert.ok(!r.text.includes(r.pass) && !JSON.stringify(r.card).includes(r.pass));
});
test("an old ask never runs", () => { const { h, go } = rig("max"); const r = h.create("video"); go(ASK_LASTS); assert.equal(h.press("approve", r.job, r.pass).state, "old"); near(h.a.left, 912); assert.equal(h.press("again", r.job).state, "ask"); });
test("a wallet that shrank after the ask blocks at the press", () => { const { h } = rig("max"); const r = h.create("video"); h.a.left = 5; assert.equal(h.press("approve", r.job, r.pass).state, "blocked"); near(h.a.left, 5); });
test("failures give credits back", () => {
  const { h, go } = rig("max");
  const all = h.create({ ...JOBS.images, fails: 4 }); go(6000); assert.equal(h.refresh(all.job).state, "failed"); near(h.a.left, 912);
  const one = h.create({ ...JOBS.images, fails: 1 }); go(6000); assert.equal(h.refresh(one.job).state, "partial"); near(h.a.left, 912 - 2.37);
});
test("stop keeps what finished; a video can't be stopped", () => {
  const { h, go } = rig("max"); const r = h.create("images"); go(3100); assert.equal(h.press("stop", r.job).state, "stopped"); near(h.a.left, 912 - 1.58);
  const v = h.create("video"); h.press("approve", v.job, v.pass); assert.equal(h.press("stop", v.job).state, "making");
});
test("first run on us covers only the gap, only once", () => {
  const { h } = rig("first"); const r = h.create("video"); assert.equal(r.card.acts[0].cost, null);
  h.press("approve", r.job, r.pass); near(h.a.left, 0); assert.equal(h.create("video").state, "blocked");
});
test("make fewer turns a block into an ask", () => { const { h } = rig("low"); const r = h.create("images"); const f = h.press("fewer", r.job); assert.equal(f.state, "ask"); assert.match(f.card.title, /3 images/); });
test("words always carry the price", () => { for (const id of ["ask", "draft", "spaceask"]) { const c = card(id, DEMO.max(), { job: JOBS.video }); assert.ok(toText(c).includes(`${c.acts[0].cost} credits`), id); } });
test("live quotes and refusals map to cards", () => {
  const j = jobFrom({ credits: 3.16, input: { mode: "image_gen", generationCount: 4, modelConfig: { modelName: "gpt-image-2", aspectRatio: "1:1", resolution: "2K" } } });
  assert.equal(j.title, "4 images"); near(j.each, 0.79);
  assert.equal(refusalCard("insufficient_credits"), "out"); assert.equal(refusalCard("something_new"), "failed");
});
test("every picture a card names is a file we have", async () => {
  const { existsSync } = await import("node:fs");
  for (const id of Object.keys(cards)) for (const [, f] of render(card(id, DEMO.out()), { assets: "" }).matchAll(/(?:src|data-video)="([^"]+)"/g)) assert.ok(existsSync(new URL(`../assets/${f}`, import.meta.url)), `${id}: ${f}`);
});
test("card text is escaped", () => assert.ok(!render({ id: "x", look: "ask", pill: "<b>", title: "<img onerror=1>", body: [{ t: "line", text: "<script>" }], acts: [] }).match(/<img onerror|<script>|<b>/)));

test("nothing is made before the five places are looked at", () => {
  let t = 0; const h = new Harness(DEMO.max(), { now: () => t });
  for (const k of ["images", "free", "video", "episode"]) assert.throws(() => h.create(k), /Look first/);
  const b = h.look("image", "serum photos"); assert.equal(b.state, "look"); assert.throws(() => h.create("images", b.job), /Look first/);
  t = LOOK_TIME; const f = h.refresh(b.job); assert.equal(f.state, "board"); assert.match(f.say, /Taking: .*Leaving: /);
  for (const p of ["Your Warehouse", "Sloosh library", "Pinterest", "The internet", "Great work"]) assert.ok(f.text.includes(p), p);
  assert.equal(h.create("images", b.job).state, "making"); assert.equal(h.create("research").state, "ask");
});
test("the question above the box: one press, one field, priced, and the pick is honoured", () => {
  const { h } = rig("max"); const r = h.create("video"), f = toForm(h.prompt(r.job)), draft = JOBS.video.options[1].cost;
  assert.equal(Object.keys(f.requestedSchema.properties).length, 1); assert.match(f.message, /You have 912 credits/);
  assert.deepEqual(f.requestedSchema.properties.pick.oneOf.map((o) => o.title), ["10 seconds, full quality, 34.7 credits", "Rough 5 second draft first, 7.8 credits"]);
  assert.equal(h.accept(r.job, "draft").state, "making"); near(h.a.left, 912 - draft); h.accept(r.job, "full"); near(h.a.left, 912 - draft);
  const low = rig("low"), b = low.h.create("images"); assert.match(low.h.prompt(b.job).message, /Make 3 instead, for 2\.4 credits/);
  const none = rig("out"); assert.equal(none.h.prompt(none.h.create("images").job), null);
  const first = rig("first"); assert.match(toForm(first.h.prompt(first.h.create("video").job)).message, /You pay 20 credits/);
});
test("research charges what the steps cost, never the cap", () => {
  near(RESEARCH.reduce((n, s) => n + s[3], 0), PLUS_JOBS.research.cost);
  const { h, go } = rig("max"); const r = h.create("research"); h.accept(r.job, "all"); near(h.a.left, 912 - PLUS_JOBS.research.cost); go(14000);
  assert.equal(h.refresh(r.job).state, "done"); near(h.a.left, 912 - 5.1);
  const l = h.create("research"); h.accept(l.job, "lite"); go(14000); h.refresh(l.job); near(h.a.left, 912 - 5.9);
});
test("a rule is kept only on a yes", () => { const { h } = rig("max"); const r = h.rule("Wet leaves, low sun"); assert.match(r.text, /Wet leaves, low sun/); assert.equal(h.accept(r.job).state, "saved"); assert.equal(h.press("decline", h.rule("x").job).state, "declined"); });
test("every inline example has a card", () => { for (const [id] of INLINE) assert.ok(cards[id], id); });
