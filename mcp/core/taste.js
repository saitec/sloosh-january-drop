// Look first, then make. No model runs until these five places have been looked at.
// The pictures here are Sloosh samples standing in for real finds.
import { img, act, main } from "./bits.js";

export const PLACES = [
  ["warehouse", "Your Warehouse", "Your rules and past winners"],
  ["library", "Sloosh library", "Work that already did well"],
  ["pinterest", "Pinterest", "Moods, light and colour"],
  ["web", "The internet", "What rivals run right now"],
  ["greats", "Great work", "Films, photographers, design"],
];
export const NEEDS_TASTE = ["image", "video", "space", "episode"];
const place = (id) => PLACES.find((p) => p[0] === id)[1];

const FINDS = {
  image: {
    refs: [
      img("shot-2", "Bottle among wet leaves", { from: "warehouse", title: "Your spring shoot", why: "Wet leaves" }),
      img("grid", "Nine bottle scenes", { from: "library", title: "Nine bottle scenes", why: "Low, close angle" }),
      img("shot-1", "Bottle on black stone", { from: "pinterest", title: "Black stone board", why: "Hard side light" }),
      img("film", "A car at sunset", { from: "greats", title: "Road film still", why: "Low, warm sun" }),
      img("shot-4", "Bottle on cloth", { from: "web", title: "A rival's ad", why: "Cloth is everywhere", skip: true }),
    ],
    take: "Wet leaves, low angle, side light", leave: "Cloth. Every rival uses it",
    looks: [{ id: "leaves", label: "Wet leaves, low sun", outs: ["shot-2", "shot-4", "shot-3", "shot-1"] }, { id: "stone", label: "Black stone, hard light", outs: ["shot-1", "shot-3", "shot-2", "shot-4"] }],
  },
  video: {
    refs: [
      img("clip", "A presenter with a gadget", { from: "warehouse", title: "Your last launch", why: "Straight to camera", video: "clip.mp4", time: "0:05" }),
      img("ad-1", "A creator holds up a serum", { from: "web", title: "A rival's ad", why: "Product in first second", video: "ad.mp4", time: "0:10" }),
      img("board-5", "A man leaps onto a ferry", { from: "greats", title: "Harbour chase", why: "One big move", video: "episode.mp4", time: "0:12" }),
      img("film", "A car at sunset", { from: "library", title: "Coast road", why: "Low, warm sun" }),
      img("brand-1", "A woman holds a bottle", { from: "pinterest", title: "Soft window board", why: "Too quiet for you", skip: true }),
    ],
    take: "Product first, one big move, warm sun", leave: "Soft and quiet. Not your voice",
    looks: [{ id: "move", label: "One big move, warm sun" }],
  },
};
export const findsFor = (kind) => FINDS[kind === "image" || kind === "space" ? "image" : "video"];

const steps = (p) => ({ t: "steps", items: PLACES.map(([, name, sub], i) => { const at = p * PLACES.length; return { text: name, sub, is: i < Math.floor(at + 1e-6) ? "done" : i === Math.floor(at + 1e-6) ? "now" : "next" }; }) });
export const lookCard = (p = 0.5) => ({ id: "look", look: "work", pill: `${Math.min(PLACES.length, Math.floor(p * PLACES.length + 1e-6))} of 5`, title: "Looking before we make", body: [steps(p)], acts: [], wallet: null });
export function boardCard(kind = "image") {
  const f = findsFor(kind);
  return {
    id: "board", look: "done", pill: "5 of 5 places", title: "What we found first",
    body: [{ t: "refs", items: f.refs.map((r) => ({ ...r, from: place(r.from) })) }, { t: "facts", rows: [["Taking", f.take], ["Leaving", f.leave]] }],
    acts: [main("Make it like this", "sparkle", { say: `Make it with this look: ${f.looks[0].label}`, go: "ask" }), act("Look again", "retry", { say: "Look again, somewhere different", go: "look" })], wallet: null,
  };
}
export const thinCard = () => ({ id: "thin", look: "stop", pill: "Too thin", title: "Nothing good enough yet", body: [{ t: "line", text: "We won't guess. Show us one thing." }], acts: [main("Share a link", "plus", { say: "Look at this one: ", go: "look" }), act("Use my Warehouse only", "grid", { say: "Use my Warehouse only", go: "board" })], wallet: null });
/** The line a finished job wears, so the brand sees what shaped it. */
export const shapedBy = (kind) => ({ t: "shaped", text: `Shaped by ${findsFor(kind).refs.filter((r) => !r.skip).length} finds`, items: findsFor(kind).refs.filter((r) => !r.skip) });
