// Card data -> HTML. Pure strings, so the page, the server's card and the tests share it.
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const P = {
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>', plus: '<path d="M12 5v14M5 12h14"/>',
  retry: '<path d="M4 12a8 8 0 1 0 2.6-5.9L4 8.5M4 4v4.5h4.5"/>', down: '<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>', up: '<path d="M12 20V9M7 13l5-5 5 5M5 4h14"/>',
  out: '<path d="M14 5h5v5M19 5l-8 8M10 5H6a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-4"/>', stop: '<rect x="6.5" y="6.5" width="11" height="11" rx="2"/>',
  sliders: '<path d="M4 8h9M17 8h3M4 16h3M11 16h9"/><circle cx="15" cy="8" r="2"/><circle cx="9" cy="16" r="2"/>', grid: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
  sparkle: '<path d="M12 4l1.8 5.2L19 11l-5.2 1.8L12 18l-1.8-5.2L5 11l5.2-1.8z"/>', image: '<rect x="4" y="5" width="16" height="14" rx="2.5"/><path d="m5 17 5-5 4 4 2-2 4 4"/>',
  clock: '<circle cx="12" cy="12" r="8"/><path d="M12 7.5V12l3 2"/>', copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a1 1 0 0 1 1-1h9"/>',
  heart: '<path d="M12 19s-7-4.4-7-9.2A3.8 3.8 0 0 1 12 7.6a3.8 3.8 0 0 1 7 2.2C19 14.6 12 19 12 19z"/>', pen: '<path d="M4 20l1-4L16 5l3 3L8 19z"/>', flag: '<path d="M6 20V5h11l-2 4 2 4H6"/>',
  key: '<circle cx="8" cy="15" r="4"/><path d="m11 12 8-8M16 7l3 3"/>', coin: '<circle cx="12" cy="12" r="8"/><path d="M12 8v8"/>', gift: '<rect x="4" y="10" width="16" height="10" rx="1.5"/><path d="M12 10v10M4 14h16M12 10S7 10 7 7s4-2 5 3c1-5 5-6 5-3s-5 3-5 3z"/>',
  lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>', bin: '<path d="M5 7h14M10 7V4.5h4V7M7 7l1 13h8l1-13"/>', spin: '<path d="M12 4a8 8 0 1 0 8 8"/>', bang: '<path d="M12 6v7M12 17.4v.1"/>',
  dot: '<circle cx="12" cy="12" r="2.5"/>', left: '<path d="m14 6-6 6 6 6"/>', right: '<path d="m10 6 6 6-6 6"/>',
};
export const icon = (k) => k === "play"
  ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>'
  : `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[k] ?? P.dot}</svg>`;
const PILL = { ask: "dot", work: "spin", done: "check", stop: "bang", fail: "x", idle: "clock" };

