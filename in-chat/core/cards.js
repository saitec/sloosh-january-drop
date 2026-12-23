// Every card as data. One shape, so the page, the server and the text version can't drift.
// Card: { id, look, pill, title, body:[block], acts:[act], wallet }
// Act:  { label, icon, kind:primary|quiet|danger, cost?, press?, link?, say?, mode? }
//   press = a person's press, sent to the app-only tool. say = puts words in the chat box.
import { fmtCost, fmtLeft, fmtDay, buys, walletState, spendable, PRICES, toAccount } from "./wallet.js";
import { decide } from "./guard.js";
import { img, act, main, n } from "./bits.js";
import { lookCard, boardCard, thinCard, shapedBy, findsFor } from "./taste.js";
import { plusCards, PLUS_JOBS } from "./plus.js";

const SHOTS = ["shot-1", "shot-2", "shot-3", "shot-4"];
/** Two looks from the board. Same price, so the pick is about taste. */
export const looksOf = (cost) => findsFor("image").looks.map((l) => ({ id: l.id, label: l.label, cost, set: { outs: l.outs } }));

/** The demo jobs. A live server builds the same shape from the quote it got back. */
export const JOBS = {
  images: { kind: "image", title: "4 images", noun: "image", count: 4, each: PRICES.image.each, cost: 3.16, model: PRICES.image.model, size: "1:1, 2K", outs: SHOTS, options: looksOf(3.16) },
  free: { kind: "image", title: "4 images", noun: "image", count: 4, each: 0, cost: 0, model: "Nano Banana 3", size: "1:1, 2K", outs: SHOTS, options: looksOf(0) },
  video: { kind: "video", title: "a 10 second video", noun: "video", count: 1, each: PRICES.video10.each, cost: PRICES.video10.each, model: PRICES.video10.model, size: "16:9, 10 seconds", outs: ["clip"], video: "clip.mp4", options: [
    { id: "full", label: "10 seconds, full quality", cost: PRICES.video10.each },
    { id: "draft", label: "Rough 5 second draft first", cost: PRICES.draft5.each, set: { title: "a 5 second draft", each: PRICES.draft5.each, model: PRICES.draft5.model, size: "480p, 5 seconds" } }] },
  clip: { kind: "video", title: "a 5 second video", noun: "video", count: 1, each: PRICES.video5.each, cost: PRICES.video5.each, model: PRICES.video5.model, size: "16:9, 5 seconds", outs: ["clip"], video: "clip.mp4" },
  ...PLUS_JOBS,
};

const wallet = (a, used) => ({ left: a.cap ? Math.min(a.cap.left, a.left) : a.left, used: used ?? null, state: walletState(a) });

/* ---------- credits ---------- */

const NAMES = { month: "This month", free: "Free credits", extra: "Top-ups" };

function meters(a) {
  const out = [];
  if (a.cap) out.push({ name: "Your share", left: a.cap.left, total: a.cap.total });
  for (const s of a.sources) {
    const left = s.total != null ? Math.min(s.left, s.total) : s.left;
    out.push({
      name: NAMES[s.id], left, total: s.total,
      note: s.resetsAt ? `Refills ${fmtDay(s.resetsAt)}` : s.until ? `Use by ${fmtDay(s.until)}` : null,
    });
  }
  return out;
}
const todayRow = (a) => [["Today", a.today.set ? `${fmtLeft(a.today.left)} of ${fmtLeft(a.today.limit)} left` : `${fmtLeft(a.today.limit)} a day, asks first`]];

