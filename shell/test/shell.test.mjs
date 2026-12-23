import test from "node:test";
import assert from "node:assert/strict";
import { make, act, ask, keep, change, editable, extra, inTurn, callNotes, learned, rightFirst, nextOf } from "../site/shell/shell.js";
import { contrast, tokens } from "../site/shell/theme.js";
import { draw, navOf, has } from "../site/shell/draw.js";
import { BRANDS, OUTCOMES, KIT, STUDIOS, OWNERS } from "../site/app/data.js";
import { total, scenes, near, result, ASKS } from "../site/app/samples.js";
import { quickEdit, pasted } from "../site/app/claude.js";

const use = Object.fromEntries(Object.keys(KIT).map((k) => [k, true]));
const answers = (brand = "northwind", outcome = "campaign", more = {}) => ({ brand, name: "", css: BRANDS[brand]?.css ?? "", outcome, owners: { brand: "Mira Shah" }, use, ...more });
const s = make(answers()), cat = make(answers("northwind", "pictures")), ads = make(answers("northwind", "ads")), back = (x, text) => act(x, { do: "back", id: "h1", by: "brand", text });
const DEEP = { videos: ["v1", "v3", "v5/days"], pictures: ["s2"], tests: ["t1", "t3"], voices: ["l1", "l2"], surveys: ["s1", "s2"] };

