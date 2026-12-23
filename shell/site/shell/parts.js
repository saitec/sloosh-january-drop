// The small pieces every screen is built from. Each one gives back HTML.
import { esc } from "./theme.js";
import { icon } from "./icons.js";
import { STUDIOS } from "../app/data.js";
import { inTurn, dueText, isLate } from "./shell.js";
import { rnd } from "../app/samples.js";
export { esc, icon };

export const logo = (id, onDark) => { const s = STUDIOS[id]; return `<img class="logo-${id}" src="studios/${onDark && s.dark ? s.dark : s.logo}.webp" alt="${s.name}" style="aspect-ratio:${s.wide}">`; };
/** A number whose digits roll to their new value. */
export const roll = (t) => `<span class="roll"><span class="sr">${t}</span><span aria-hidden="true">${[...String(t)].map((c) => (/\d/.test(c) ? `<i style="--n:${c}"></i>` : `<s>${c}</s>`)).join("")}</span></span>`;
export const face = (name) => `<span class="face" aria-hidden="true">${esc(name.split(" ").map((x) => x[0]).join("").slice(0, 2).toUpperCase())}</span>`;
export const btn = (act, label, { ic, cls = "", v } = {}) => `<button type="button" class="btn ${cls}" data-act="${act}"${v === undefined ? "" : ` data-v="${esc(v)}"`}>${ic ? icon(ic) : ""}<span>${esc(label)}</span></button>`;
export const go = (href, label, { ic, cls = "" } = {}) => `<a class="btn ${cls}" href="${href}">${ic ? icon(ic) : ""}<span>${esc(label)}</span></a>`;
/** One choice out of a few. The highlight slides. */
export const seg = (label, key, options, on) => `<div class="seg" role="group" aria-label="${esc(label)}">${options.map(([v, l, n]) => `<button type="button" data-act="ui" data-v="${key}=${esc(v)}" aria-pressed="${String(v) === String(on)}">${esc(l)}${n === undefined ? "" : `<small>${n}</small>`}</button>`).join("")}<i class="glide" data-js></i></div>`;
export const pic = (src, cls = "", style = "") => `<span class="pic ${cls}"><img src="${src}" alt="" loading="lazy"${style ? ` style="${style}"` : ""}></span>`;
export const chip = (t, kind = "", ic) => `<span class="chip ${kind}">${ic ? icon(ic) : ""}${esc(t)}</span>`;
export const block = (title, inner, side = "") => `<section class="block"><header><h2>${esc(title)}</h2>${side}</header>${inner}</section>`;
export const none = (ic, t) => `<div class="none">${icon(ic)}<p>${esc(t)}</p></div>`;

// ---- numbers ----
export const num = (n) => Math.round(n).toLocaleString("en-US");
export const cash = (n) => "$" + (n >= 100 ? num(n) : n.toFixed(2));
export const pct = (n) => (n >= 10 ? Math.round(n) : n.toFixed(1)) + "%";
/** Better or worse than the usual. `low` means less is better. Says it in words and an arrow, never by colour alone. */
export function than(now, usual, low) {
  const d = Math.round((now / usual - 1) * 100); if (!usual || !now || !d) return `<em class="than">Same as usual</em>`;
  return `<em class="than ${d > 0 !== !!low ? "good" : "bad"}"><i style="rotate:${d > 0 ? 0 : 180}deg">${icon("up")}</i>${Math.abs(d)}%<span class="sr"> ${d > 0 ? "above" : "below"} usual</span></em>`;
}
export const stat = (label, value, term = "", more = "") => `<div class="stat"><dt>${esc(label)}</dt><dd>${value}</dd>${more || term ? `<small>${term ? `<span>${esc(term)}</span>` : ""}${more}</small>` : ""}</div>`;
/** Bars over time. Point at one and it tells you its day and number. */
export function bars(list, { say, mark = -1, name }) {
  const top = Math.max(...list.map((x) => x.n), 1);
  return `<div class="bars" role="img" aria-label="${esc(name)}. Highest: ${esc(say(list.reduce((a, b) => (b.n > a.n ? b : a))))}">${list.map((x, i) => `<i style="--h:${((x.n / top) * 100).toFixed(1)}%${x.part ? `;--p:${((x.part / x.n) * 100).toFixed(1)}%` : ""}" class="${i === mark ? "on" : ""}${i > list.length * 0.7 ? " end" : i < list.length * 0.3 ? " start" : ""}" data-tip="${esc(say(x))}"></i>`).join("")}</div>`;
}
export const meter = (label, value, of, usual, text, line = "Usual for you") => `<div class="meter"><span>${esc(label)}</span><b>${text}</b><i style="--w:${Math.min(100, (value / of) * 100).toFixed(1)}%${usual ? `;--u:${Math.min(100, (usual / of) * 100).toFixed(1)}%` : ""}"${usual ? ` title="${line}: ${text.replace(/[\d.,]+/, usual >= 10 ? Math.round(usual) : usual.toFixed(1))}"` : ""}></i></div>`;
export const day = (ago) => new Date(Date.now() - ago * 864e5).toLocaleDateString("en-US", { month: "short", day: "numeric" });

