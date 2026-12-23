// The bigger jobs: growth research, ad breakdowns, short dramas.
// Research steps and their caps are a real Sloosh plan, read 23 Dec 2026. Every finding below is a made-up brand.
import { img, act, main } from "./bits.js";
import { fmtCost, PRICES } from "./wallet.js";

export const RESEARCH = [
  ["site", "Website", "Pages, prices, socials", 0.45], ["stack", "Tools", "What it runs on", 1.725], ["growth", "Traffic", "Two years of visits", 3.75],
  ["search", "Search", "Keywords and AI answers", 4.5], ["ads", "Ads", "What runs, and how long", 1.845], ["mentions", "Mentions", "Who talks about it", 1.913],
  ["content", "Posts", "Best and worst, by channel", 3.96], ["links", "Links", "Who links to it", 1.5], ["hiring", "Hiring", "What it builds next", 0.75], ["moves", "Big moves", "Launches against traffic", 0],
];
const cap = (ids) => RESEARCH.filter((s) => !ids || ids.includes(s[0])).reduce((t, s) => t + s[3], 0);
const LITE = ["site", "ads", "content"];
const EPISODE = 6;

export const PLUS_JOBS = {
  research: { kind: "research", title: "Research Fernway", noun: "step", count: 1, each: 0, cost: +cap().toFixed(3), actual: 5.1, model: "Growth research", size: "10 steps", outs: [],
    options: [{ id: "all", label: "All 10 steps", cost: +cap().toFixed(3), upTo: true }, { id: "lite", label: "Just ads and posts", cost: +cap(LITE).toFixed(3), upTo: true, set: { size: "3 steps", only: LITE, actual: 0.8 } }] },
  ad: { kind: "ad", title: "Break down one ad", noun: "ad", count: 1, each: 0, cost: 5, model: "Ad breakdown", size: "10 seconds", outs: [] }, // 5 is a placeholder
  episode: { kind: "episode", title: "Episode 1", noun: "shot", count: 1, each: 0, cost: +(PRICES.video5.each * EPISODE).toFixed(2), model: PRICES.video5.model, size: "6 shots, 9:16", outs: ["board-5"], video: "episode.mp4",
    options: [{ id: "full", label: "Full quality", cost: +(PRICES.video5.each * EPISODE).toFixed(2) }, { id: "draft", label: "Rough drafts first", cost: +(PRICES.draft5.each * EPISODE).toFixed(2), set: { model: PRICES.draft5.model } }] },
};

const TRAFFIC = [18, 19, 21, 20, 22, 24, 23, 26, 27, 31, 48, 63, 71, 74, 78, 76, 83, 88, 104, 126, 131, 137, 142, 149];
const MONTHS = ["Jan 25", "Feb 25", "Mar 25", "Apr 25", "May 25", "Jun 25", "Jul 25", "Aug 25", "Sep 25", "Oct 25", "Nov 25", "Dec 25", "Jan 26", "Feb 26", "Mar 26", "Apr 26", "May 26", "Jun 26", "Jul 26", "Aug 26", "Sep 26", "Oct 26", "Nov 26", "Dec 26"];
export const chart = { t: "chart", name: "Visits a month", unit: "k", points: TRAFFIC, labels: MONTHS, marks: [{ i: 10, text: "Creator ads" }, { i: 18, text: "Refill pack" }] };
export const wall = { t: "wall", items: [
  img("ad-1", "A creator holds up a serum", { video: "ad.mp4", time: "0:10", title: "Creator, to camera", sub: "Live 214 days" }), img("brand-1", "A woman holds a bottle", { title: "Founder portrait", sub: "Live 96 days" }),
  img("brand-2", "A poster for a daily ritual", { title: "Big type poster", sub: "Live 61 days" }), img("shot-2", "A bottle among leaves", { title: "Bottle in leaves", sub: "Live 12 days" }),
] };
export const path = { t: "path", items: [["Get noticed", "Creator ads", "Seen"], ["Sign up", "Skin quiz", "Seen"], ["First win", "Sample in 3 days", "Guess"], ["Pay", "Refill plan", "Seen"], ["Share", "Give a sample", "Seen"]] };
export const plays = { t: "plays", items: [
  ["Put a creator to camera", "A day", "Make a creator-style ad for my product"], ["Turn the quiz into a hook", "A day", "Write three quiz hooks for my product"],
  ["Shoot it among leaves", "A day", "Make product photos among wet leaves"], ["Sell the refill, not the bottle", "A week", "Plan a refill campaign for my product"],
] };
const TABS = [["Growth", [chart]], ["Ads", [wall]], ["Customers", [path]], ["Do next", [plays]]];
const BEATS = [
  ["Hook", 0, 2, "Bottle up in second one", "ad-1"], ["Promise", 2, 4, "One claim, one smile", "ad-2"], ["Proof", 4, 6, "Eyes go to the product", "ad-3"], ["Why me", 6, 8.5, "Leans in, lowers voice", "ad-4"], ["Ask", 8.5, 10, "Offers it to you", "ad-5"],
];
export const beats = { t: "beats", video: "ad.mp4", total: 10, items: BEATS.map(([name, at, to, text, src]) => ({ name, at, to, text, ...img(src, `${name}: ${text}`) })) };
const SHOTS = ["Down the steps", "Ducks low", "Over the crates", "Down the pier", "The leap", "Made it"];
export const shots = { t: "shots", items: SHOTS.map((title, i) => img(`board-${i + 1}`, title, { title })) };
export const compare = { t: "compare", a: img("shot-1", "Black stone"), b: img("shot-2", "Wet leaves") };

