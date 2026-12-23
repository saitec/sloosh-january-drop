import { render } from "../core/render.js";
import { connect } from "./bridge.js";
import { wire, inside } from "../core/live.js";
import { lookCard } from "../core/taste.js";

const root = document.getElementById("root");
let card = null, meta = {}, now = { on: 0 }, misses = 0, timer = null, busy = false, inlineCard = null;
const ASSETS = window.__ASSETS__;
const POLL = [1200, 2000, 3000, 5000]; // slows down, and stops when the job settles

const app = connect({
  onCard: (r) => { clearInterval(looking); show(r); },
  onInput: () => { if (app.host().toolInfo?.tool?.name === "find_taste" && !card) look(); },
  onHost: (h) => {
    const s = h.safeAreaInsets; if (s) document.body.style.padding = `${s.top}px ${s.right}px ${s.bottom}px ${s.left}px`;
    if (h.displayMode === "inline" && inlineCard) { card = inlineCard; inlineCard = null; paint(); }
  },
});
new ResizeObserver(() => app.size(Math.ceil(root.scrollWidth), Math.ceil(root.offsetHeight))).observe(root);

/** The five places tick over while the search runs, so the wait is worth watching. */
let looking = null;
function look() { let p = 0; const tick = () => { card = lookCard(p); paint(); p = Math.min(0.95, p + 0.1); }; tick(); looking = setInterval(tick, 400); }

function show(result) {
  const next = result?.structuredContent?.card;
  if (!next) return;
  if (card?.id !== next.id) now = { on: 0 };
  card = next; inlineCard = null; meta = { ...meta, ...(result.structuredContent.job ? { job: result.structuredContent.job, seq: result.structuredContent.seq } : {}), ...(result._meta?.sloosh ?? {}) };
  paint(); follow(); announce();
}
function paint() { root.innerHTML = render(card, { assets: ASSETS, now }); }

/** The card follows its own job, so the agent never has to poll. */
let beat = 0;
function follow() {
  clearTimeout(timer);
  if (card.look !== "work") { beat = 0; return; }
  timer = setTimeout(async () => {
    try { const r = await app.call("sloosh_refresh", { job: meta.job }); misses = 0; const was = card.look; show(r); if (was === "work" && card.look !== "work") settled(r); }
    catch { if (++misses >= 3) { card = { ...card, id: "offline", look: "idle", pill: "Lost touch", title: "Can't reach Sloosh", body: [{ t: "line", text: "Your run keeps going." }], acts: [{ label: "Check again", icon: "retry", kind: "primary", press: "refresh" }] }; paint(); } else follow(); }
  }, POLL[Math.min(beat++, POLL.length - 1)]);
}
/** Tell the agent once, when it ends. Not on every tick. */
const settled = (r) => app.tell(r.content?.map((c) => c.text).join("\n") ?? card.title).catch(() => {});

/** When a newer card shows the same job, this one rests. */
const chan = "BroadcastChannel" in window ? new BroadcastChannel("sloosh-cards") : null;
const announce = () => meta.job && chan?.postMessage({ job: meta.job, seq: meta.seq });
if (chan) chan.onmessage = ({ data }) => { if (data.job === meta.job && data.seq > meta.seq) { clearTimeout(timer); root.firstElementChild?.classList.add("is-old"); root.firstElementChild?.setAttribute("inert", ""); } };

root.addEventListener("click", async (e) => {
  const el = e.target.closest("button"); if (!el || busy) return;
  const d = el.dataset;
  if (inside(el, now, (focus) => { paint(); root.querySelector(focus)?.focus(); })) return;
  if (d.credits != null) return press(el, "credits");
  if (d.open != null) { now.on = +d.open; return big(); }
  if (d.say) return app.say(d.say).catch(() => {});
  const a = card.acts[+d.act]; if (!a) return;
  if (a.link) return app.link(a.link).catch(() => {});
  if (a.mode) return big();
  if (a.copy) { try { await navigator.clipboard.writeText(a.copy); el.querySelector("span").textContent = "Copied"; } catch { app.say(a.copy).catch(() => {}); } return; }
  if (a.say) return app.say(a.pick ? a.say.replace(/\d+/, String(now.on + 1)) : a.say).catch(() => {});
  if (a.save) return save(el);
  if (a.press) return press(el, a.press);
});
async function press(el, what) {
  busy = true; el.disabled = true;
  try { show(await app.call("sloosh_press", { press: what, job: meta.job, pass: meta.pass, pick: now.on })); }
  catch { el.disabled = false; const s = el.querySelector("span"); if (s) s.textContent = "Try again"; }
  busy = false;
}
async function big() {
  if (!card.body.some((b) => b.open && b.items.length > 1)) return;
  if (!(app.host().availableDisplayModes ?? []).includes("fullscreen")) return;
  const r = await app.mode("fullscreen").catch(() => null);
  if (r?.mode !== "fullscreen") return;
  inlineCard = card;
  const items = card.body.find((b) => b.open).items.filter((m) => m.src);
  card = { ...card, id: "gallery", full: true, title: "Pick a favourite", body: [{ t: "gallery", items }], acts: [{ label: "Use this one", icon: "check", kind: "primary", pick: true, say: "Use take 1" }, { label: "Turn into video", icon: "play", kind: "quiet", pick: true, say: "Turn take 1 into a video" }] };
  paint();
}
async function save(el) {
  const files = card.body.flatMap((b) => b.items ?? []).filter((m) => m.src);
  if (!app.caps().downloadFile) return app.link("https://sloosh.ai").catch(() => {});
  const contents = files.map((m) => { const f = m.video ?? m.src, [head, blob] = ASSETS[f].split(","); return { type: "resource", resource: { uri: `file:///${f}`, mimeType: head.slice(5).split(";")[0], blob } }; });
  await app.save(contents).catch(() => {});
}
wire(root);
app.ready.catch(() => { root.innerHTML = ""; });
