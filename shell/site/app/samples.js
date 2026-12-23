// Sample work for each company, made from the brand's own pictures. Nothing here is a real client or a real number.
// Every total on screen is added up from the daily numbers below, so two screens can never disagree.
// `work` is what the two sides pass back and forth. Everything else is what the company's own screens show.

/** The same "random" number every time for the same words. */
export const rnd = (t) => { let h = 2166136261; for (const c of t) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 13; return ((h >>> 0) % 1000) / 1000; };
const img = (p) => `img/${p}.jpg`, sum = (a) => a.reduce((x, y) => x + y, 0);
const share = (text, v = 1, how) => ({ by: "studio", kind: "share", v, ...(text ? { text } : {}), ...(how ? { how } : {}) });
const yes = (v = 1) => ({ by: "brand", kind: "yes", v });
const because = (why, rule, v = 1) => ({ by: "brand", kind: "back", v, why: [why], rule: [rule] });
const piece = (id, title, photo, more = {}) => ({ id, title, ...(photo ? { image: img(photo) } : {}), v: 1, turn: "brand", due: 1, shared: true, talk: [share()], ...more });
const done = { turn: "done", due: 0 };

/** What each picture is called as a film, and what you see in it. */
const SEEN = {
  "ridge-coffee": ["Coffee on the ridge", "Someone pours coffee on a misty ridge, hood up."], rain: ["Hood up", "Rain beads and rolls off a green hood."], "tent-lake": ["One night out", "A tent glows by a still lake at night."],
  "coast-walk": ["The coast path", "Two people walk a wet path above the sea."], packing: ["What’s in the bag", "Hands pack a yellow bag: flask, jumper, map."], kitlay: ["The whole kit", "Everything for the weekend, laid out flat."], launch: ["Spring, finally", "Someone walks away through an orchard in bloom."],
  "launch-parcel": ["Open the box", "A box opens on a folded green jacket."], "shop-window": ["In the window", "A lit shop window at dusk."],
  "linen-light": ["Slow morning", "Light moves across an unmade linen bed."], "harbor-sofa": ["The good seat", "A blue sofa in a bright, quiet room."], sun: ["First cup", "Steam rises off an enamel mug in the sun."], chair: ["An empty chair", "A throw hangs over an old wooden chair."], jug: ["Plum on white", "A plum jug and bowls on a white shelf."], "wool-stack": ["Four jumpers", "Folded wool, stacked by a window."],
  kidrain: ["Straight in", "A yellow raincoat and red boots land in a puddle."], "juniper-boots": ["Every colour", "A row of small boots in every colour."], kidcaps: ["Three for the sun", "Three sun caps on a blue wall."], kidtees: ["Four tees", "Four small tees, folded in a square."], launchpack: ["First school bag", "A yellow bag on a plum wall."], turntable: ["Round and round", "A red shoe turns slowly on a stand."], tote: ["Hung in the sun", "A yellow tote hangs in the sun."],
};