export function render(c, { assets = "assets/", now = {} } = {}) {
  if (c.none) return `<div class="sc-none">${esc(c.text)}</div>`;
  const src = (f) => esc(assets instanceof Object ? assets[f] : assets + f);
  const pic = (m) => `<img src="${src(m.src)}" alt="${esc(m.alt)}" loading="eager">`;
  const cell = (m, i, b) => {
    if (m.wait) return `<div class="sc-cell is-wait" aria-label="Still making"></div>`;
    if (m.bad) return `<div class="sc-cell is-bad">${icon("x")}<span>${esc(m.bad)}</span></div>`;
    const extra = (m.chip ? `<span class="sc-chip">${esc(m.chip)}</span>` : "") + (m.time ? `<span class="sc-chip sc-time">${esc(m.time)}</span>` : "");
    if (m.video) return `<button class="sc-cell" data-video="${src(m.video)}" aria-label="Play ${esc(m.alt)}">${pic(m)}<span class="sc-play">${icon("play")}</span>${extra}</button>`;
    if (b.pick) return `<button class="sc-cell sc-pick" data-pick="${i}" aria-pressed="${i === (now.on ?? 0)}" aria-label="${esc(m.alt)}">${pic(m)}<span class="sc-tick">${icon("check")}</span></button>`;
    if (b.open) return `<button class="sc-cell" data-open="${i}" aria-label="Open ${esc(m.alt)}">${pic(m)}${extra}</button>`;
    return `<div class="sc-cell">${pic(m)}${extra}</div>`;
  };
  const step = (s) => `<li class="is-${s.is}"><i>${icon({ done: "check", now: "spin", ask: "bang", next: "dot" }[s.is])}</i><span>${esc(s.text)}${s.sub ? `<small>${esc(s.sub)}</small>` : ""}</span></li>`;
  const bar = (p, cls = "") => `<div class="sc-bar ${cls}"><i style="width:${Math.round(Math.max(0, Math.min(1, p)) * 100)}%"></i></div>`;
  const B = {
    line: (b) => b.text ? `<p>${esc(b.text)}</p>` : "",
    quote: (b) => `<p class="sc-quote">${esc(b.text)}</p>`,
    note: (b) => `<p class="sc-note">${icon(b.icon)}${esc(b.text)}</p>`,
    facts: (b) => `<dl class="sc-facts">${b.rows.filter((r) => r[1]).map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>`,
    meters: (b) => b.items.map((m) => {
      const l = m.left >= 100 ? Math.floor(m.left).toLocaleString("en-US") : String(Math.floor(m.left * 10) / 10);
      const near = m.total && m.left / m.total <= 0.15;
      return `<div class="sc-meter ${near ? "is-near" : ""}"><div><b>${esc(m.name)}</b><span>${l}${m.total ? ` of ${Math.floor(m.total).toLocaleString("en-US")}` : ""} left</span></div>${m.total ? `<div role="meter" aria-label="${esc(m.name)}" aria-valuemin="0" aria-valuemax="${m.total}" aria-valuenow="${m.left}">${bar(m.left / m.total)}</div>` : ""}${m.note ? `<small>${esc(m.note)}</small>` : ""}</div>`;
    }).join(""),
    media: (b) => `<div class="sc-media n${b.items.length} ${b.wide ? "is-wide" : ""} ${b.small ? "is-small" : ""} ${b.tall ? "is-tall" : ""}">${b.items.map((m, i) => cell(m, i, b)).join("")}</div>`,
    gallery: (b) => { const on = now.on ?? b.on ?? 0; return `<div class="sc-gal"><div class="sc-big">${pic(b.items[on])}</div><div class="sc-strip">${b.items.map((m, i) => `<button data-pick="${i}" aria-pressed="${i === on}" aria-label="${esc(m.alt)}">${pic(m)}</button>`).join("")}</div></div>`; },
    ref: (b) => `<div class="sc-ref">${pic(b)}<span>${esc(b.text)}</span></div>`,
    progress: (b) => `<div role="progressbar" aria-label="Progress" aria-valuenow="${Math.round(b.p * 100)}" aria-valuemin="0" aria-valuemax="100">${bar(b.p)}</div>`,
    refs: (b) => `<div class="sc-tiles sc-refs">${b.items.map((m, i) => `<figure class="${m.skip ? "is-skip" : ""}">${cell({ ...m, chip: m.skip ? "Leaving" : null }, i, b)}<figcaption><small>${esc(m.from)}</small><b>${esc(m.title)}</b><small>${esc(m.why)}</small></figcaption></figure>`).join("")}</div>`,
    shaped: (b) => `<div class="sc-shaped"><span>${b.items.slice(0, 4).map(pic).join("")}</span>${esc(b.text)}</div>`,
    options: (b) => `<div class="sc-opts" role="group" aria-label="Pick one">${b.items.map((o, i) => `<button data-choice="${i}" aria-pressed="${i === (now.on ?? 0)}"><i></i><span>${esc(o.label)}</span><em>${esc(o.cost)}</em></button>`).join("")}</div>`,
    tabs: (b) => { const on = now.tab ?? 0; return `<div class="sc-tabs" role="tablist">${b.items.map((t, i) => `<button role="tab" data-tab="${i}" aria-selected="${i === on}">${esc(t.name)}</button>`).join("")}</div><div class="sc-tab" role="tabpanel" aria-label="${esc(b.items[on].name)}">${b.items[on].body.map((x) => B[x.t](x)).join("")}</div>`; },
    chart: (b) => {
      const top = Math.ceil(Math.max(...b.points) / 50) * 50, N = b.points.length - 1, x = (i) => (i / N) * 100, y = (v) => 100 - (v / top) * 100;
      return `<div class="sc-chart" data-chart="${esc(JSON.stringify({ p: b.points, l: b.labels, u: b.unit, top }))}"><div class="cap"><b>${esc(b.name)}</b><span>${b.points[0]}${b.unit} to ${b.points[N]}${b.unit}</span></div>
<div class="plot" tabindex="0" role="img" aria-label="${esc(`${b.name}, from ${b.points[0]}${b.unit} in ${b.labels[0]} to ${b.points[N]}${b.unit} in ${b.labels[N]}`)}"><i class="grid" style="top:0"><small>${top}${b.unit}</small></i><i class="grid" style="top:50%"><small>${top / 2}${b.unit}</small></i>
<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline points="${b.points.map((v, i) => `${x(i).toFixed(2)},${y(v).toFixed(2)}`).join(" ")}"/></svg>
${b.marks.map((m) => `<span class="mark" style="left:${x(m.i)}%;top:${y(b.points[m.i])}%"><em>${esc(m.text)}</em></span>`).join("")}<span class="hair" hidden><em></em></span></div>
<div class="axis"><span>${esc(b.labels[0])}</span><span>${esc(b.labels[Math.round(N / 2)])}</span><span>${esc(b.labels[N])}</span></div></div>`;
    },
    wall: (b) => `<div class="sc-wall">${b.items.map((m, i) => `<figure>${cell(m, i, b)}<figcaption><b>${esc(m.title)}</b><small>${esc(m.sub)}</small></figcaption></figure>`).join("")}</div>`,
    path: (b) => `<ol class="sc-path">${b.items.map(([k, v, w]) => `<li><small>${esc(k)}</small><b>${esc(v)}</b><em class="${w === "Seen" ? "is-seen" : ""}">${esc(w)}</em></li>`).join("")}</ol>`,
    plays: (b) => `<div class="sc-plays">${b.items.map(([x, t, say], i) => `<button data-say="${esc(say)}"><i>${i + 1}</i><b>${esc(x)}</b><small>${esc(t)}</small>${icon("right")}</button>`).join("")}</div>`,
    beats: (b) => `<div class="sc-beats"><video src="${src(b.video)}" poster="${src(b.items[0].src)}" controls playsinline preload="metadata"></video><ol>${b.items.map((m, i) => `<li><button data-beat="${m.at}" data-to="${m.to}" class="${i ? "" : "is-on"}"><time>0:${String(Math.floor(m.at)).padStart(2, "0")}</time><span><b>${esc(m.name)}</b><small>${esc(m.text)}</small></span></button></li>`).join("")}</ol><div class="line" aria-hidden="true">${b.items.map((m) => `<i style="flex:${m.to - m.at}"></i>`).join("")}</div></div>`,
    shots: (b) => `<div class="sc-shots">${b.items.map((m, i) => m.wait ? `<figure><div class="sc-cell is-wait" aria-label="Still making"></div><figcaption>${esc(m.title)}</figcaption></figure>` : `<button data-say="Redo shot ${i + 1}: " aria-label="Redo shot ${i + 1}, ${esc(m.title)}"><span class="sc-cell">${pic(m)}<span class="sc-chip">${i + 1}</span></span><figcaption>${esc(m.title)}</figcaption></button>`).join("")}</div>`,
    compare: (b) => `<div class="sc-compare" style="--x:50%">${pic(b.b)}${pic(b.a)}<span class="sc-chip">${esc(b.a.alt)}</span><span class="sc-chip sc-r">${esc(b.b.alt)}</span><i></i><input type="range" min="0" max="100" value="50" data-compare aria-label="Drag to compare ${esc(b.a.alt)} and ${esc(b.b.alt)}"></div>`,
    menu: (b) => `<div class="sc-menu">${b.items.map((m) => `<button data-say="${esc(m.say)}"><b>${esc(m.name)}</b><small>${esc(m.sub)}</small></button>`).join("")}</div>`,
    steps: (b) => `<ol class="sc-steps ${b.two ? "is-two" : ""}">${b.items.map(step).join("")}</ol>`,
    skeleton: () => `<div class="sc-skel"><i></i><i></i><i></i></div>`,
    tiles: (b) => `<div class="sc-tiles">${b.items.map((m) => `<button data-say="${esc(m.say)}"><span class="sc-cell">${pic(m)}${m.video ? `<span class="sc-play">${icon("play")}</span>` : ""}</span><b>${esc(m.title)}</b><small>${esc(m.sub)}</small></button>`).join("")}</div>`,
    critter: (b) => `<div class="sc-critter">${pic(b)}<p>${esc(b.text)}</p></div>`,
    drop: (b) => `<div class="sc-drop">${icon("image")}<span>${esc(b.text)}</span></div>`,
    files: (b) => `<ul class="sc-files">${b.items.map((f) => `<li class="${typeof f.p === "string" ? "is-bad" : ""}"><span>${pic(f)}</span><div><b>${esc(f.name)}</b>${typeof f.p === "string" ? `<small>${esc(f.p)}</small>` : f.p < 1 ? bar(f.p) : "<small>Added</small>"}</div>${f.p === 1 ? icon("check") : typeof f.p === "string" ? icon("bang") : ""}</li>`).join("")}</ul>`,
    choices: (b) => `<div class="sc-choices" role="group" aria-label="${esc(b.unit)}">${b.items.map((x, i) => `<button data-choice="${i}" aria-pressed="${i === (now.on ?? b.on)}"><b>${esc(x)}</b><small>${esc(b.unit)}</small></button>`).join("")}</div>`,
    swatches: (b) => `<div class="sc-swatches">${b.items.map((h) => `<i style="background:${esc(h)}" title="${esc(h)}"></i>`).join("")}</div>`,
    wave: (b) => `<div class="sc-wave"><span class="sc-play">${icon("play")}</span><span class="bars">${Array.from({ length: 40 }, (_, i) => `<i style="height:${20 + Math.round(70 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.6)))}%"></i>`).join("")}</span><time>${esc(b.time)}</time></div>`,
  };
  const acts = c.acts.map((a, i) => `<button class="sc-btn is-${a.kind}" data-act="${i}">${icon(a.icon)}<span>${esc(a.label)}</span>${a.cost != null ? `<em>${esc(a.cost)}</em>` : ""}</button>`).join("");
  return `<article class="sc ${c.full ? "is-full" : ""}" data-card="${c.id}" aria-label="${esc(c.title)}">
<header><span class="sc-eyes" aria-hidden="true"><i></i><i></i></span><h2>${esc(c.title)}</h2><span class="sc-pill is-${c.look}">${icon(PILL[c.look])}${esc(c.pill)}</span></header>
<div class="sc-body">${c.body.map((b) => B[b.t](b)).join("")}</div>
${acts ? `<footer>${acts}</footer>` : ""}${c.wallet ? strip(c.wallet) : ""}</article>`;
}

/** The line every spending card ends with. Tap it for the full credits card. */
function strip(w) {
  const f = (v) => (v >= 100 ? Math.floor(v + 1e-6).toLocaleString("en-US") : String(Math.floor(v * 10 + 1e-6) / 10));
  const up = (v) => (v >= 100 ? Math.ceil(v) : Math.ceil(v * 10 - 1e-6) / 10);
  const left = w.after != null ? `${f(w.after)} left after` : `${f(w.left)} left`;
  return `<button class="sc-wallet ${["low", "out", "cap", "day"].includes(w.state) ? "is-near" : ""}" data-credits aria-label="See your credits"><span>${w.used === 0 ? "Free" : w.used ? `Used ${up(w.used)}` : "Credits"}</span><b>${left}</b>${icon("right")}</button>`;
}
