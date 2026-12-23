// The three screens every company has, and the page of one piece of work.
import { OUTCOMES, STUDIOS, OWNERS } from "../../app/data.js";
import { inTurn, learned, rightFirst } from "../shell.js";
import { WEEK } from "../../app/samples.js";
import { esc, icon, btn, seg, chip, none, state, logo, face, face4, pic, talk, block } from "../parts.js";

/** Why a piece goes back: one tap each. */
const reasons = (c, w) => `<div class="why"><p>What should change?</p><div>${Object.keys(c.o.why).map((k) => `<button type="button" class="pick" data-act="why" data-v="${k}" aria-pressed="${c.v.why.includes(k)}">${k}</button>`).join("")}</div>${w ? "" : ""}</div>`;

export function review(c) {
  const { s, v } = c, turn = v.turn || c.seat, live = s.work.filter((w) => !w.live && (v.batch === "all" || w.batch === v.batch)), list = turn === "done" ? live.filter((w) => w.turn === "done") : inTurn(s, turn).filter((w) => live.includes(w));
  const count = (k) => live.filter((w) => w.turn === k).length, can = turn === c.seat;
  const name = { brand: c.seat === "brand" ? "Your turn" : "With " + s.short, studio: c.seat === "studio" ? "Your turn" : "With " + c.st.name, done: "Approved" }, order = c.seat === "brand" ? ["brand", "studio", "done"] : ["studio", "brand", "done"];
  const picked = v.picked.filter((id) => list.some((w) => w.id === id)), all = picked.length === list.length;
  return { body: `<div class="filters">${seg("Whose turn", "turn", order.map((k) => [k, name[k], count(k)]), turn)}${s.batches.length ? seg("Batch", "batch", [["all", "All"], ...s.batches.map((b) => [b.id, b.name])], v.batch) : ""}${can && list.length > 1 ? btn(all ? "none" : "all", all ? "Clear" : "Pick all", { cls: "end" }) : ""}</div>
${list.length ? `<div class="grid tiles">${list.map((w) => `<article class="tile${picked.includes(w.id) ? " picked" : ""}" data-key="${w.id}" data-id="${w.id}"><a href="${c.to("review", w.id)}" aria-label="Open ${esc(w.title)}">${face4(w)}<b>${esc(w.title)}</b><small>${w.colour ? esc(w.colour) : w.v > 1 ? "Version " + w.v : c.o.one[0].toUpperCase() + c.o.one.slice(1)}</small></a>${can ? `<button type="button" class="tick" data-act="tick" data-v="${w.id}" aria-pressed="${picked.includes(w.id)}" aria-label="Pick ${esc(w.title)}">${icon("check")}</button>` : state(c, w)}</article>`).join("")}</div>` : none("check", turn === c.seat ? "All clear. Nothing waits for you." : "Nothing here.")}
${picked.length ? `<div class="act" data-key="act" role="region" aria-label="Picked">${v.back ? reasons(c) : ""}<div><b>${picked.length} picked</b>${c.seat === "studio" ? btn("share", "Share with " + s.short, { cls: "main" }) : v.back ? btn("keep", "Cancel") + btn("send", s.words.back, { cls: "main" }) : btn("back", s.words.back) + btn("approve", s.words.approve, { ic: "check", cls: "main" })}</div></div>` : ""}` };
}