// ---- Crafeed: ads, the way Bridge shows them ----
export const SCENES = [["Opening", 3], ["Story", 6], ["In use", 8], ["Detail", 6], ["Offer", 4]], LONG = sum(SCENES.map((x) => x[1]));
const TAGS = ["Hook", "Voice over", "Product in hand", "Close up", "Price on screen"];
// Per ad: dollars a day, price of 1,000 views, share who click, share of those who buy, basket size, and who is still watching after each scene.
const FILMS = [
  [96, 8.2, 0.0196, 0.029, 62, [38, 31, 26, 21, 17]], [74, 8.8, 0.0172, 0.027, 62, [31, 25, 22, 14, 11]], [88, 9.4, 0.0145, 0.026, 60, [24, 21, 17, 14, 11]],
  [52, 9.1, 0.0151, 0.022, 58, [33, 18, 15, 12, 9]], [64, 10.6, 0.0122, 0.021, 60, [17, 14, 12, 10, 8]], [41, 11.2, 0.0098, 0.018, 56, [22, 16, 9, 7, 5]],
];
const STILLS = [[58, 7.4, 0.0162, 0.026, 60], [46, 7.9, 0.0148, 0.024, 58], [37, 8.6, 0.0119, 0.021, 60], [29, 9.8, 0.0091, 0.017, 56]];
const DAYS = 30, STARTED = [30, 24, 30, 16, 21, 30, 30, 18, 26, 30];
function daily(id, [a, cpm, ctr, cvr, basket], from) {
  let left = 0; // part of a sale carries over, so the days add up to whole sales
  return Array.from({ length: DAYS }, (_, d) => {
    if (d < DAYS - from) return { spend: 0, views: 0, clicks: 0, sales: 0, money: 0 };
    const spend = Math.round(a * (0.8 + rnd(id + "s" + d) * 0.4)), views = Math.round((spend / cpm) * 1000), clicks = Math.round(views * ctr * (0.85 + rnd(id + "c" + d) * 0.3));
    const want = clicks * cvr * (0.7 + rnd(id + "b" + d) * 0.6) + left, sales = Math.round(want); left = want - sales;
    return { spend, views, clicks, sales, money: sales * basket };
  });
}
function ads(b) {
  const films = FILMS.map((n, i) => { const p = b.pictures[i % b.pictures.length], id = "v" + (i + 1); return { id, kind: "video", title: SEEN[p][0], image: img(p), goal: i % 3 === 1 ? "New people" : "Sales", on: i !== 5, watch: n[5], days: daily(id, n, STARTED[i]), photos: SCENES.map((_, k) => b.pictures[(i + k) % b.pictures.length]) }; });
  const stills = STILLS.map((n, i) => { const [t, p] = b.ads[i], id = "s" + (i + 1); return { id, kind: "picture", title: t, image: img(p), goal: i % 2 ? "New people" : "Sales", on: i !== 3, days: daily(id, n, STARTED[6 + i]) }; });
  const live = [...films, ...stills], rest = b.ads.slice(4), odd = b.pictures.at(-1);
  const make = [...rest.map(([t, p]) => [t, p]), [SEEN[odd][0], odd], ["One more look", b.products.at(-1)[1]], ["Back in stock", b.products[1][1]]].slice(0, 5);
  return { live, usual: SCENES.map((_, k) => sum(films.map((f) => f.watch[k])) / films.length),
    products: b.products.map(([title, p], i) => ({ id: "c" + (i + 1), title, image: img(p), days: daily("c" + i, [22 + i * 7 - (i % 2) * 12, 8 + (i % 3), 0.021 - i * 0.0021, 0.029 - (i % 3) * 0.004, 58], DAYS) })),
    work: [...make.map(([t, p], i) => piece("n" + (i + 1), t, p, [{ due: 0 }, {}, { due: 2 }, { turn: "studio", due: 3, shared: false, talk: [] }, { ...done, talk: [share(), yes()] }][i])), ...live.map((a) => piece(a.id, a.title, "", { image: a.image, ...done, live: true, talk: [] }))] };
}
/** An ad's numbers over the last n days, added up. */
export function total(rows, n = DAYS) {
  const t = { spend: 0, views: 0, clicks: 0, sales: 0, money: 0 };
  for (const days of rows) for (const d of days.slice(-n)) for (const k in t) t[k] += d[k];
  const per = (a, b2) => (b2 ? a / b2 : 0);
  return { ...t, earn: per(t.money, t.spend), each: per(t.spend, t.sales), cpm: per(t.spend * 1000, t.views), cpc: per(t.spend, t.clicks), ctr: per(t.clicks, t.views) * 100, cvr: per(t.sales, t.clicks) * 100, basket: per(t.money, t.sales) };
}
/** Scene by scene: how many stayed, next to the usual ad. */
export function scenes(ad, usual) {
  let at = 0;
  return SCENES.map(([name, long], i) => {
    const kept = (a) => a[i] / (i ? a[i - 1] : 100), left = ad.watch[i], p = ad.photos[i], from = at; at += long;
    return { i, name, from, to: at, left, lost: (i ? ad.watch[i - 1] : 100) - left, gap: kept(ad.watch) / kept(usual) - 1, image: img(p), says: SEEN[p][1], tag: TAGS[i] };
  });
}
export const best = (list) => list.reduce((a, b) => (b.gap > a.gap ? b : a)), worst = (list) => list.reduce((a, b) => (b.gap < a.gap ? b : a));

