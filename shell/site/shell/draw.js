// One frame for all five companies: their own screens on the left, one job on the right.
// draw() turns a shell and a view (which screen, which piece, what is open) into HTML. It changes nothing.
import { styleOf, tokens, lightness } from "./theme.js";
import { OUTCOMES, STUDIOS } from "../app/data.js";
import { extra, inTurn } from "./shell.js";
import { esc, icon, logo, face } from "./parts.js";
import { review, piece, rules, people } from "./screens/shared.js";
import * as ads from "./screens/ads.js";
import * as pictures from "./screens/pictures.js";
import * as posts from "./screens/posts.js";
import * as campaign from "./screens/campaign.js";
import * as listening from "./screens/listening.js";

const SCREENS = { ads, pictures, posts, campaign, listening };
export const VIEW = { screen: "overview", id: "", days: 30, rank: "earn", show: "all", goal: "all", find: "", more: "", turn: "", batch: "all", picked: [], back: false, why: [], draft: "", t: 0, play: false, spot: null, team: {} };

/** Every company has Review, Rules and People. The rest are its own. */
export const navOf = (outcome) => [...SCREENS[outcome].nav, ["Together", [["review", "Review", "inbox"], ["rules", "Rules", "book"], ["people", "People", "user"]]]];
export const has = (outcome, screen) => navOf(outcome).some(([, l]) => l.some(([id]) => id === screen));

export function draw(s, view = {}) {
  const v = { ...VIEW, ...view }, outcome = s.from.outcome, st = STUDIOS[s.studio], dark = lightness(tokens(s.kit)["--page"]) < 0.2, seat = v.seat ?? "brand";
  const c = { s, v, st, dark, seat, fresh: v.fresh, o: OUTCOMES[outcome], x: extra(s), outcome, who: { brand: s.owners.brand || s.name, studio: s.owners.studio || st.name }, to: (screen, id) => `#${outcome}/${screen}${id ? "/" + id : ""}` };
  const nav = navOf(outcome), here = nav.flatMap((g) => g[1]).find((n) => n[0] === v.screen) ?? nav[0][1][0], wait = inTurn(s, seat).length;
  const page = here[0] === "review" ? (s.work.some((w) => w.id === v.id) ? piece : review) : here[0] === "rules" ? rules : here[0] === "people" ? people : SCREENS[outcome].screens[here[0]];
  const out = page(c), { title = here[1], up, tools = "", body } = typeof out === "string" ? { body: out } : out;
  return `<div class="shell" data-key="shell" style="${esc(styleOf(s.kit))}">${s.kit.fonts || s.css ? `<style>${s.kit.fonts ? `@import url("${s.kit.fonts}");` : ""}${s.css ? `.shell{${s.css}}` : ""}</style>` : ""}
<aside class="nav"><details class="who" data-key="who"><summary aria-label="Change company"><span class="mark">${logo(s.studio, dark)}</span><span><b>${esc(s.name)}</b><small>with ${st.name}</small></span>${icon("updown")}</summary><div class="pop">${Object.entries(OUTCOMES).map(([k, o]) => `<a href="#${k}"${k === outcome ? ' aria-current="true"' : ""}><span class="mark">${logo(o.studio, dark)}</span><span><b>${STUDIOS[o.studio].name}</b><small>${o.title}</small></span></a>`).join("")}</div></details>
<nav aria-label="Screens">${nav.map(([group, list]) => `<p>${group}</p>${list.map(([id, label, ic]) => `<a href="${c.to(id)}" data-nav="${id}"${id === here[0] ? ' aria-current="true"' : ""}>${icon(ic)}<span>${label}</span>${id === "review" && wait ? `<small>${wait}</small>` : ""}</a>`).join("")}`).join("")}<i class="glide" data-js></i></nav>
<button type="button" class="claude" data-act="edit" aria-label="Edit in Claude">${icon("edit")}<span>Edit in Claude</span></button></aside>
<main class="main"><header class="top">${up ? `<a class="round up" href="${up}" aria-label="Back">${icon("left")}</a>` : ""}<h1 tabindex="-1">${esc(title)}</h1><div class="tools">${tools}<div class="seg seats" role="group" aria-label="Who is looking">${["brand", "studio"].map((k) => `<button type="button" data-act="seat" data-v="${k}" aria-pressed="${k === seat}">${k === "brand" ? face(c.who.brand) : `<span class="face co">${logo(s.studio, dark)}</span>`}<span>${esc(s.owners[k] ? s.owners[k].split(" ")[0] : c.who[k])}</span></button>`).join("")}<i class="glide" data-js></i></div></div></header>
<div class="page" data-key="${outcome}-${here[0]}-${esc(v.id)}">${body}<footer class="sample">Sample work and numbers</footer></div></main></div>`;
}