// ---- work ----
export const state = (c, w) => w.turn === "done" ? chip(w.live ? "Live" : "Approved", "good", "check") : w.turn === "brand" ? chip(c.seat === "brand" ? "Your turn" : "With " + c.s.short, c.seat === "brand" ? "you" : "") : isLate(w) ? chip(dueText(w), "bad", "clock") : chip(c.seat === "studio" ? "Your turn" : w.shared ? "Being fixed" : "Being made", c.seat === "studio" ? "you" : "");
export const words = (w) => `<span class="say"><q>${esc(w.says[Math.min(w.v, w.says.length) - 1])}</q></span>`;
export const face4 = (w, cls = "", style = "") => (w.says ? words(w) : pic(w.image, cls, style));
/** The first thing on every overview: the one number, and what waits for you. */
export function hero(c, now, show) {
  const { o, s } = c, far = Math.max(0, Math.min(100, ((c.fresh ? o.start : now) - o.start) / (o.goal - o.start) * 100)), mine = inTurn(s, c.seat), late = inTurn(s, "studio").filter(isLate).length;
  return `<div class="two hero"><section class="card goal"><p>${esc(s.words.title)}</p><strong>${roll(show(c.fresh ? o.start : now))}</strong><p>${o.measure}</p>
<div class="way" style="--w:${far.toFixed(1)}%"><i></i><span>${show(o.start)} at the start</span><span>${show(o.goal)} is the goal</span></div></section>
<section class="card wait"><h2>${mine.length ? `${mine.length} ${mine.length === 1 ? "waits" : "wait"} for you` : "Nothing waits for you"}</h2><div class="fan">${(mine.length ? mine : s.work).slice(0, 4).map((w, i) => `<span style="--i:${i}">${face4(w)}</span>`).join("")}</div>${mine.length ? go(c.to("review", mine.length === 1 ? mine[0].id : ""), c.seat === "brand" ? "Review" : "See what to make", { cls: "main" }) : go(c.to("review"), "See everything", {})}${late && c.seat === "brand" ? `<small>${late} late with ${esc(c.st.name)}</small>` : ""}</section></div>`;
}

// ---- something that plays: an ad, a film, an answer ----
/** The picture, with play on it. `parts` are the scenes; `t` is where it is, in seconds. */
export const clock = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`;
export const now = (parts, t) => parts.findLast((p) => t >= p.from) ?? parts[0];
export const player = (parts, long, v) => {
  const p = now(parts, v.t);
  return `<div class="player" data-film data-long="${long}" style="--at:${(v.t / long).toFixed(4)}">${parts.map((x) => `<img src="${x.image}" alt="" class="${x === p ? "on" : ""}">`).join("")}<button type="button" class="play" data-act="play" aria-label="${v.play ? "Pause" : "Play"}">${icon(v.play ? "pause" : "play")}</button><span class="time"><b data-clock>${clock(v.t)}</b> / ${clock(long)}</span><i class="done"></i></div>`;
};
/** The whole film as one strip. Drag along it. `keep` draws how many are still watching above it. */
export function strip(parts, long, v, keep) {
  const frames = Array.from({ length: 14 }, (_, i) => { const t = ((i + 0.5) / 14) * long, p = now(parts, t); return `<span><img src="${p.image}" alt="" style="scale:${(1 + ((t - p.from) / (p.to - p.from)) * 0.5).toFixed(2)}"></span>`; });
  const line = (a) => ["0,0", ...parts.map((p, i) => `${((p.to / long) * 100).toFixed(1)},${100 - a[i]}`)].join(" ");
  return `<div class="film" data-film data-scrub data-long="${long}" style="--at:${(v.t / long).toFixed(4)}">${keep ? `<div class="curve"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polygon points="0,100 ${line(keep.now)} 100,100"/><polyline points="${line(keep.now)}"/><polyline class="usual" points="${line(keep.usual)}"/></svg><span>100% watching</span><span>${keep.now.at(-1)}% at the end</span></div>` : ""}<div class="frames">${frames.join("")}</div><input type="range" min="0" max="${long}" step="0.1" value="${v.t}" data-seek aria-label="Move through the film"><i class="head"></i></div>
<div class="cuts">${parts.map((p) => `<button type="button" data-act="seek" data-v="${p.from}" style="flex:${p.to - p.from}" class="${p.mood ?? ""}" aria-pressed="${p === now(parts, v.t)}"><span>${esc(p.name)}</span></button>`).join("")}</div>`;
}
export const wave = (id, long, v) => `<div class="film wave" data-film data-scrub data-long="${long}" style="--at:${(v.t / long).toFixed(4)}"><div>${Array.from({ length: 64 }, (_, i) => `<i style="--h:${Math.round(16 + rnd(id + i) * 84)}%"></i>`).join("")}</div><input type="range" min="0" max="${long}" step="0.1" value="${v.t}" data-seek aria-label="Move through the answer"><i class="head"></i></div>`;

/** What both sides said, and the box to say more. */
export function talk(c, w, title = "Talk") {
  const who = { brand: c.s.owners.brand || c.s.name, studio: c.s.owners.studio || c.st.name };
  const line = (m) => ({ share: m.how === "hand" ? "Fixed by hand" : m.how === "again" ? "Made again" : m.v > 1 ? `Shared version ${m.v}` : "Shared it", yes: "Approved it", back: "Sent it back" })[m.kind];
  return `<section class="talk"><h2>${title}</h2><ol tabindex="-1">${w.talk.map((m) => `<li class="${m.by}">${m.by === "studio" ? `<span class="face co">${logo(c.s.studio, c.dark)}</span>` : face(who.brand)}<div><b>${esc(who[m.by])}</b>${line(m) ? `<small>${line(m)}</small>` : ""}${m.why?.length ? `<p>${m.why.map((k) => chip(k)).join("")}</p>` : ""}${m.text ? `<p>${esc(m.text)}</p>` : ""}</div></li>`).join("")}</ol>
<form class="write" data-form="say"><input id="say" autocomplete="off" maxlength="600" value="${esc(c.v.draft)}" placeholder="Write a note" aria-label="Write a note"><button class="round" aria-label="Send">${icon("up")}</button></form></section>`;
}