export function credits(a) {
  const s = walletState(a);
  const left = a.cap ? a.cap.left : a.left;
  const b = buys(a);
  const enough = b.images ? `About ${n(b.images, "image")}${b.videos ? ` or ${n(b.videos, "short video")}` : ""}` : null;
  const base = { id: s, wallet: null, look: "done", pill: a.plan.name, title: `${fmtLeft(left)} credits left`, body: [{ t: "meters", items: meters(a) }], acts: [] };
  const settings = act("Change limit", "sliders", { link: a.urls.settings });
  const add = a.plan.next === "plan"
    ? main("See plans", "sparkle", { link: a.urls.plans })
    : main("Add credits", "plus", { link: a.urls.credits });
  if (s === "signedout") return cards.expired(a);
  if (s === "first") return { ...base, body: [...base.body, { t: "note", icon: "gift", text: "First video runs short? We cover it." }, { t: "line", text: enough }], acts: [main("See what I can make", "grid", { press: "home", go: "home" }), act("Set a limit", "sliders", { link: a.urls.settings })] };
  if (s === "ok") return { ...base, body: [...base.body, { t: "facts", rows: [...todayRow(a), ["Enough for", enough]] }], acts: [main("See what I can make", "grid", { press: "home", go: "home" }), settings] };
  if (s === "low") return { ...base, look: "stop", pill: "Running low", body: [...base.body, { t: "line", text: enough ?? "Not enough for a video" }], acts: [add, settings] };
  if (s === "out") return { ...base, look: "stop", pill: "All spent", title: "You're out of credits", body: [{ t: "critter", src: "squirrel-coin.webp", alt: "Stash the clay squirrel holding a coin", text: "Free models still work." }], acts: [add, act("Use a free model", "image", { say: "Make it with a free model" })] };
  if (s === "day") return { ...base, look: "stop", pill: "Done for today", title: "Today's limit is used up", body: [{ t: "meters", items: [{ name: "Today", left: 0, total: a.today.limit, note: "Back at midnight UTC" }] }, { t: "line", text: `${fmtLeft(a.left)} credits are still yours.` }], acts: [main("Raise the limit", "sliders", { link: a.urls.settings }), act("Wait", "clock", { press: "wait", go: "ok" })] };
  return { ...base, look: "stop", pill: "Ask your admin", title: "Your share is used up", body: [{ t: "meters", items: [meters(a)[0]] }, { t: "line", text: "An admin can raise it." }], acts: [main("Copy a note to them", "copy", { copy: "Could you raise my Sloosh credit share? I've used all of it.", go: "low" })] };
}

/* ---------- making things ---------- */

function askCard(a, j, d) {
  const verb = j.kind === "space" ? "Run" : j.kind === "research" ? "Start" : "Make";
  const first = d.why === "firstrun";
  const pay = first ? a.left : j.cost;
  const rows = [["Model", j.model], ["Size", j.size]];
  if (first) rows.push(["You pay", fmtLeft(a.left)], ["We cover", fmtCost(d.covered)]);
  return {
    id: "ask", look: "ask", pill: "Needs your OK", title: `${j.ask ?? `${verb} ${j.title}`}?`,
    body: [...(j.ref ? [{ t: "ref", ...img(j.ref, "Your photo"), text: "Your photo goes in" }] : []),
      ...(j.options?.length > 1 && !first ? [{ t: "options", items: j.options.map((o) => ({ id: o.id, label: o.label, cost: `${o.upTo ? "up to " : ""}${fmtCost(o.cost)}` })) }] : [{ t: "facts", rows }]),
      ...(first ? [{ t: "note", icon: "gift", text: "We cover the rest, once." }] : [])],
    acts: [main(verb, "check", { cost: first ? null : fmtCost(j.cost), press: "approve", go: "making" }), act("Not now", "x", { press: "decline", go: "declined" })],
    wallet: { ...wallet(a), after: Math.max(0, wallet(a).left - pay) },
  };
}

