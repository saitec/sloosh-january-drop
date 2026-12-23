// Crafeed. This is Bridge: read the ads, turn that into ideas, make the next ones.
import { total, scenes, best, worst } from "../../app/samples.js";
import { nextOf } from "../shell.js";
import { esc, icon, btn, go, seg, chip, block, none, pic, stat, than, meter, bars, hero, num, cash, pct, day, player, strip, now, talk } from "../parts.js";

export const nav = [
  ["Results", [["overview", "Overview", "home"], ["best", "Best ads", "star"], ["videos", "Videos", "play"], ["pictures", "Pictures", "image"], ["catalog", "Catalog", "tag"]]],
  ["Make", [["next", "Next ads", "bulb"], ["launch", "Launch", "rocket"]]],
];
const DAYS = [[7, "7 days"], [14, "14 days"], [30, "30 days"]], LONG = 27;
const range = (c) => seg("Days", "days", DAYS, c.v.days), back = (n) => "$" + n.toFixed(2);
const nums = (c, a) => total([a.days], c.v.days), usual = (c, kind) => total(c.x.live.filter((a) => a.kind === kind).map((a) => a.days), c.v.days);
const RANKS = { earn: ["Money back", (c, a) => nums(c, a).earn, back], sales: ["Sales", (c, a) => nums(c, a).sales, num], ctr: ["Clicks", (c, a) => nums(c, a).ctr, pct] };
/** The ad in two short lines. */
const verdict = (c, a) => { if (a.kind === "video") { const all = scenes(a, c.x.usual), b = best(all), w = worst(all); return w.gap > -0.03 ? `Holds people all the way. Best at the ${b.name.toLowerCase()}.` : `Holds people at the ${b.name.toLowerCase()}. Loses them at the ${w.name.toLowerCase()}.`; } const n = nums(c, a), u = usual(c, "picture"); return n.earn > u.earn ? "Earns more than your usual picture." : "Earns less than your usual picture."; };

const card = (c, a, extra = "") => { const n = nums(c, a), u = usual(c, a.kind), w = c.x.usual;
  return `<article class="ad card" data-key="${a.id}"><a href="${c.to(a.kind === "video" ? "videos" : "pictures", a.id)}" class="cover" data-id="${a.id}">${pic(a.image)}<span class="row">${chip(a.on ? "Live" : "Off", a.on ? "good" : "")}${extra}</span><p>${verdict(c, a)}</p></a>
<h3>${esc(a.title)}</h3><dl class="mini">${stat("Money back", back(n.earn), "", than(n.earn, u.earn))}${stat("Spent", cash(n.spend))}${stat("Cost per sale", n.sales ? cash(n.each) : "None yet")}</dl>
${a.kind === "video" ? `<div class="meters">${meter("Stopped to watch", a.watch[0], 50, w[0], a.watch[0] + "%")}${meter("Watched the start", a.watch[1], 50, w[1], a.watch[1] + "%")}${meter("Watched most of it", a.watch[3], 50, w[3], a.watch[3] + "%")}</div><div class="pair">${go(c.to("videos", a.id), "Scenes", { ic: "film" })}${go(c.to("videos", a.id + "/days"), "Days", { ic: "chart" })}</div>` : `<div class="meters">${meter("Clicked", n.ctr, 3, u.ctr, pct(n.ctr))}</div><div class="pair">${go(c.to("pictures", a.id), "Day by day", { ic: "chart" })}</div>`}</article>`; };