// ---- KTLG: products in batches, then a race between pictures ----
const BATCHES = [["live", "Winter drop", 0.39], ["next", "Spring colours", 0.22], ["autumn", "Autumn drop", 0.2], ["core", "Core range", 1]];
function pictures(b, why) {
  const all = b.catalogue.flatMap(([title, photo, colours = []]) => (colours.length ? colours.map((c, i) => [title, `c/${photo}${i ? "-" + c.toLowerCase() : ""}`, c]) : [[title, photo]]));
  let from = 0, at = 0;
  const work = BATCHES.flatMap(([batch, , part]) => {
    const some = all.slice(from, part === 1 ? all.length : from + Math.round(all.length * part)), n = some.length; from += n;
    return some.map(([title, photo, colour], i) => {
      const w = piece("p" + ++at, title, photo, { ...done, batch, ...(colour ? { colour } : {}) });
      const again = (k) => Object.assign(w, { v: 2, talk: [share(), because(k, why[k]), share("", 2, "again")] });
      if (batch === "live") { if (i === 4) Object.assign(w, { turn: "studio", due: -2, talk: [share(), because("Colour", why.Colour)] }); else if (i < n - Math.round(n * 0.29)) Object.assign(w, { turn: "brand", due: i ? 1 : 0 }); if (!i) again("Crop"); }
      else if (batch === "next") Object.assign(w, i < 2 ? { turn: "brand", due: 5 } : { turn: "studio", due: 6, shared: false, talk: [] });
      else if (i < (batch === "autumn" ? Math.ceil(n * 0.4) : n - 2)) again(["Crop", "Angle", "Crop", "Background", "Crop"][i % 5]);
      if (w.turn === "done") w.talk.push(yes(w.v));
      return w;
    });
  });
  const base = [2.1, 2.8, 3.3, 1.9, 2.6], lift = [[1.1, 1.38, 0.94], [0.97, 1.09, 1.21], [1.16, 1.04, 0.9], [0.91, 0.84, 0.95], [1.27, 1.12, 1.05]], names = ["Closer", "Turned around", "Evening light"];
  return { batches: BATCHES.map(([id, name]) => ({ id, name })), work,
    tests: b.catalogue.slice(0, 5).map(([title, photo], i) => ({ id: "t" + (i + 1), title, image: img(photo), seen: 1800 + Math.round(rnd("t" + i) * 2600), left: i === 3 ? 6 : i === 2 ? 2 : 0, takes: [["Your picture", base[i], img(photo)], ...names.map((n, k) => [n, +(base[i] * lift[i][k]).toFixed(1), img(photo)])].map(([name, rate, image], k) => ({ name, rate, image, k })) })),
    night: [["tag", "A shop like yours cut its price", "12% off since last night", 0], ["search", "People search for a colour you have", "Your page does not say it", 1], ["eye", "Nobody scrolls past the second picture", "The best one is number four", 2], ["store", "Two sizes sold out", "The page still leads with them", 3]].map(([icon, title, text, i]) => ({ id: "w" + (i + 1), icon, title, text, product: b.catalogue[i][0], image: img(b.catalogue[i][1]) })) };
}

// ---- Content Factory: pages that post every day ----
export const WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const PAGES = [["made", "How it’s made", "Slow, close, hands only"], ["test", "We tried to break it", "One test, one take"], ["out", "Seen outside", "Real days, no script"]];
const LINES = { made: ["How a seam gets its shape", "Six steps, no words", "The part you never see", "One pair of hands", "Colour, mixed by eye", "The last check", "What we throw away"], test: ["100 washes later", "Dropped from the roof", "Left out all night", "One week, no breaks", "We let a dog have it", "Heavier than it looks", "Can it take a bus?"], out: ["Seen on the 7 am train", "Somebody’s good day", "Rain, and nobody cared", "Taken by a customer", "Same one, ten years on", "Lunch, outside", "The long way home"] };
function posts(b, why) {
  const pics = [...new Set([...b.pictures, ...b.catalogue.flatMap(([, p, cs = []]) => (cs.length ? [`c/${p}`, `c/${p}-${cs[1].toLowerCase()}`] : [p])), ...b.launch])], at = (n) => img(pics[n % pics.length]);
  const work = PAGES.flatMap(([page], p) => WEEK.map((_, day) => {
    const n = p * 7 + day, more = day < 2 ? { ...done, talk: [share(), yes()] } : day === 2 ? { due: 0 } : day === 3 ? { due: 1 } : day === 4 && p === 1 ? { turn: "studio", due: 1, talk: [share(), because("Opening", why.Opening)] } : { turn: "studio", due: day - 2, shared: false, talk: [] };
    return piece("d" + (n + 1), LINES[page][day], "", { image: at(n), page, day, ...more });
  }));
  const views = Array.from({ length: DAYS }, (_, d) => Math.round((3000 + d * 180) * (0.75 + rnd("view" + d) * 0.5)));
  const past = Array.from({ length: 9 }, (_, i) => ({ id: "o" + (i + 1), title: LINES[PAGES[i % 3][0]][(i * 2 + 3) % 7], page: PAGES[i % 3][0], image: at(i * 3 + 1), views: Math.round(41000 / (1 + i * 0.62)), saved: Math.round(1900 / (1 + i * 0.7)), kept: 61 - i * 4 }));
  const [a, c, d] = b.products.map((p) => p[0].toLowerCase());
  return { work, views, past, pages: PAGES.map(([id, name, how], i) => ({ id, name, how, fans: [8400, 5100, 2300][i], up: [620, 940, 180][i], days: [2.6, 3.4, 0.9][i] })),
    ideas: [[`30 days with the ${a}`, "test", "Long tests keep people to the end"], [`The ${c}, from start to finish`, "made", "Slow hands got the most saves"], [`Where people really take the ${d}`, "out", "Questions bring comments"], [`Ten strangers try to fix the ${a}`, "test", "People stay to see who fails"], [`Three owners, same ${c}`, "out", "Old things travel far"], [`The sound of the ${d}`, "made", "Close sound holds the first 3 seconds"]].map(([title, page, because], i) => ({ id: "i" + (i + 1), title, page, because, image: at(i * 2 + 2) })) };
}