export function piece(c) {
  const { s, v } = c, w = s.work.find((x) => x.id === v.id), line = s.work.filter((x) => x.turn === w.turn && !x.live), at = line.indexOf(w), next = line[(at + 1) % line.length], prev = line[(at - 1 + line.length) % line.length], mine = w.turn === c.seat;
  const act = !mine ? "" : c.seat === "studio" ? (w.shared && c.outcome === "pictures" ? btn("share", "Made again", { v: "again" }) + btn("share", "Fixed by hand", { v: "hand", cls: "main" }) : btn("share", "Share with " + s.short, { cls: "main" }))
    : v.back ? btn("keep", "Cancel") + btn("send", s.words.back, { cls: "main" }) : btn("back", s.words.back) + btn("approve", s.words.approve, { ic: "check", cls: "main" });
  const show = w.says ? `<div class="answer card">${icon("user")}<p>${esc(w.title)}</p><blockquote>${esc(w.says[Math.min(w.v, 2) - 1])}</blockquote>${w.v > 1 ? `<details><summary>Version 1</summary><p>${esc(w.says[0])}</p></details>` : ""}</div>`
    : w.v > 1 ? `<div class="compare shared" style="--x:50%"><img src="${w.image}" alt=""><img src="${w.image}" alt="${esc(w.title)}, version ${w.v}"><span>Before</span><span>Now</span><input type="range" min="0" max="100" value="50" data-var="--x" aria-label="Compare the two versions"><i></i></div>` : `<div class="shown shared"><img src="${w.image}" alt="${esc(w.title)}"></div>`;
  const move = w.page && w.turn !== "done" ? `<div class="move"><p>Goes out on</p>${`<div class="seg" role="group" aria-label="Day">${WEEK.map((d, i) => `<button type="button" data-act="day" data-v="${w.id}=${i}" aria-pressed="${i === (s.set["day:" + w.id] ?? w.day)}">${d}</button>`).join("")}<i class="glide" data-js></i></div>`}</div>` : "";
  return { title: w.title, up: c.to("review"), tools: line.length > 1 && at >= 0 ? `<a class="round" href="${c.to("review", prev.id)}" aria-label="Previous">${icon("left")}</a><a class="round" href="${c.to("review", next.id)}" aria-label="Next">${icon("right")}</a>` : "",
    body: `<div class="detail"><div>${show}</div><div class="side"><p class="row">${state(c, w)}${w.colour ? chip(w.colour) : ""}</p>${act ? `<div class="do${v.back ? " open" : ""}">${v.back ? reasons(c, w) : ""}<div>${act}</div></div>` : ""}${move}${talk(c, w)}</div></div>` };
}

/** What the company has learned about the brand, and whether it helps. */
export function rules(c) {
  const list = learned(c.s).sort((a, b) => b.times - a.times), first = rightFirst(c.s);
  return `<div class="two wide"><section class="block"><header><h2>${c.st.name} follows ${list.length} rules</h2></header><ul class="card list">${list.map((r) => `<li><span class="ok">${icon("check")}</span><b>${esc(r.rule)}</b><small>${r.times ? `Learned from ${r.times} ${r.times === 1 ? "note" : "notes"}` : "From the start"}</small></li>`).join("")}</ul></section>
${block(first.length > 1 ? "Right the first time" : "How a rule is made", first.length > 1 ? `<div class="card steps">${first.map((b) => `<div class="meter"><span>${esc(b.name)}</span><b>${b.right} of ${b.of}</b><i style="--w:${(b.right / b.of) * 100}%"></i></div>`).join("")}</div>` : `<div class="card steps"><p>${icon("back")}You send something back and say why.</p><p>${icon("book")}The reason becomes a rule.</p><p>${icon("spark")}The next one follows it.</p></div>`)}</div>`;
}

/** Who owns what. Every name is a field: type over it and it changes everywhere. */
export function people(c) {
  const { s, v } = c, name = (id) => (id === "brand" ? s.owners.brand : id === s.studio ? s.owners.studio : v.team[id] ?? OWNERS[id]);
  const line = (id, mark, title, what) => `<li class="card person" data-key="${id}">${mark}<div><b>${esc(title)}</b><small>${esc(what)}</small></div><input class="name" data-who="${id}" value="${esc(name(id))}" maxlength="40" autocomplete="off" placeholder="Add a name" aria-label="Owner at ${esc(title)}"></li>`;
  const firm = (id) => line(id, `<span class="mark">${logo(id, c.dark)}</span>`, STUDIOS[id].name, Object.values(OUTCOMES).find((o) => o.studio === id).title);
  return `<p class="lead">Press a name to change it.</p>${block("On this shell", `<ul class="flow">${line("brand", face(s.name).replace('"face"', '"face xl"'), s.name, "The brand")}${firm(s.studio)}</ul>`)}${block("Everyone else", `<ul class="flow">${Object.keys(STUDIOS).filter((id) => id !== s.studio).map(firm).join("")}${line("sloosh", face("Sloosh").replace('"face"', '"face xl"'), "Sloosh", "Runs the shell")}</ul>`)}`;
}
