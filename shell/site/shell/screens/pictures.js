// KTLG: watch the shop at night, make new pictures in batches, race them, keep the one that sells.
import { esc, icon, btn, go, chip, block, pic, hero, num } from "../parts.js";
import { rightFirst, isLate } from "../shell.js";

export const nav = [["Shop", [["overview", "Overview", "home"], ["night", "Last night", "moon"]]], ["Pictures", [["batches", "Batches", "layers"], ["tests", "Tests", "flask"]]]];
const best = (t) => t.takes.reduce((a, b) => (b.rate > a.rate ? b : a));

const batch = (c, b) => { const w = c.s.work.filter((x) => x.batch === b.id), n = (k) => w.filter((x) => x.turn === k).length, mine = n(c.seat), late = w.filter(isLate).length;
  return `<li class="card batch" data-key="${b.id}"><div class="stack">${w.slice(0, 3).map((x, i) => `<span style="--i:${i}">${pic(x.image)}</span>`).join("")}</div><div><h3>${esc(b.name)}</h3><small>${w.length} products</small></div>
<div class="split" role="img" aria-label="${n("done")} done, ${n("brand")} with ${esc(c.s.short)}, ${n("studio")} with KTLG">${[["done", "Done"], ["brand", c.seat === "brand" ? "With you" : "With " + c.s.short], ["studio", c.seat === "studio" ? "With you" : "With KTLG"]].filter(([k]) => n(k)).map(([k, l]) => `<span class="${k}" style="flex:${n(k)}"><b>${n(k)}</b><small>${esc(l)}</small></span>`).join("")}</div>
${late ? chip(`${late} late`, "bad", "clock") : ""}${mine ? btn("open", `Review ${mine}`, { v: b.id, cls: "main" }) : n("done") === w.length ? chip("Done", "good", "check") : btn("open", "Open", { v: b.id })}</li>`; };
const race = (c, t, full) => { const win = best(t), live = c.s.set["win:" + t.id] ?? 0, top = Math.max(...t.takes.map((k) => k.rate));
  return `<div class="race${full ? " full" : ""}">${t.takes.map((k) => `<div class="${k === win ? "win" : ""}${k.k === live ? " live" : ""}">${full ? pic(k.image, "", ["", "scale:1.5", "scale:-1 1", "filter:sepia(.32) brightness(1.08)"][k.k]) : ""}<span>${esc(k.name)}</span><i style="--w:${((k.rate / top) * 100).toFixed(1)}%"></i><b>${k.rate.toFixed(1)}%</b>${full ? (k.k === live ? chip("On your page", "good", "check") : k === win && !t.left ? btn("win", "Use this one", { v: `${t.id}=${k.k}`, cls: "main" }) : "") : ""}</div>`).join("")}</div>`; };
const say = (c, t) => { const w = best(t), live = c.s.set["win:" + t.id]; return t.left ? `${t.left} days to go` : live !== undefined ? `${w.name} is on your page` : w.k === 0 ? "Your picture still wins" : `${w.name} sells ${Math.round((w.rate / t.takes[0].rate - 1) * 100)}% more`; };
const test = (c, t) => `<a class="card test" data-key="${t.id}" data-id="${t.id}" href="${c.to("tests", t.id)}"><span class="row">${pic(t.image)}<span><b>${esc(t.title)}</b><small>${say(c, t)}</small></span></span>${race(c, t)}</a>`;

const overview = (c) => { const first = rightFirst(c.s), won = c.x.tests.filter((t) => !t.left && best(t).k && c.s.set["win:" + t.id] === undefined);
  return { tools: btn("notes", "Share report", { ic: "copy" }), body: `${hero(c, c.o.now, (n) => n.toFixed(1) + "%")}
${won.length ? block(`${won.length} new ${won.length === 1 ? "picture beats" : "pictures beat"} yours`, `<div class="grid three">${won.slice(0, 3).map((t) => test(c, t)).join("")}</div>`, go(c.to("tests"), "See all tests", { cls: "text" })) : ""}
${block("Batches", `<ul class="flow">${c.s.batches.slice(0, 2).map((b) => batch(c, b)).join("")}</ul>`, go(c.to("batches"), "See all", { cls: "text" }))}
${block("Right the first time", `<div class="card chart cols">${first.map((b) => `<div style="--h:${(b.right / b.of) * 100}%"><b>${b.right} of ${b.of}</b><i></i><span>${esc(b.name)}</span></div>`).join("")}</div>`, go(c.to("rules"), "See the rules", { cls: "text" }))}` }; };
const night = (c) => `<p class="lead">KTLG looks at your shop while you sleep. This is what it found.</p><ul class="flow">${c.x.night.map((n) => { const asked = c.s.set["night:" + n.id]; return `<li class="card find-row" data-key="${n.id}">${pic(n.image)}<span class="spot">${icon(n.icon)}</span><div><h3>${esc(n.title)}</h3><p>${esc(n.text)}</p><small>${esc(n.product)}</small></div>${asked ? chip("New pictures are being made", "good", "check") : btn("night", "Make new pictures", { v: n.id, cls: "main" })}</li>`; }).join("")}</ul>`;
const batches = (c) => `<ul class="flow">${c.s.batches.map((b) => batch(c, b)).join("")}</ul>`;
function tests(c) {
  if (!c.v.id) return `<p class="lead">Shoppers see different pictures. The one that sells stays.</p><div class="grid two-up">${c.x.tests.map((t) => test(c, t)).join("")}</div>`;
  const t = c.x.tests.find((y) => y.id === c.v.id) ?? c.x.tests[0];
  return { title: t.title, up: c.to("tests"), body: `<section class="card tip"><div><h2>${say(c, t)}</h2><p>${num(t.seen)} shoppers looked. The number is how many of each 100 add it to their cart.</p></div>${c.s.set["win:" + t.id] !== undefined ? btn("win", "Go back to my picture", { v: t.id + "=" }) : ""}</section>${race(c, t, true)}` };
}
export const screens = { overview, night, batches, tests };