function overview(c) {
  const { v, x } = c, t = total(x.live.map((a) => a.days), v.days), rows = Array.from({ length: v.days }, (_, i) => { const k = 30 - v.days + i, d = total(x.live.map((a) => [a.days[k]]), 1); return { n: d.sales, spend: d.spend, ago: 30 - k }; });
  const top = [...x.live].sort((a, b) => nums(c, b).earn - nums(c, a).earn).slice(0, 4), on = x.live.filter((a) => a.on).length;
  return { tools: btn("notes", "Share report", { ic: "copy" }), body: `${hero(c, total(x.live.map((a) => a.days)).earn, back)}
${block("How the ads are doing", `<dl class="card stats">${stat("Live ads", `${on} of ${x.live.length}`)}${stat("Spent", cash(t.spend), "Spend")}${stat("Sales", num(t.sales), "Purchases")}${stat("Money back for $1", back(t.earn), "ROAS")}${stat("Cost per sale", cash(t.each), "CPP")}${stat("Cost of 1,000 views", cash(t.cpm), "CPM")}${stat("Cost per click", cash(t.cpc), "CPC")}${stat("Bought after a click", pct(t.cvr), "CVR")}${stat("Watched the start", pct(x.usual[1]), "Hook rate")}${stat("Watched most of it", pct(x.usual[3]), "Hold rate")}${v.more ? stat("Money in", cash(t.money), "Revenue") + stat("Average basket", cash(t.basket), "AOV") + stat("Clicked", pct(t.ctr), "CTR") + stat("Stopped to watch", pct(x.usual[0]), "Thumbstop") + stat("Seen", num(t.views), "Impressions") : ""}</dl>${btn("ui", v.more ? "Show less" : "Show more numbers", { v: "more=" + (v.more ? "" : 1), cls: "text" })}`, range(c))}
${block("Sales each day", `<div class="card chart">${bars(rows, { name: "Sales each day", say: (r) => `${day(r.ago)}: ${r.n} sales, ${cash(r.spend)} spent` })}<p><span>${day(rows[0].ago)}</span><span>${day(1)}</span></p></div>`)}
${block("Best ads", `<div class="grid four">${top.map((a, i) => `<a class="rank" data-key="${a.id}" data-id="${a.id}" href="${c.to(a.kind === "video" ? "videos" : "pictures", a.id)}">${pic(a.image)}<i>${i + 1}</i><b>${esc(a.title)}</b><small>${back(nums(c, a).earn)} back for $1</small></a>`).join("")}</div>`, go(c.to("best"), "See all", { cls: "text" }))}` };
}
function bestAds(c) {
  const [, of, show] = RANKS[c.v.rank] ?? RANKS.earn, list = [...c.x.live].sort((a, b) => of(c, b) - of(c, a)), top = of(c, list[0]);
  return `<div class="filters">${seg("Rank by", "rank", Object.entries(RANKS).map(([k, r]) => [k, r[0]]), c.v.rank)}<span class="end">${range(c)}</span></div>
<ol class="board">${list.map((a, i) => `<li data-key="${a.id}"><a data-id="${a.id}" href="${c.to(a.kind === "video" ? "videos" : "pictures", a.id)}"><i>${i + 1}</i>${pic(a.image)}<span><b>${esc(a.title)}</b><small>${a.kind === "video" ? "Video" : "Picture"}</small></span><span class="run" style="--w:${((of(c, a) / top) * 100).toFixed(1)}%"></span><strong>${show(of(c, a))}</strong></a></li>`).join("")}</ol>`;
}
const listOf = (kind) => (c) => {
  if (c.v.id) return kind === "video" ? video(c) : picture(c);
  const { v } = c, list = c.x.live.filter((a) => a.kind === kind && (v.show === "all" || a.on === (v.show === "on")) && (v.goal === "all" || a.goal === v.goal) && a.title.toLowerCase().includes(v.find.toLowerCase())).sort((a, b) => nums(c, b).earn - nums(c, a).earn);
  return `<div class="filters">${seg("Show", "show", [["all", "All"], ["on", "Live"], ["off", "Off"]], v.show)}${seg("Goal", "goal", [["all", "Any goal"], ["Sales", "Sales"], ["New people", "New people"]], v.goal)}<label class="find">${icon("search")}<input id="find" type="search" value="${esc(v.find)}" placeholder="Find an ad" aria-label="Find an ad"></label><span class="end">${range(c)}</span></div>
${list.length ? `<div class="grid three">${list.map((a) => card(c, a, chip(a.goal))).join("")}</div>` : none("search", "No ad matches that.")}`;
};
const byDay = (c, a) => { const rows = a.days.map((d, i) => ({ ...d, ago: 30 - i })).slice(-c.v.days).filter((d) => d.spend), t = nums(c, a); return `<div class="card chart">${bars(rows.map((r) => ({ ...r, n: r.sales })), { name: "Sales each day", say: (r) => `${day(r.ago)}: ${r.n} sales` })}</div>
<div class="card scroll"><table><thead><tr><th>Day</th><th>Spent</th><th>Seen</th><th>Clicks</th><th>Sales</th><th>Back for $1</th></tr></thead><tbody>${[...rows].reverse().map((r) => `<tr><th>${day(r.ago)}</th><td>${cash(r.spend)}</td><td>${num(r.views)}</td><td>${r.clicks}</td><td>${r.sales}</td><td>${back(r.money / r.spend)}</td></tr>`).join("")}</tbody><tfoot><tr><th>All</th><td>${cash(t.spend)}</td><td>${num(t.views)}</td><td>${num(t.clicks)}</td><td>${t.sales}</td><td>${back(t.earn)}</td></tr></tfoot></table></div>`; };
const against = (c, a) => { const n = nums(c, a), u = usual(c, a.kind), w = c.x.usual; return `<dl class="card stats bench">${stat("Money back for $1", back(n.earn), "", than(n.earn, u.earn))}${stat("Cost per sale", n.sales ? cash(n.each) : "None yet", "", n.sales ? than(n.each, u.each, true) : "")}${a.watch ? stat("Stopped to watch", a.watch[0] + "%", "", than(a.watch[0], w[0])) + stat("Watched the start", a.watch[1] + "%", "", than(a.watch[1], w[1])) + stat("Watched most of it", a.watch[3] + "%", "", than(a.watch[3], w[3])) : stat("Spent", cash(n.spend))}${stat("Clicked", pct(n.ctr), "", than(n.ctr, u.ctr))}${stat("Bought after a click", pct(n.cvr), "", than(n.cvr, u.cvr))}</dl>`; };