function making(a, j, p = 0.4) {
  const big = { research: "researchrun", ad: "adreading", episode: "clips" }[j.kind];
  if (big) return { ...plusCards[big](a, { job: j, p }, wallet(a)), id: "making" };
  const ready = j.count > 1 ? Math.min(j.count - 1, Math.floor(p * j.count)) : 0;
  return {
    id: "making", look: "work", pill: j.count > 1 ? `${ready} of ${j.count}` : "Making", title: `Making ${j.title}`,
    body: [{ t: "media", wide: j.kind === "video", items: j.outs.map((s, i) => i < ready ? img(s, `Take ${i + 1}`) : { wait: true }) }, { t: "progress", p }],
    acts: j.kind === "video" ? [] : [act("Stop", "stop", { press: "stop", go: "stopped" })],
    wallet: wallet(a),
  };
}

function done(a, j) {
  const big = { research: "teardown", ad: "recipe", episode: "episode" }[j.kind];
  if (big) return { ...plusCards[big](a, { job: j }, wallet(a, j.used ?? j.cost)), id: "done" };
  const video = j.kind === "video";
  return {
    id: "done", look: "done", pill: "Done", title: j.count === 1 ? `Your ${j.noun} is ready` : `Your ${j.title} are ready`,
    body: [{ t: "media", wide: video, open: true, items: j.outs.map((s, i) => img(s, video ? "Your finished video" : `Take ${i + 1}`, video ? { video: j.video, time: j.cost > 20 ? "0:10" : "0:05" } : {})) }, shapedBy(j.kind)],
    acts: video
      ? [main("Save", "down", { save: true }), act("Open in Sloosh", "out", { link: a.urls.home })]
      : [main("Pick a favourite", "heart", { mode: "fullscreen", go: "gallery" }), act("Save all", "down", { save: true })],
    wallet: wallet(a, j.cost),
  };
}

/** Why it can't run, in the person's words, with one way through. */
function blocked(a, j, d) {
  const short = { id: "blocked", look: "stop", wallet: wallet(a), title: "", body: [], acts: [] };
  const fewer = d.fits ? act(`Make ${d.fits.count} instead`, "image", { press: "fewer", cost: fmtCost(d.fits.cost), go: "ask" }) : null;
  const need = [["This needs", fmtCost(j.cost)], ["You have", fmtLeft(d.why === "day" ? a.today.left : d.why === "cap" ? a.cap.left : a.left)]];
  switch (d.why) {
    case "out": return { ...short, pill: `Short by ${fmtCost(d.short)}`, title: "Not enough credits yet", body: [{ t: "facts", rows: need }],
      acts: [a.plan.next === "plan" ? main("See plans", "sparkle", { link: a.urls.plans, go: "check" }) : main("Add credits", "plus", { link: a.urls.credits, go: "check" }), fewer].filter(Boolean) };
    case "day": return { ...short, pill: `Over by ${fmtCost(d.short)}`, title: "That's over today's limit", body: [{ t: "facts", rows: [["This needs", fmtCost(j.cost)], ["Left today", fmtLeft(a.today.left)], ["Resets", "Midnight UTC"]] }],
      acts: [main("Raise the limit", "sliders", { link: a.urls.settings, go: "check" }), fewer].filter(Boolean) };
    case "cap": return { ...short, pill: "Ask your admin", title: "That's over your share", body: [{ t: "facts", rows: need }],
      acts: [main("Copy a note to them", "copy", { copy: `Could you raise my Sloosh credit share? I need ${fmtCost(j.cost)} credits.` }), fewer].filter(Boolean) };
    case "plan": return { ...short, pill: "Needs a plan", title: "This one needs a plan", body: [{ t: "line", text: "Your draft is kept." }], acts: [main("See plans", "sparkle", { link: a.urls.plans, go: "check" }), act("Use another model", "image", { say: "Use a model I have" })] };
    case "key": return { ...short, look: "fail", pill: "Key failed", title: "Your model key failed", body: [{ t: "line", text: "Nothing ran. Nothing was charged." }], acts: [main("Fix the key", "key", { link: a.urls.settings, go: "check" }), act("Use credits", "coin", { say: "Use my Sloosh credits instead" })] };
    case "terms": return cards.terms(a);
    default: return cards.expired(a);
  }
}