const line = (text) => ({ t: "line", text });
const sample = line("Sample brand. Numbers are made up.");
export const plusCards = {
  researchsite: () => ({ id: "researchsite", look: "ask", pill: "Which one?", title: "Which site is Fernway?", body: [line("Checked for free.")], choices: [["fernway.example", "The shop"], ["fernway-hotels.example", "A hotel"]], acts: [main("fernway.example", "check", { press: "pick", go: "researchask" }), act("Another site", "pen", { say: "It's this one: " })], wallet: null }),
  researchrun: (a, c, w) => { const all = RESEARCH.filter((s) => !c.job?.only || c.job.only.includes(s[0])), at = (c.p ?? 0.45) * all.length; return { id: "researchrun", look: "work", pill: `${Math.floor(at)} of ${all.length}`, title: "Researching Fernway", body: [{ t: "steps", two: true, items: all.map(([, text, sub], i) => ({ text, sub, is: i < Math.floor(at) ? "done" : i < at ? "now" : i < at + 3 && i > 0 ? "now" : "next" })) }], acts: [], wallet: w }; },
  teardown: (a, c, w) => ({ id: "teardown", look: "done", pill: "Done", title: "How Fernway grows", body: [{ t: "tabs", items: TABS.map(([name, body]) => ({ name, body })) }, sample], acts: [main("Do the first play", "sparkle", { say: plays.items[0][2] }), act("Full report", "out", { link: a.urls.home })], wallet: w }),
  researchsome: (a, c, w) => ({ id: "researchsome", look: "done", pill: "9 of 10", title: "One step came back empty", body: [{ t: "steps", items: [{ text: "Nine steps saved", is: "done" }, { text: "Search: not seen", is: "ask" }] }, line("Empty steps are free.")], acts: [main("Retry that step", "retry", { press: "retry", go: "researchrun" }), act("Read what we have", "grid", { press: "wait", go: "teardown" })], wallet: w }),
  adreading: (a, c, w) => ({ id: "adreading", look: "work", pill: "Watching", title: "Taking the ad apart", body: [{ t: "progress", p: c.p ?? 0.5 }], acts: [], wallet: w }),
  recipe: (a, c, w) => ({ id: "recipe", look: "done", pill: "5 beats", title: "Why this ad works", body: [beats], acts: [main("Make mine like this", "sparkle", { say: "Make mine with this ad's structure", go: "ask" }), act("Save the recipe", "heart", { say: "Save this recipe to my Warehouse" })], wallet: w }),
  adbad: (a, c, w) => ({ id: "adbad", look: "fail", pill: "Can't open it", title: "That link won't open", body: [line("Nothing was charged. Upload the file instead.")], acts: [main("Upload it", "plus", { press: "upload", go: "adreading" })], wallet: w }),
  series: () => ({ id: "series", look: "ask", pill: "Plan", title: "The Last Ferry, 3 episodes", body: [{ t: "steps", items: [{ text: "He misses the boat", sub: "Episode 1", is: "now" }, { text: "She saw him jump", sub: "Episode 2", is: "next" }, { text: "The wrong island", sub: "Episode 3", is: "next" }] }], acts: [main("Draw episode 1", "pen", { say: "Draw the storyboard for episode 1", go: "storyboard" }), act("Change the story", "retry", { say: "Change the story: " })], wallet: null }),
  storyboard: (a, c, w) => ({ id: "storyboard", look: "ask", pill: "6 shots", title: "Episode 1, shot by shot", body: [shots, line("Tap a shot to redo it.")], acts: [main("Make the clips", "play", { say: "Make the clips for episode 1", redo: true, go: "episodeask" })], wallet: w }),
  clips: (a, c, w) => { const k = Math.floor((c.p ?? 0.5) * EPISODE); return { id: "clips", look: "work", pill: `${k} of 6`, title: "Filming episode 1", body: [{ t: "shots", items: shots.items.map((s, i) => i < k ? s : { ...s, wait: true }) }], acts: [], wallet: w }; },
  episode: (a, c, w) => ({ id: "episode", look: "done", pill: "Done", title: "Episode 1 is ready", body: [{ t: "media", tall: true, items: [img("board-5", "Episode 1", { video: "episode.mp4", time: "0:12" })] }], acts: [main("Save", "down", { save: true }), act("Start episode 2", "right", { say: "Start episode 2" })], wallet: w }),
  compare: () => ({ id: "compare", look: "done", pill: "Two looks", title: "Drag to compare", body: [compare], acts: [main("Use the leaves", "check", { say: "Use the wet leaves look" }), act("Use the stone", "check", { say: "Use the black stone look" })], wallet: null }),
  examples: () => ({ id: "examples", look: "done", pill: "Inline", title: "What I can show right here", body: [{ t: "menu", items: INLINE.map(([id, name, sub]) => ({ name, sub, say: `Show me an example: ${id}` })) }], acts: [], wallet: null }),
};
/** Everything that can live inside the chat. [card, name, one line, where Sloosh is with it] */
export const INLINE = [
  ["board", "What we found", "Finds, sources, what we took", "new"], ["teardown", "Growth research", "Charts, ads and plays, in tabs", "now"], ["recipe", "Ad breakdown", "Tap a beat, jump there", "now"],
  ["storyboard", "Storyboard", "Tap a shot to redo it", "soon"], ["episode", "Player", "Watch without leaving", "now"], ["compare", "Compare", "Drag between two looks", "new"],
  ["researchrun", "Live progress", "Moves by itself", "now"], ["gallery", "Picker", "Opens full screen", "new"], ["ok", "Credits", "What's left, what it buys", "new"],
];
export { fmtCost };