// ---- Herd Unherd: read the herd, find the empty ground, make one thing ----
const POSTERS = ["Main poster", "Film, first shot", "Street poster", "Film, last shot", "Press picture", "Shop window"], GROUPS = [["Film", [1, 3]], ["Posters", [0, 2]], ["Out in the world", [4, 5]]];
function campaign(b, why) {
  const work = POSTERS.map((t, i) => piece("h" + (i + 1), t, b.launch[i], [{ v: 2, due: 0, talk: [share(), because("Look", why.Look), share("Closer now. Take a look.", 2)] }, { talk: [share("Ready for you.")] }, { turn: "studio", due: -2, talk: [share(), { by: "brand", kind: "back", v: 1, text: "Closer, please. I want to see the detail." }] }, { due: 2, talk: [share("Ready for you.")] }, { ...done, talk: [share(), yes()] }, { ...done, talk: [share(), yes()] }][i]));
  const spots = [[0.74, 0.3, 17], [0.62, 0.62, 13], [0.3, 0.76, 8]], herd = spots.flatMap(([x, y, n], g) => Array.from({ length: n }, (_, i) => { const a = rnd(`a${g}-${i}`) * 6.283, r = Math.sqrt(rnd(`r${g}-${i}`)) * 0.19; return [+(x + Math.cos(a) * r).toFixed(3), +(y + Math.sin(a) * r).toFixed(3)]; }));
  return { work, herd, groups: GROUPS.map(([name, at]) => ({ name, ids: at.map((i) => "h" + (i + 1)) })), ideas: b.ideas.map(([name, line], i) => ({ id: "k" + (i + 1), name, line, image: img(b.launch[i]) })),
    shots: b.launch.map((p, i) => ({ i, from: i * 5, to: i * 5 + 5, image: img(p), says: SEEN[p][1], name: ["Wide", "Close", "Close", "Wide", "Hands", "End"][i] })),
    drops: [["Reels", "9 / 16"], ["Feed", "4 / 5"], ["Shorts", "9 / 16"], ["X", "16 / 9"]].map(([name, shape], i) => ({ id: "r" + (i + 1), name, shape, image: img(b.launch[(i * 2 + 1) % 6]), says: ["Opens on the face", "One picture, one line", "Starts at the end", "The line does the work"][i] })) };
}
/** How many of the herd's posts stand near a spot. */
export const near = (herd, [x, y]) => herd.filter(([a, b]) => Math.hypot(a - x, b - y) < 0.2).length;

