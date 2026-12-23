// 4Lunches: asks a brand's customers, listens to the answers, and says what they mean.
// Every share on these screens is counted from the same list of customers, so two screens cannot disagree.
import { STUDIOS } from "../../app/data.js";
import { ASKS, PEOPLE_KINDS, SCORE, base, result, average } from "../../app/samples.js";
import { esc, icon, btn, go, seg, chip, block, none, hero, bars, meter, stat, wave, clock, day, num, roll } from "../parts.js";

export const nav = [["Listen", [["overview", "Overview", "home"], ["surveys", "Surveys", "megaphone"], ["voices", "Answers", "headset"]]], ["Learn", [["insights", "Insights", "bulb"], ["customers", "Customers", "user"], ["questions", "Questions", "search"]]]];
const part = (n, of) => Math.round((n / of) * 100) + "%", plural = (n, one, many = one + "s") => `${num(n)} ${n === 1 ? one : many}`;
const open = (c) => c.x.asked.filter((q) => !c.s.set["answered:" + q.id]);
/** One question and how people answered it. With `all`, a line shows everyone's answer next to this group's. */
function answers(rows, field, all) {
  const list = result(rows, field), of = base(rows, field).length, usual = all && Object.fromEntries(result(all, field).map((r) => [r.name, r.share]));
  return of ? `<section class="card pad"><header class="q"><h3>${ASKS[field].ask}</h3><small>${plural(of, "person", "people")}</small></header><div class="meters">${list.map((r) => meter(r.name, r.share, 100, usual?.[r.name], part(r.n, of), "Everyone")).join("")}</div></section>` : "";
}
const found = (c, i, cls = "") => {
  const v = c.x.voices.find((x) => x.id === i.voice), gave = c.s.set["gave:" + i.id], to = i.to && STUDIOS[c.x.companies[i.to]].name;
  return `<li class="card found ${cls}" data-key="${i.id}"><strong>${roll(part(i.n, i.of))}</strong><h3>${esc(i.title)}</h3><q>${esc(i.quote)}</q><small>${v.who}, one of ${i.n} who said it. ${i.of} were asked.</small>${cls ? "" : `<p class="todo">${icon("rocket")}${esc(i.todo)}</p><div class="row">${gave ? chip(to ? `With ${to}` : "With your team", "good", "check") + (to ? go(`#${i.to}/review`, "See it there", { cls: "text" }) : btn("gave", "Take it back", { v: i.id, cls: "text" })) : btn(to ? "give" : "gave", to ? `Give to ${to}` : "Give to my team", { v: i.id, cls: "main" })}${go(c.to("voices", v.id), "Listen", { ic: "play" })}</div>`}</li>`;
};