test("every screen of every company draws for every brand and both sides", () => {
  assert.equal(new Set(Object.values(OUTCOMES).map((o) => o.studio)).size, Object.keys(STUDIOS).length);
  let n = 0;
  for (const b of [...Object.keys(BRANDS), "own"]) for (const o of Object.keys(OUTCOMES)) {
    const x = make(answers(b, o)), t = tokens(x.kit);
    for (const g of ["--page", "--card", "--soft"]) for (const i of ["--ink", "--quiet", "--good", "--bad"]) assert.ok(contrast(t[i], t[g]) >= 4.5, `${b} ${i} on ${g}`);
    assert.ok(contrast(t["--ink"], t["--lift"]) >= 4.5);
    for (const [, list] of navOf(o)) for (const [screen] of list) for (const id of ["", ...(screen === "review" ? x.work.filter((w) => !w.live).map((w) => w.id) : DEEP[screen] ?? [])]) for (const seat of ["brand", "studio"]) {
      const html = draw(x, { screen, id, seat }); n++;
      assert.doesNotMatch(html, /undefined|NaN|\[object|Infinity/, `${b} ${o} ${screen} ${id}`); assert.equal((html.match(/data-nav="\w+" aria-current="true"/g)).length, 1); assert.equal((html.match(/<h1/g)).length, 1);
    }
  }
  assert.ok(n > 500); assert.ok(!has("ads", "herd") && has("campaign", "herd"));
});
test("no client name from the calls or the video is anywhere in the page", () => { for (const o of Object.keys(OUTCOMES)) for (const [, l] of navOf(o)) for (const [screen] of l) assert.doesNotMatch(draw(make(answers("northwind", o)), { screen }), /cosmix|perfora|bear house|graphite|₹/i); });
test("corners land on the 8px grid whatever the brand's CSS says", () => { for (const radius of [0, 3, 10, 18, 26, 40]) { const t = tokens({ ...s.kit, radius }); for (const k of ["--r", "--r-s"]) assert.equal(parseInt(t[k]) % 8, 0); } });

test("the ad numbers add up, for any number of days", () => {
  for (const b of Object.keys(BRANDS)) { const x = extra(make(answers(b, "ads"))); for (const n of [7, 14, 30]) {
    const all = total(x.live.map((a) => a.days), n), each = x.live.map((a) => total([a.days], n)); for (const k of ["spend", "views", "clicks", "sales", "money"]) assert.equal(all[k], each.reduce((t, a) => t + a[k], 0));
    assert.ok(Math.abs(all.earn - all.money / all.spend) < 1e-9); assert.ok(all.clicks < all.views && all.sales < all.clicks);
  } }
});
test("scenes: people only ever leave, and the next ad keeps the best and changes the worst", () => {
  const x = extra(ads); for (const a of x.live.filter((y) => y.kind === "video")) { const l = scenes(a, x.usual); l.reduce((p, q) => (assert.ok(q.left <= p), q.left), 100); const { keep: k, change: c } = nextOf(a, x.usual); assert.ok(k.gap > c.gap); }
  const n = ask(ads, { id: "v1", title: "Coffee", image: "x", by: "brand", n: 3, text: "Keep it" }); assert.equal(inTurn(n, "studio").length, inTurn(ads, "studio").length + 3); assert.equal(new Set(n.work.map((w) => w.id)).size, n.work.length);
});
test("listening: every share is counted from the same people", () => { for (const b of Object.keys(BRANDS)) {
  const x = extra(make(answers(b, "listening"))); for (const f of Object.keys(ASKS)) assert.equal(result(x.people, f).reduce((n, r) => n + r.n, 0), x.people.filter((p) => p[f]).length);
  for (const s of x.surveys) { const n = x.people.filter((p) => p.survey === s.id); assert.ok(n.length < s.sent); for (const f of s.asks) assert.ok(n.every((p) => p[f])); }
  assert.equal(x.asked.reduce((n, q) => n + q.n, 0), x.people.filter((p) => p.wonder).length); for (const i of x.insights) assert.ok(i.n > 5 && i.n < i.of && x.voices.some((v) => v.id === i.voice && v.lines.some(([who, t]) => who === "them" && t === i.quote)));
} });
test("owners start as the draft, and a typed or emptied name wins", () => {
  for (const [k, o] of Object.entries(OUTCOMES)) assert.equal(make(answers("northwind", k)).owners.studio, OWNERS[o.studio]);
  assert.equal(make(answers("northwind", "ads", { team: { crafeed: " Asha " } })).owners.studio, "Asha"); const none = make(answers("northwind", "ads", { team: { crafeed: "" } })); assert.equal(none.owners.studio, ""); assert.match(draw(none, { screen: "people" }), /placeholder="Add a name"/);
});
test("the herd: the crowd is a crowd and the empty ground is empty", () => { const { herd } = extra(s); assert.ok(near(herd, [0.74, 0.3]) > 10); assert.equal(near(herd, [0.2, 0.2]), 0); });
test("a week has one post a day on each page", () => { const x = make(answers("juniper", "posts")); for (const p of extra(x).pages) assert.deepEqual(x.work.filter((w) => w.page === p.id).map((w) => w.day), [0, 1, 2, 3, 4, 5, 6]); });
test("a choice is kept, can be taken back, and never touches the old shell", () => { const n = keep(cat, "win:t1", 2); assert.equal(n.set["win:t1"], 2); assert.deepEqual(cat.set, {}); assert.deepEqual(keep(n, "win:t1").set, {}); assert.match(draw(n, { screen: "tests", id: "t1" }), /is on your page/); });

test("approve finishes a piece and never touches the old shell", () => { assert.equal(act(s, { do: "approve", id: "h1", by: "brand" }).work[0].turn, "done"); assert.equal(s.work[0].turn, "brand"); });
test("send back needs a reason, changes the turn, makes a rule once", () => {
  assert.throws(() => back(s, "  "), /should change/); const n = back(s, "Less sky"), had = s.rules.length; assert.equal(n.work[0].turn, "studio"); assert.equal(n.rules.length, had + 1);
  assert.equal(back(make(answers("northwind", "campaign", { use: { ...use, teach: false } })), "Less sky").rules.length, had);
});
test("nobody acts out of turn", () => { for (const [what, id, by] of [["approve", "h1", "studio"], ["share", "h3", "brand"], ["approve", "h3", "brand"], ["approve", "h6", "brand"], ["share", "h1", "studio"]]) assert.throws(() => act(s, { do: what, id, by })); });
test("a first share is version 1, the next is version 2", () => { assert.equal(act(ads, { do: "share", id: "n4", by: "studio" }).work[3].v, 1); assert.equal(act(s, { do: "share", id: "h3", by: "studio" }).work[2].v, 2); });
test("the report names every piece", () => { const t = callNotes(s); for (const w of s.work) assert.ok(t.includes(w.title)); assert.match(t, /Street poster: 2 days late/); assert.match(callNotes(cat), /Winter drop: 9 with Mira Shah, 1 with Shubham, 4 done/); });
test("a batch is judged many at a time, and one reason becomes one rule", () => {
  const ids = inTurn(cat, "brand").map((w) => w.id), five = ids.slice(0, 5), n = act(cat, { do: "back", ids: five, by: "brand", why: ["Logo"] });
  assert.equal(n.rules.length, cat.rules.length + 1); assert.equal(learned(n).find((x) => x.rule === "Keep the print sharp").times, 5); assert.ok(act(cat, { do: "approve", ids, by: "brand" }).work.filter((w) => w.turn === "brand").length === 0);
  assert.throws(() => act(cat, { do: "approve", ids: [], by: "brand" }), /Pick/); assert.ok(rightFirst(cat).every((b) => b.right <= b.of));
});
test("going back to setup keeps the work, a new outcome starts again", () => { const n = act(s, { do: "approve", id: "h1", by: "brand" }); assert.equal(make(answers(), n).work[0].turn, "done"); assert.equal(make(answers("northwind", "posts"), n).work[0].id, "d1"); });
test("an edit touches only what it may", () => {
  const n = change(s, { kit: { accent: "#0000FF", radius: 900 }, words: { title: "Better pictures", nope: 1 }, work: [], owners: {} }); assert.deepEqual([n.kit.accent, n.kit.radius, n.words.title, n.work.length, n.words.nope], ["#0000FF", 40, "Better pictures", 6, undefined]);
  for (const css of ["a{background:url(x)}", "</style><script>"]) assert.throws(() => change(s, { css })); assert.throws(() => change(s, [])); assert.deepEqual(change(s, editable(s)), s);
});
test("typed words are never code", () => { const x = act({ ...s, name: "<img src=x>", short: "<u>", owners: { brand: "<b>", studio: "<i>" } }, { do: "say", id: "h1", by: "brand", text: "<script>1</script>" }); for (const [, l] of navOf("campaign")) for (const [screen] of l) assert.doesNotMatch(draw(x, { screen, id: screen === "review" ? "h1" : "", draft: '"><script>', find: '"><script>' }), /<script>|<img src=x>|<u>|<b><\//); });
test("plain edits and pasted answers", () => {
  assert.equal(quickEdit(s, "Make it dark").change.kit.dark, true); assert.equal(quickEdit(s, "Call the outcome Sell more boots").change.words.title, "Sell more boots"); assert.equal(quickEdit(s, "write a poem"), null);
  assert.deepEqual(pasted('Here:\n```json\n{"words":{"approve":"Yes"}}\n```').change, { words: { approve: "Yes" } }); assert.equal(pasted("make it red"), null); assert.throws(() => pasted("{nope"));
});