// ---- 4Lunches: surveys people answer out loud ----
export const PEOPLE_KINDS = { new: "New buyers", often: "Regulars", gift: "Gift buyers", quiet: "Gone quiet" }, SCORE = "Would tell a friend";
/** The questions, and how often each answer comes. People who went quiet get their own two. */
export const ASKS = {
  why: { ask: "Why did you buy it?", of: { "It lasts": 34, "How it looks": 27, "A friend said so": 18, "The price": 13, "Nothing else fit": 8 } },
  stop: { ask: "What nearly stopped you?", of: { "Could not tell the size": 31, "Nothing did": 26, "Delivery cost came late": 24, "Not sure of the colour": 19 } },
  found: { ask: "How did you find us?", of: { "A friend": 38, "Social": 29, "Search": 21, "Walked past": 12 } },
  left: { ask: "Why did you stop buying?", of: { "Forgot about you": 36, "Did not need more": 28, "The size was wrong": 20, "Found it cheaper": 16 } },
  back: { ask: "What would bring you back?", of: { "Seeing what is new": 41, "A reminder": 26, "Easier returns": 20, "Nothing would": 13 } },
};
const LEAN = { "gift:A friend": 2, "gift:Could not tell the size": 1.8, "often:It lasts": 1.9, "often:Nothing did": 1.7, "new:Social": 1.5, "new:Delivery cost came late": 1.4 };
const WHO = { new: 148, often: 108, gift: 45, quiet: 111 }, MOOD = { new: 7, often: 8, gift: 7, quiet: 4 };
const WONDER = { "How big is it, really?": 30, "What does delivery cost?": 24, "Can I send it back?": 17, "Will this colour come back?": 13, "How do I look after it?": 10, "Where is it made?": 6 };
/** One answer out of many, always the same one for the same person. */
function choose(of, group, r) { const w = Object.entries(of).map(([k, n]) => [k, n * (LEAN[`${group}:${k}`] ?? 1)]); let at = r * sum(w.map((x) => x[1])); return (w.find(([, n]) => (at -= n) < 0) ?? w.at(-1))[0]; }
export const base = (rows, field) => rows.filter((p) => p[field]);
/** How a group answered one question, most common first. */
export const result = (rows, field) => { const all = base(rows, field); return Object.keys(ASKS[field].of).map((name) => { const n = all.filter((p) => p[field] === name).length; return { name, n, share: (n / all.length) * 100 }; }).filter((r) => all.length).sort((a, b) => b.n - a.n); };
export const average = (rows) => (sum(rows.map((p) => p.score)) / rows.length).toFixed(1);
// The answers you can listen to. Each one is also a person in the list, with what they said filled in.
const VOICES = [
  ["Priya", "The size", "new", 7, { stop: "Could not tell the size" }, (a) => [["us", "What nearly stopped you?"], ["them", `I looked at the ${a} for ages. I could not tell how big it is.`], ["us", "What would have helped?"], ["them", "One photo next to a person. That is all."]]],
  ["Marcus", "A friend", "gift", 9, { found: "A friend" }, () => [["us", "How did you find us?"], ["them", "My sister has one. She would not stop talking about it."], ["us", "What did she say?"], ["them", "That she has had it for years. So I got one for a friend."]]],
  ["Ana", "Going quiet", "quiet", 6, { left: "Forgot about you" }, () => [["us", "It has been a while. What happened?"], ["them", "Nothing bad. I just forgot about you."], ["us", "What would bring you back?"], ["them", "Show me what is new. Not every day, though."]]],
  ["Kwame", "Delivery", "new", 6, { stop: "Delivery cost came late" }, () => [["us", "What nearly stopped you?"], ["them", "Delivery. I only saw the cost on the last page."], ["us", "Was it too much?"], ["them", "No. I just want to know at the start."]]],
  ["Sofia", "Why it lasts", "often", 10, { why: "It lasts" }, (a) => [["us", "Why did you buy it again?"], ["them", `My first ${a.replace(/s$/, "")} order was four years ago. Still going.`], ["us", "What do you tell people?"], ["them", "Buy it once. You will not need another."]]],
  ["Ben", "The colour", "new", 7, { stop: "Not sure of the colour" }, () => [["us", "What nearly stopped you?"], ["them", "The colour looked different in every photo."], ["us", "Which one was right?"], ["them", "The one outside, in daylight."]]],
  ["Leila", "Coming back", "often", 9, { stop: "Nothing did" }, () => [["us", "What nearly stopped you?"], ["them", "Nothing. I knew what I wanted."], ["us", "What should we make next?"], ["them", "The same thing in more colours."]]],
  ["Tom", "The wrong size", "quiet", 3, { left: "The size was wrong" }, () => [["us", "Why did you stop buying?"], ["them", "It came too big, and sending it back was a pain."], ["us", "What would bring you back?"], ["them", "Make that part easy."]]],
];
// What several people say, and who can do something about it. `to` is another company's outcome.
const HEARD = [
  ["i1", "They cannot tell how big it is", (p) => p.stop === "Could not tell the size" || p.left === "The size was wrong", ["stop", "left"], 0, 1, "Show it next to a person.", "pictures"],
  ["i2", "Friends bring them in", (p) => p.found === "A friend", ["found"], 1, 1, "Let a customer say it in an ad.", "ads"],
  ["i3", "They buy it because it lasts", (p) => p.why === "It lasts", ["why"], 4, 3, "Build the next idea on it.", "campaign"],
  ["i4", "They forget. They do not leave", (p) => p.left === "Forgot about you", ["left"], 2, 1, "Show quiet customers what is new.", "ads"],
  ["i5", "Delivery cost comes too late", (p) => p.stop === "Delivery cost came late", ["stop"], 3, 1, "Say the cost on the product page.", null],
];
const NEXT = [
  ["The first look", "Thinking back to the very first time you came across us, what was it that made you stop and look?", "What made you stop and look?"],
  ["What is missing", "Is there anything that you were hoping to find with us and did not manage to find this time?", "What did you hope to find?"],
  ["The price", "Do you not agree that the price is fair for something that is made this well?", "How did the price feel?"],
  ["A gift", "Have you ever bought something from us for another person, and if so, who was it for?", "Who did you last buy a gift for?"],
  ["In use", "Where were you the last time that you used it, and what were you doing?", "Where did you last use it?"],
  ["One more thing", "Before we finish, is there anything else at all that you would like us to know?", "What else should we know?"],
];
function listening(b, why) {
  const a = b.products[0][0].toLowerCase(), key = b.name;
  const people = Object.entries(WHO).flatMap(([group, many]) => Array.from({ length: many }, (_, i) => {
    const r = (k) => rnd(key + group + k + i), quiet = group === "quiet", pick = (f) => choose(ASKS[f].of, group, r(f));
    return { group, survey: quiet ? "s2" : "s1", ago: Math.floor(r("day") ** 1.3 * 30), score: Math.min(10, MOOD[group] - 1 + Math.floor(r("mood") * 4)), ...(quiet ? { left: pick("left"), back: pick("back") } : { why: pick("why"), stop: pick("stop"), found: pick("found") }), wonder: r("ask") < 0.44 ? choose(WONDER, group, r("wonder")) : null };
  }));
  const voices = VOICES.map(([who, topic, group, score, said, talk], i) => { const me = people.filter((p) => p.group === group)[i], lines = talk(a); Object.assign(me, said, { score }); return { id: "l" + (i + 1), who, topic, group, score, survey: me.survey, lines, long: lines.length * 6 + i }; });
  const insights = HEARD.map(([id, title, is, fields, voice, line, todo, to], i) => ({ id, title, n: people.filter(is).length, of: people.filter((p) => fields.some((f) => p[f])).length, voice: voices[voice].id, quote: voices[voice].lines[line][1], todo, to, image: img(b.products[i][1]) })).sort((x, y) => y.n / y.of - x.n / x.of);
  const asked = Object.keys(WONDER).map((text, i) => { const who = people.filter((p) => p.wonder === text), rate = (g) => who.filter((p) => p.group === g).length; return { id: "a" + (i + 1), text, n: who.length, most: Object.keys(PEOPLE_KINDS).reduce((x, y) => (rate(y) > rate(x) ? y : x)) }; }).sort((x, y) => y.n - x.n);
  const turn = [{ v: 2, due: 0, talk: [share(), because("Length", why.Length), share("Shorter now. Have a read.", 2)] }, { talk: [share("Ready for you.")] }, { turn: "studio", due: -2, talk: [share(), because("Leading", why.Leading)] }, { due: 2, talk: [share("Ready for you.")] }, { ...done, v: 2, talk: [share(), because("Length", why.Length), share("", 2), yes(2)] }, { ...done, talk: [share(), yes()] }];
  return { people, voices, insights, asked, next: "Next season", companies: { pictures: "ktlg", ads: "crafeed", campaign: "herdunherd" },
    surveys: [{ id: "s1", name: "After the first week", when: "Sent 7 days after an order", sent: 940, asks: ["why", "stop", "found"] }, { id: "s2", name: "We miss you", when: "Sent after 6 quiet months", sent: 620, asks: ["left", "back"] }],
    work: NEXT.map(([title, long, short], i) => piece("q" + (i + 1), title, "", { says: [long, short], ...turn[i] })) };
}

const MAKE = { pictures, ads, campaign, posts, listening }, kept = new Map();
/** Everything a company shows for one brand. Made once and kept. */
export function sample(outcome, key, b, why) {
  const k = outcome + key; if (!kept.has(k)) kept.set(k, MAKE[outcome](b, why)); return kept.get(k);
}