function video(c) {
  const { v, x, s } = c, [id, tab = "scenes"] = v.id.split("/"), a = x.live.find((y) => y.id === id) ?? x.live[0], all = scenes(a, x.usual).map((p) => ({ ...p, mood: p.gap > 0.03 ? "good" : p.gap < -0.03 ? "bad" : "" })), p = now(all, v.t), plan = nextOf(a, x.usual);
  const mood = (q) => (q.mood === "good" ? chip("Holds people", "good", "up") : q.mood === "bad" ? chip("Loses people", "bad", "down") : chip("As usual"));
  return { title: a.title, up: c.to("videos"), tools: `<div class="seg" role="group" aria-label="Show">${[["", "Scenes"], ["/days", "Days"]].map(([k, l]) => `<a href="${c.to("videos", a.id + k)}" aria-current="${(tab === "days") === !!k}">${l}</a>`).join("")}<i class="glide" data-js></i></div>`,
    body: `<div class="detail film-page"><div class="stick"><div class="shared">${player(all, LONG, v)}</div><div class="card nowon" aria-live="off"><p class="row"><b>${p.name}</b>${mood(p)}</p><p>${esc(p.says)}</p><small>${p.lost} in 100 leave here. ${p.left} stay.</small></div></div>
<div class="flow">${tab === "days" ? block("Day by day", byDay(c, a), range(c)) : `${block("Who is still watching", `<div class="card pad">${strip(all, LONG, v, { now: a.watch, usual: x.usual })}<p class="key"><span class="k1">This ad</span><span class="k2">Your usual ad</span><span>Drag to look around</span></p></div>`)}
<section class="card plan"><div><small>Keep</small>${pic(plan.keep.image)}<b>${plan.keep.name}</b></div>${icon("plus")}<div class="new"><small>Change</small>${pic(plan.change.image)}<b>${plan.change.name}</b></div><div><h2>Make it better</h2><p>Three new ads. Same ${plan.keep.name.toLowerCase()}, new ${plan.change.name.toLowerCase()}.</p>${btn("make", "Make 3 ads", { v: a.id, ic: "spark", cls: "main" })}</div></section>
${block("Next to your usual video", against(c, a), range(c))}
${block("Scene by scene", `<ol class="scenes">${all.map((q) => `<li><button type="button" class="card" data-act="seek" data-v="${q.from}" aria-pressed="${q === p}">${pic(q.image)}<span><small>${q.from}–${q.to}s</small><b>${q.name}</b><span>${esc(q.says)}</span></span><span>${mood(q)}${chip(q.tag)}</span></button></li>`).join("")}</ol>`)}`}
${talk(c, s.work.find((w) => w.id === a.id), "Notes for the makers")}</div></div>` };
}
function picture(c) {
  const a = c.x.live.find((y) => y.id === c.v.id) ?? c.x.live.at(-1);
  return { title: a.title, up: c.to("pictures"), body: `<div class="detail film-page"><div class="stick"><div class="shown shared"><img src="${a.image}" alt="${esc(a.title)}"></div></div><div class="flow">${block("Next to your usual picture", against(c, a), range(c))}${block("Day by day", byDay(c, a))}${talk(c, c.s.work.find((w) => w.id === a.id), "Notes for the makers")}</div></div>` };
}
function catalog(c) {
  const list = c.x.products.map((p) => ({ ...p, t: total([p.days], c.v.days) })).sort((a, b) => b.t.earn - a.t.earn), all = total(list.map((p) => p.days), c.v.days), top = list[0].t.earn, low = [...list].filter((p) => p.t.earn > all.earn).sort((a, b) => a.t.spend - b.t.spend)[0] ?? list[0];
  return `<div class="filters"><p class="lead">These ads fill themselves from your shop.</p><span class="end">${range(c)}</span></div><section class="card tip">${pic(low.image)}<div><h2>Show ${esc(low.title)} more</h2><p>It brings back ${back(low.t.earn)} for each $1. Only ${Math.round((low.t.spend / all.spend) * 100)}% of the money goes to it.</p></div>${c.s.set["push:" + low.id] ? chip("Asked", "good", "check") : btn("push", "Ask " + c.st.name, { v: low.id, cls: "main" })}</section>
<ol class="board">${list.map((p, i) => `<li data-key="${p.id}"><div><i>${i + 1}</i>${pic(p.image)}<span><b>${esc(p.title)}</b><small>${cash(p.t.spend)} spent, ${p.t.sales} sales</small></span><span class="run" style="--w:${((p.t.earn / top) * 100).toFixed(1)}%"></span><strong>${back(p.t.earn)}</strong></div></li>`).join("")}</ol>`;
}
function next(c) {
  const list = c.x.live.filter((a) => a.kind === "video").sort((a, b) => nums(c, b).earn - nums(c, a).earn).slice(0, 3);
  return `<p class="lead">Each idea keeps what worked and changes what did not.</p><div class="flow">${list.map((a) => { const { keep, change } = nextOf(a, c.x.usual), n = c.s.work.filter((w) => w.from === a.id).length; return `<section class="card plan" data-key="${a.id}"><div><small>Keep</small>${pic(keep.image)}<b>${keep.name}</b></div>${icon("plus")}<div class="new"><small>Change</small>${pic(change.image)}<b>${change.name}</b></div><div><h2>${esc(a.title)}, again</h2><p>${Math.round(Math.abs(keep.gap) * 100)}% more people stay for the ${keep.name.toLowerCase()} than usual. ${change.lost} in 100 leave at the ${change.name.toLowerCase()}.</p><p class="row">${btn("make", n ? "Make 3 more" : "Make 3 ads", { v: a.id, ic: "spark", cls: "main" })}${n ? go(c.to("review"), `${n} being made`, { cls: "text" }) : go(c.to("videos", a.id), "See the ad", { cls: "text" })}</p></div></section>`; }).join("")}</div>`;
}
function launch(c) {
  const ready = c.s.work.filter((w) => w.turn === "done" && !w.live && !c.s.set["live:" + w.id]), out = c.s.work.filter((w) => c.s.set["live:" + w.id]), wait = c.s.work.filter((w) => w.turn === "brand").length;
  return `${block("Ready to go", ready.length ? `<div class="grid four">${ready.map((w) => `<article class="rank" data-key="${w.id}">${pic(w.image)}<b>${esc(w.title)}</b><small>Approved</small>${c.seat === "studio" ? btn("live", "Launch", { v: w.id, ic: "rocket", cls: "main" }) : ""}</article>`).join("")}</div>${c.seat === "brand" ? `<p class="lead">${c.st.name} launches these.</p>` : ""}` : `${none("rocket", wait ? "Approve an ad and it waits here." : "Everything is out.")}`, wait ? go(c.to("review"), `${wait} to review`, { cls: "text" }) : "")}
${out.length ? block("Just launched", `<div class="grid four">${out.map((w) => `<article class="rank" data-key="${w.id}">${pic(w.image)}<b>${esc(w.title)}</b><small>First numbers tomorrow</small></article>`).join("")}</div>`) : ""}
${block("Live now", `<div class="grid six">${c.x.live.filter((a) => a.on).map((a) => `<a class="rank" data-id="${a.id}" href="${c.to(a.kind === "video" ? "videos" : "pictures", a.id)}">${pic(a.image)}<b>${esc(a.title)}</b></a>`).join("")}</div>`)}`;
}
export const screens = { overview, best: bestAds, videos: listOf("video"), pictures: listOf("picture"), catalog, next, launch };