const ending = (a, id, look, pill, title, text, acts, extra = {}) => ({ id, look, pill, title, body: text ? [{ t: "line", text }] : [], acts, wallet: wallet(a), ...extra });
const again = (label = "Try again", go = "ask") => main(label, "retry", { press: "again", go });
// 24 is a placeholder: a Space is priced by its own quote.
const SPACE = { kind: "space", title: "Product Grid", count: 1, each: 0, cost: 24, model: "Product Grid", size: "9 shots", outs: ["grid"] };
export const spaceJob = SPACE;
const STEPS = ["Cut out the product", "Light the set", "Shoot 9 scenes", "Sharpen"];
const steps = (now, ask) => ({ t: "steps", items: STEPS.map((s, i) => ({ text: s, is: i < now ? "done" : i === now ? (ask ? "ask" : "now") : "next" })) });

export const HOME = [
  { ...img("shot-2", "A bottle among leaves"), title: "Product photos", sub: `From ${fmtCost(PRICES.image.each)} each`, say: "Make product photos of this" },
  { ...img("clip", "A presenter holding a gadget"), title: "Short video", sub: `From ${fmtCost(PRICES.draft5.each)} as a draft`, say: "Make a short video", video: true },
  { ...img("brand-2", "A poster"), title: "How a rival grows", sub: "Up to 20.4", say: "Research how Fernway grows" },
  { ...img("ad-1", "A creator holds up a serum", {}), title: "Why an ad works", sub: "Paste a link", say: "Break down this ad", video: true },
  { ...img("board-5", "A man leaps onto a ferry"), title: "Short drama", sub: "Story to episodes", say: "Show me the storyboard", video: true },
  { ...img("model", "A model in a studio"), title: "On a model", sub: "Bring one photo", say: "Put this on a model" },
  { ...img("room", "A chair in a room"), title: "In a room", sub: "Bring one photo", say: "Place this in a room" },
  { ...img("cutout", "A shoe cut out"), title: "Cut out", sub: "Bring one photo", say: "Remove the background" },
];