function overview(c) {
  const left = open(c), days = Array.from({ length: 30 }, (_, i) => ({ at: 29 - i, n: c.x.people.filter((p) => p.ago === 29 - i).length }));
  return { tools: btn("notes", "Share report", { ic: "copy" }), body: `${hero(c, c.x.people.length, num)}
${block("What we heard", `<ul class="grid three">${c.x.insights.slice(0, 3).map((i) => found(c, i, "short")).join("")}</ul>`, go(c.to("insights"), "See all", { cls: "text" }))}
${left.length ? `<a class="card tip" href="${c.to("questions")}"><span class="spot">${icon("search")}</span><div><h3>${left.length} customer ${left.length === 1 ? "question has" : "questions have"} no answer yet</h3><p>Most asked: ${esc(left[0].text)}</p></div></a>` : ""}
${block("Answers each day", `<div class="card chart">${bars(days, { name: "Answers each day", say: (x) => `${day(x.at)}: ${plural(x.n, "answer")}` })}<p><span>${day(29)}</span><span>${day(0)}</span></p></div>`)}` };
}
function surveys(c) {
  const one = c.x.surveys.find((s) => s.id === c.v.id), rows = (s) => c.x.people.filter((p) => p.survey === s.id);
  if (one) { const list = rows(one); return { title: one.name, up: c.to("surveys"), body: `<dl class="card stats bench">${stat("Asked", num(one.sent))}${stat("Answered", num(list.length))}${stat("Who answered", part(list.length, one.sent))}${stat(SCORE, average(list), "Out of 10")}</dl><div class="grid two-up">${one.asks.map((f) => answers(list, f)).join("")}</div>` }; }
  const mine = c.s.work.filter((w) => w.turn === "brand").length, ok = c.s.work.filter((w) => w.turn === "done").length;
  return `<ul class="flow">${c.x.surveys.map((s) => `<li class="card find-row" data-key="${s.id}"><span class="spot">${icon("megaphone")}</span><div><h3>${s.name}</h3><p>${s.when}</p></div><div class="reply">${meter(`${num(rows(s).length)} of ${num(s.sent)} answered`, rows(s).length, s.sent, 0, part(rows(s).length, s.sent))}</div>${go(c.to("surveys", s.id), "See answers")}</li>`).join("")}
<li class="card find-row" data-key="next"><span class="spot next">${icon("plus")}</span><div><h3>${c.x.next}</h3><p>Goes out when you approve the questions</p></div><div class="reply">${meter(`${ok} of ${c.s.work.length} questions ready`, ok, c.s.work.length, 0, part(ok, c.s.work.length))}</div>${mine ? go(c.to("review"), "Review", { cls: "main" }) : go(c.to("review"), "See questions")}</li></ul>`;
}
function voices(c) {
  const one = c.x.voices.find((y) => y.id === c.v.id);
  if (one) {
    const each = one.long / one.lines.length, at = Math.min(one.lines.length - 1, Math.floor(c.v.t / each)), i = c.x.insights.find((x) => x.voice === one.id);
    return { title: `${one.who}, ${one.topic.toLowerCase()}`, up: c.to("voices"), body: `<div class="voice"><section class="card listen"><button type="button" class="play" data-act="play" aria-label="${c.v.play ? "Pause" : "Play"}">${icon(c.v.play ? "pause" : "play")}</button>${wave(one.id, one.long, c.v)}<span class="time"><b data-clock>${clock(c.v.t)}</b> / ${clock(one.long)}</span></section>
<p class="row">${chip(PEOPLE_KINDS[one.group])}${chip(`${one.score} out of 10`)}${chip(c.x.surveys.find((s) => s.id === one.survey).name)}</p>
<ol class="lines">${one.lines.map(([who, t], k) => `<li class="${who}${k === at ? " on" : ""}"><button type="button" data-act="seek" data-v="${(k * each).toFixed(1)}"><small>${who === "us" ? esc(c.s.short) : one.who}</small><span>${esc(t)}</span></button></li>`).join("")}</ol>
${i ? `<a class="card tip" href="${c.to("insights")}"><span class="spot">${icon("bulb")}</span><div><h3>${esc(i.title)}</h3><p>${plural(i.n, "person", "people")} said the same.</p></div></a>` : ""}</div>` };
  }
  const show = c.v.show, list = c.x.voices.filter((l) => show === "all" || l.group === show);
  return `<div class="filters">${seg("Who", "show", [["all", "All"], ...Object.entries(PEOPLE_KINDS)], show)}</div><ul class="card list voices">${list.map((l) => `<li data-key="${l.id}"><a href="${c.to("voices", l.id)}"><span class="face">${l.who[0]}</span><span><b>${l.who}</b><small>${l.topic}</small></span><span class="tiny" aria-hidden="true">${wave(l.id, l.long, { t: 0 }).match(/<div>.*?<\/div>/s)[0]}</span><small>${PEOPLE_KINDS[l.group]}, ${clock(l.long)}</small>${chip(`${l.score} of 10`)}</a></li>`).join("")}</ul><p class="lead">${list.length} of ${num(c.x.people.length)} answers, picked by 4Lunches.</p>`;
}
const insights = (c) => `<p class="lead">What customers keep saying, and what to do about it.</p><ul class="grid two-up">${c.x.insights.map((i) => found(c, i)).join("")}</ul>`;
function customers(c) {
  const { people } = c.x, g = c.v.show, rows = g === "all" ? people : people.filter((p) => p.group === g), top = (f) => result(rows, f)[0]?.name;
  return `<div class="filters">${seg("Who", "show", [["all", "Everyone", people.length], ...Object.entries(PEOPLE_KINDS).map(([k, n]) => [k, n, people.filter((p) => p.group === k).length])], g)}</div>
<dl class="card stats bench">${stat("People heard", num(rows.length), g === "all" ? "" : part(rows.length, people.length) + " of everyone")}${stat(SCORE, average(rows), "Out of 10")}${g === "quiet" ? stat("Stopped because", top("left")) + stat("Would come back for", top("back")) : stat("Buy because", top("why")) + stat("Found you through", top("found"))}</dl>
<div class="grid two-up">${Object.keys(ASKS).map((f) => answers(rows, f, g === "all" ? null : people)).join("")}</div>${g === "all" || g === "quiet" ? "" : `<p class="lead">The thin line is everyone.</p>`}`;
}
function questions(c) {
  const left = open(c).length;
  return `${left ? `<p class="lead">What customers asked while we listened. Mark one when your site answers it.</p>` : none("check", "Every question has an answer.")}<ul class="flow">${c.x.asked.map((q) => { const ok = c.s.set["answered:" + q.id]; return `<li class="card find-row${ok ? " off" : ""}" data-key="${q.id}"><strong class="count">${q.n}</strong><div><h3>${esc(q.text)}</h3><p>Asked most by: ${PEOPLE_KINDS[q.most].toLowerCase()}</p></div>${ok ? chip("Answered", "good", "check") + btn("answered", "Not yet", { v: q.id }) : btn("answered", "We answered it", { v: q.id, ic: "check" })}</li>`; }).join("")}</ul>`;
}
export const screens = { overview, surveys, voices, insights, customers, questions };