/** Every card in the map, by id. ctx: { job, decision, p } */
export const cards = {
  /* look first */
  look: (a, c) => lookCard(c.p), board: (a, c) => boardCard(c.job?.kind), thin: thinCard,
  /* research, ads, drama */
  ...Object.fromEntries(Object.entries(plusCards).map(([k, f]) => [k, (a, c) => f(a, c, wallet(a))])),
  researchask: (a) => ({ ...askCard(a, { ...PLUS_JOBS.research, ask: "Research Fernway" }, {}), id: "researchask" }),
  episodeask: (a) => ({ ...askCard(a, { ...PLUS_JOBS.episode, ask: "Make the clips" }, {}), id: "episodeask" }),
  /* connect */
  off: () => ({ id: "off", none: true, text: "Sloosh isn't in this chat yet." }),
  text: () => ({ id: "text", none: true, text: "This app can't draw cards. The same words arrive as text." }),
  signin: (a) => ending(a, "signin", "stop", "One step", "Sign in to Sloosh", "Your credits come with you.", [main("Sign in", "out", { link: a.urls.home, go: "limit" }), act("Not now", "x", { go: "denied" })], { wallet: null }),
  limit: (a) => ({ id: "limit", look: "stop", pill: "One step", title: "How much a day?", body: [{ t: "choices", items: ["50", "150", "500"], on: 0, unit: "credits a day" }, { t: "line", text: "Bigger jobs still ask first." }], acts: [main("Set in Sloosh", "sliders", { link: a.urls.settings, go: "ready" }), act("Keep 50", "check", { press: "wait", go: "ready" })], wallet: null }),
  ready: (a) => home(a, "You're in. What first?"),
  home: (a) => home(a, "What shall we make?"),
  denied: (a) => ending(a, "denied", "idle", "Not connected", "Sloosh isn't connected", "Nothing was shared.", [main("Try again", "retry", { link: a.urls.home, go: "signin" })], { wallet: null }),
  expired: (a) => ending(a, "expired", "stop", "Signed out", "Sign in again", "Nothing was lost.", [main("Reconnect", "retry", { link: a.urls.home, go: "ready" })], { wallet: null }),
  /* credits */
  first: credits, ok: credits, low: credits, out: credits, day: credits, cap: credits, credits,
  /* make */
  check: (a, c) => ({ id: "check", look: "work", pill: "Checking", title: `Pricing ${c.job.title}`, body: [{ t: "skeleton" }], acts: [], wallet: wallet(a) }),
  ask: (a, c) => askCard(a, c.job, c.decision ?? {}),
  making: (a, c) => making(a, c.job, c.p),
  done: (a, c) => done(a, c.job),
  gallery: (a, c) => ({ ...done(a, c.job), id: "gallery", full: true, title: "Pick a favourite", body: [{ t: "gallery", items: c.job.outs.map((s, i) => img(s, `Take ${i + 1}`)), on: c.on ?? 0 }],
    acts: [main("Use this one", "check", { pick: true, say: `Use take ${(c.on ?? 0) + 1}`, go: "done" }), act("Turn into video", "play", { pick: true, say: `Turn take ${(c.on ?? 0) + 1} into a video` })] }),
  blocked: (a, c) => blocked(a, c.job, c.decision),
  declined: (a, c) => ending(a, "declined", "idle", "Not made", "Okay, not making it", "Nothing was charged.", [again("Ask me again")]),
  old: (a) => ending(a, "old", "idle", "Timed out", "This ask is a day old", "Nothing ran. Nothing was charged.", [again("Check the price")]),
  stopped: (a) => ending(a, "stopped", "idle", "Stopped", "Stopped", "You keep, and pay for, what finished.", [again("Start again")]),
  partial: (a, c) => ({ id: "partial", look: "done", pill: "3 of 4", title: "3 landed, 1 didn't", body: [{ t: "media", open: true, items: [...SHOTS.slice(0, 3).map((s, i) => img(s, `Take ${i + 1}`)), { bad: "Failed" }] }, { t: "line", text: `${fmtCost(c.job.each)} credits came back.` }], acts: [main("Retry one", "retry", { press: "retry", cost: fmtCost(c.job.each), go: "ask" }), act("Save 3", "down", { save: true })], wallet: wallet(a, c.job.each * 3) }),
  failed: (a, c) => ending(a, "failed", "fail", "Failed", "That one didn't work", `Your ${fmtCost(c?.job?.cost ?? 0)} credits are back.`, [again(), act("Report it", "flag", { link: a.urls.home })]),
  filter: (a) => ending(a, "filter", "fail", "Blocked", "The model said no", "Nothing was charged. Try other words.", [main("Change the words", "pen", { say: "Reword it and try again" })]),
  person: (a) => ending(a, "person", "fail", "Blocked", "That photo shows a real person", "Nothing was charged.", [main("Use another photo", "image", { press: "upload" })]),
  busy: (a) => ending(a, "busy", "stop", "In line", "You have 2 runs going", "This starts when one ends.", []),
  audio: (a) => ({ id: "audio", look: "done", pill: "Done", title: "Your voiceover is ready", body: [{ t: "wave", time: "0:14" }], acts: [main("Save", "down", { save: true }), act("Try another voice", "retry", { say: "Try another voice" })], wallet: wallet(a) }),
  /* draft */
  drafting: (a) => ({ ...making(a, { ...JOBS.clip, title: "a draft" }, 0.55), id: "drafting" }),
  draft: (a) => ({ id: "draft", look: "ask", pill: "Draft", title: "Like the draft?", body: [{ t: "media", wide: true, open: true, items: [img("clip", "Your draft video", { video: "clip.mp4", time: "0:05", chip: "480p" })] }, { t: "line", text: "The draft stays for 24 hours." }], acts: [main("Render final", "sparkle", { cost: fmtCost(PRICES.video5.each), press: "approve", go: "rendering" }), act("Draft again", "retry", { cost: fmtCost(PRICES.draft5.each), press: "again", go: "drafting" })], wallet: wallet(a, PRICES.draft5.each) }),
  rendering: (a) => ({ ...making(a, { ...JOBS.clip, title: "the final" }, 0.7), id: "rendering", pill: "Rendering" }),
  video: (a) => ({ ...done(a, JOBS.clip), id: "video" }),
  draftgone: (a) => ending(a, "draftgone", "idle", "Expired", "That draft is gone", "Drafts last 24 hours.", [main("Draft again", "retry", { cost: fmtCost(PRICES.draft5.each), press: "again", go: "drafting" })]),
  /* space */
  spaceform: (a) => ({ id: "spaceform", look: "ask", pill: "Needs a photo", title: "Product Grid", body: [{ t: "media", wide: true, items: [img("grid", "Nine product scenes", { chip: "Example" })] }, { t: "drop", text: "Drop one product photo" }], acts: [main("Add a photo", "plus", { press: "upload", go: "spaceask" })], wallet: wallet(a) }),
  spaceask: (a) => ({ ...askCard(a, { ...SPACE, ref: "bottle" }, {}), id: "spaceask" }),
  spacerun: (a) => ({ id: "spacerun", look: "work", pill: "3 of 4", title: "Product Grid is running", body: [steps(2)], acts: [act("Stop", "stop", { press: "stop", go: "stopped" })], wallet: wallet(a) }),
  spacepick: (a) => ({ id: "spacepick", look: "ask", pill: "Your turn", title: "Pick a look", body: [{ t: "media", pick: true, items: SHOTS.slice(0, 3).map((s, i) => img(s, `Look ${i + 1}`)) }, { t: "line", text: "The run waits for you." }], acts: [main("Use this look", "check", { pick: true, press: "pick", go: "spacerun" }), act("Stop here", "stop", { press: "stop", go: "stopped" })], wallet: wallet(a) }),
  spacedone: (a) => ({ id: "spacedone", look: "done", pill: "Done", title: "9 scenes are ready", body: [{ t: "media", wide: true, open: true, items: [img("grid", "Nine finished product scenes")] }], acts: [main("Save all", "down", { save: true }), act("Run it again", "retry", { press: "again", go: "spaceask" })], wallet: wallet(a, SPACE.cost) }),
  /* files */
  terms: (a) => ending(a, "terms", "ask", "Once only", "Are these yours to use?", "You need the right to use them.", [main("Yes, I agree", "check", { press: "agree", go: "pick" }), act("Read the terms", "out", { link: a.urls.home })], { wallet: null }),
  pick: () => ({ id: "pick", look: "ask", pill: "Your turn", title: "Add your photos", body: [{ t: "drop", text: "Drop photos or videos" }], acts: [main("Choose files", "plus", { press: "files", go: "uploading" })], wallet: null }),
  uploading: () => files("uploading", "work", "1 of 3", "Adding 3 photos", [1, 0.6, 0], []),
  added: () => files("added", "done", "Added", "3 photos are in", [1, 1, 1], [main("Make something", "sparkle", { say: "Make product photos from these" }), act("Add more", "plus", { press: "upload", go: "pick" })]),
  badfile: () => files("badfile", "fail", "Check one", "2 are in, 1 is too big", [1, 1, "Too big"], [main("Swap it", "retry", { press: "upload", go: "uploading" }), act("Use the 2", "check", { press: "wait", go: "added" })]),
  /* delete */
  delete: () => ({ id: "delete", look: "ask", pill: "Needs your OK", title: "Delete 3 photos?", body: [{ t: "media", small: true, items: ["bottle", "camera", "car"].map((s) => img(s, "A photo to delete")) }, { t: "line", text: "This can't be undone." }], acts: [{ label: "Delete 3", icon: "bin", kind: "danger", press: "approve", go: "deleted" }, act("Keep them", "x", { press: "decline", go: "kept" })], wallet: null }),
  deleted: (a) => ending(a, "deleted", "done", "Deleted", "3 photos are gone", null, [], { wallet: null }),
  kept: (a) => ending(a, "kept", "idle", "Kept", "Kept all 3", "Nothing was deleted.", [], { wallet: null }),
  deleteold: (a) => ending(a, "deleteold", "idle", "Timed out", "This ask is a day old", "Nothing was deleted.", [again("Ask me again", "delete")], { wallet: null }),
  /* publish */
  gaps: () => ({ id: "gaps", look: "stop", pill: "2 to fill", title: "Almost ready to publish", body: [{ t: "steps", items: [{ text: "Name", is: "done" }, { text: "Cover", is: "ask" }, { text: "One example", is: "ask" }] }], acts: [main("Fill them for me", "sparkle", { say: "Fill in the cover and example", go: "publish" })], wallet: null }),
  publish: () => ({ id: "publish", look: "ask", pill: "Needs your OK", title: "Publish Bottle Grid?", body: [{ t: "media", wide: true, items: [img("grid", "The cover")] }, { t: "facts", rows: [["Who sees it", "Everyone on Sloosh"], ["Cost", "Free"]] }], acts: [main("Publish", "up", { press: "approve", go: "live" }), act("Keep private", "lock", { press: "decline", go: "private" })], wallet: null }),
  live: (a) => ending(a, "live", "done", "Live", "Bottle Grid is live", "Anyone on Sloosh can run it.", [main("Open it", "out", { link: a.urls.home }), act("Copy link", "copy", { copy: a.urls.home })], { wallet: null }),
  private: (a) => ending(a, "private", "idle", "Private", "Kept private", "Only you can run it.", [], { wallet: null }),
  /* warehouse */
  nobrand: () => ({ id: "nobrand", look: "idle", pill: "Empty", title: "No brand in here yet", body: [{ t: "critter", src: "cat-rest.webp", alt: "Purl the clay cat asleep", text: "A website is enough." }], acts: [main("Add my website", "plus", { say: "Learn my brand from ", go: "reading" })], wallet: null }),
  reading: () => ({ id: "reading", look: "work", pill: "Reading", title: "Reading your website", body: [{ t: "steps", items: [{ text: "Logo", is: "done" }, { text: "Colours", is: "done" }, { text: "Voice", is: "now" }, { text: "Products", is: "next" }] }], acts: [], wallet: null }),
  brand: () => ({ id: "brand", look: "done", pill: "Ready", title: "Got it. This is you?", body: [{ t: "swatches", items: ["#E8641B", "#0A0A0A", "#F3EDE2", "#2F4A3C"] }, { t: "facts", rows: [["Voice", "Short, dry, warm"], ["Never", "White on yellow"]] }], acts: [main("Looks right", "check", { say: "That's right", go: "rule" }), act("Fix something", "pen", { say: "Change this: " })], wallet: null }),
  rule: () => ({ id: "rule", look: "ask", pill: "Keep it?", title: "Remember this for next time?", body: [{ t: "media", small: true, items: [img("shot-2", "The take you picked")] }, { t: "quote", text: "Product shots: dark set, green leaves." }], acts: [main("Keep it", "check", { press: "approve", go: "saved" }), act("Just this once", "x", { press: "decline" })], wallet: null }),
  siteblocked: (a) => ending(a, "siteblocked", "fail", "Couldn't read it", "That site shut the door", "Upload a logo, or try another page.", [main("Upload instead", "plus", { press: "upload" }), act("Another page", "retry", { say: "Try this page: ", go: "reading" })], { wallet: null }),
  saved: (a) => ending(a, "saved", "done", "Saved", "I'll start there next time", null, [act("See the rules", "out", { link: a.urls.home })], { wallet: null }),
  /* card itself */
  older: (a) => ending(a, "older", "idle", "Older", "There's a newer card below", null, [], { wallet: null }),
  offline: (a) => ending(a, "offline", "idle", "Lost touch", "Can't reach Sloosh", "Your run keeps going.", [main("Check again", "retry", { press: "refresh", go: "making" })]),
};

function files(id, look, pill, title, ps, acts) {
  const names = [["bottle", "bottle.jpg"], ["camera", "camera.jpg"], ["car", "car.jpg"]];
  return { id, look, pill, title, body: [{ t: "files", items: names.map(([s, name], i) => ({ ...img(s, name), name, p: ps[i] })) }], acts, wallet: null };
}
function home(a, title) {
  return { id: "home", look: "done", pill: a.plan.name, title, body: [{ t: "tiles", items: HOME }], acts: [], wallet: wallet(a) };
}

export function card(id, a, ctx = {}) {
  const c = { job: JOBS.images, p: 0.55, ...ctx };
  if (id === "blocked" && !c.decision) c.decision = decide(a, c.job);
  return (cards[id] ?? cards.failed)(a, c);
}

/* ---------- made-up people, labelled as such everywhere they appear ---------- */
const raw = (o) => ({ ...o, wallet: { totalCredits: 0, freeCredits: 0, remainingMonthlyCredits: 0, totalMonthlyCredits: 0, addOnCredits: 0, ...o.wallet } });
const budget = (limit, used, ask) => ({ configured: true, dailyLimitUnits: limit * 1000, settledTodayUnits: used * 1000, outstandingUnits: 0, remainingUnits: (limit - used) * 1000, confirmationThresholdUnits: ask * 1000 });
const paid = (name) => ({ name, creditsNextStep: "top_up" });
export const RAW = {
  first: () => raw({ firstRun: "ready", wallet: { totalCredits: 20, freeCredits: 20, freeCreditsTotal: 20 }, budget: { configured: false } }),
  low: () => raw({ wallet: { totalCredits: 2.6, freeCredits: 2.6, freeCreditsTotal: 20 }, budget: { configured: false } }),
  out: () => raw({ wallet: { totalCredits: 0, freeCredits: 0, freeCreditsTotal: 20 }, budget: { configured: false } }),
  max: () => raw({ plan: paid("Max"), wallet: { totalCredits: 912, remainingMonthlyCredits: 812, totalMonthlyCredits: 1135, monthlyResetsAt: "2027-01-12T00:00:00Z", freeCredits: 100, freeCreditsTotal: 100, freeCreditsExpiresAt: "2027-02-28T00:00:00Z" }, budget: budget(150, 32, 20) }),
  day: () => raw({ plan: paid("Max"), wallet: { totalCredits: 640, remainingMonthlyCredits: 640, totalMonthlyCredits: 1135, monthlyResetsAt: "2027-01-12T00:00:00Z" }, budget: budget(50, 50, 20) }),
  cap: () => raw({ plan: paid("Teams"), role: "member", wallet: { totalCredits: 4200, remainingMonthlyCredits: 4200, totalMonthlyCredits: 6000, monthlyResetsAt: "2027-01-12T00:00:00Z", allocation: { total: 200, left: 0 } }, budget: budget(150, 0, 20) }),
};
export const DEMO = Object.fromEntries(Object.entries(RAW).map(([k, f]) => [k, () => toAccount(f())]));
export const PEOPLE = [
  ["first", "Free, brand new"], ["low", "Free, running low"], ["out", "Free, all spent"],
  ["max", "Max plan"], ["day", "Max, limit hit"], ["cap", "Teammate with a cap"],
];
/** The person who shows a state best, for the map and the mock-ups. */
export const WHO_SHOWS = { first: "first", low: "low", out: "out", day: "day", cap: "cap", blocked: "low", limit: "first", ready: "first" };
export { spendable };
