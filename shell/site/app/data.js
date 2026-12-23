// Three made-up brands, the real ShopOS companies, and one outcome for each company.
// Company names and logos come from the ShopOS site (src/modules/shopos-grid/content.ts). The sample work is in samples.js.

export const STUDIOS = {
  ktlg: { name: "KTLG", logo: "ktlg", dark: "ktlg-light", wide: 2.34 },
  crafeed: { name: "Crafeed", logo: "crafeed", wide: 0.98 },
  herdunherd: { name: "Herd Unherd", logo: "herdunherd", wide: 1 },
  "content-factory": { name: "Content Factory", logo: "content-factory", wide: 1.52 },
  "4lunches": { name: "4Lunches", logo: "4lunches", wide: 4.1 },
};

/** Who owns each one. A first draft: every name can be changed on the People screen, and an empty one shows the company's name. */
export const OWNERS = { crafeed: "Raghav", ktlg: "Shubham", herdunherd: "Siddhartha", "4lunches": "Faiz", "content-factory": "", sloosh: "Ajay" };

// What the second step adds. Each one does something you can see.
export const KIT = {
  voice: { kind: "Skill", name: "Brand voice", icon: "megaphone" }, picture: { kind: "Skill", name: "Picture maker", icon: "eye" }, ads: { kind: "Skill", name: "Ad maker", icon: "spark" },
  check: { kind: "Workflow", name: "Check our rules", icon: "check" }, teach: { kind: "Workflow", name: "Learn from feedback", icon: "back" },
  monday: { kind: "Routine", name: "Monday plan", icon: "rocket" }, friday: { kind: "Routine", name: "Friday wrap-up", icon: "clock" },
};

const LOOKS = ["Show the product first", "Six words at most", "No other logos"];
// Each company's outcome: what is measured, and why a piece goes back (one tap each) with the rule it teaches.
export const OUTCOMES = {
  ads: { studio: "crafeed", title: "Ads that bring in orders", measure: "back for each $1 of ads", unit: "$", start: 2.1, goal: 3.5, rules: LOOKS, one: "ad", why: { Opening: "Show the product in 3 seconds", Words: "Say one thing", Offer: "End on the offer", Look: "Keep it looking like us" } },
  pictures: { studio: "ktlg", title: "Product pictures that sell", measure: "of shoppers add to cart", unit: "%", start: 3.1, now: 3.6, goal: 4.5, rules: LOOKS, one: "product", why: { Colour: "Match the real colour", Angle: "Show the front first", Background: "Keep the background plain", Crop: "Leave room around it", Fit: "Let it hang naturally", Logo: "Keep the print sharp" } },
  posts: { studio: "content-factory", title: "A new post every day", measure: "views a day", unit: "", start: 3000, goal: 12000, rules: LOOKS, one: "post", why: { Opening: "Start in the middle", Length: "End before they leave", Words: "Say one thing", Look: "Keep it looking like us" } },
  campaign: { studio: "herdunherd", title: "A campaign people talk about", measure: "people search our name a week", unit: "", start: 900, now: 1240, goal: 3000, rules: LOOKS, one: "piece", why: { Look: "Keep it looking like us", Seen: "Never look like the category", Words: "Six words at most", Craft: "Finish every edge" } },
  listening: { studio: "4lunches", title: "Know what customers want", measure: "customers heard in 30 days", unit: "", start: 90, goal: 600, rules: ["Say who is asking", "One question at a time", "Never ask for private details"], one: "question", why: { Length: "One breath at most", Tone: "Sound like a person", Leading: "Never lead the answer", Order: "Easy questions first" } },
};

export const BRANDS = {
  northwind: {
    name: "Northwind Apparel", cover: "img/ridge-coffee.jpg", owner: "Mira Shah",
    css: `@import url("https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@400..800&display=swap");
body { background: #171B1A; color: #F4F1EA; font-family: "Bricolage Grotesque", sans-serif; }
h1 { font-weight: 800; letter-spacing: -0.045em; }
.btn { background: #C8704A; color: #171B1A; border-radius: 10px; }
.product-card { border-radius: 18px; border: 0; }`,
    catalogue: [["Field pack", "pack", ["Rust", "Moss", "Navy", "Plum"]], ["Trail shoe", "shoe", ["Sun", "Rust", "Sky", "Berry"]], ["Flask", "bottle", ["Rust", "Sea", "Sun", "Plum"]], ["Wool hat", "cap", ["Plum", "Navy", "Moss", "Rust"]], ["Daily tee", "tee", ["Sky", "Rust", "Moss", "Sun"]], ["Road shoe", "turntable", ["Rust", "Sea", "Sun", "Navy"]], ["Day pack", "launchpack", ["Sun", "Sea", "Rust", "Moss"]], ["Market tote", "tote", ["Sun", "Moss", "Rust", "Navy"]], ["Waxed jacket", "jacket"], ["Rain shell", "shell"], ["Knit jumpers", "wool-stack"], ["Camp mug", "sun"]],
    products: [["Rain shell", "shell"], ["Field pack", "pack"], ["Trail shoe", "shoe"], ["Flask", "bottle"], ["Wool hat", "cap"], ["Daily tee", "tee"], ["Waxed jacket", "jacket"]],
    ads: [["Muddy is fine", "ad-muddy"], ["Bring the hat", "ad-hat"], ["Carry less", "ad-carry"], ["Hang it wet", "ad-hang"], ["Keep going", "ad-going"], ["One tee, all week", "ad-tee"], ["Made for weather", "ad-weather"]],
    pictures: ["ridge-coffee", "rain", "tent-lake", "coast-walk", "packing", "kitlay", "launch"],
    ideas: [["Bad weather club", "Go out when nobody else does."], ["The long way home", "Nobody ever regretted it."], ["Leave it muddy", "Clean is for the shop."]],
    launch: ["rain", "coast-walk", "launch", "tent-lake", "launch-parcel", "shop-window"],
  },
  harbor: {
    name: "Harbor Home", cover: "img/harbor-sofa.jpg", owner: "Lena Park",
    css: `@import url("https://fonts.googleapis.com/css2?family=Newsreader:opsz,wght@6..72,400;6..72,500&family=Instrument+Sans:wght@400..700&display=swap");
html { background: #FFFFFF; color: #1D2A44; }
body { font-family: "Instrument Sans", sans-serif; }
h1 { font-family: "Newsreader", serif; font-weight: 400; letter-spacing: -0.03em; }
button { background: #1D2A44; color: #FFFFFF; border-radius: 0; }
.tile { border: 1px solid #D9DEE8; border-radius: 0; }`,
    catalogue: [["Table jug", "jug", ["Plum", "Navy", "Moss", "Rust"]], ["Quay sofa", "harbor-sofa", ["Navy", "Moss", "Rust", "Plum"]], ["Bed throw", "linen-light", ["Rust", "Moss", "Navy", "Sun"]], ["Shopping tote", "tote", ["Sun", "Moss", "Rust", "Navy"]], ["Kitchen flask", "bottle", ["Rust", "Sea", "Sun", "Plum"]], ["Pier chair", "chair"], ["Enamel mug", "sun"], ["Wool throw", "wool-stack"], ["Big blanket", "blanket"]],
    products: [["Quay sofa", "harbor-sofa"], ["Pier chair", "chair"], ["Plum jug", "jug"], ["Linen bed set", "linen-light"], ["Enamel mug", "sun"], ["Wool throw", "wool-stack"]],
    ads: [["Sunday sofa", "harbor-sofa"], ["Big blanket", "blanket"], ["Sit a while", "chair"], ["Sleep in linen", "linen-light"], ["Pour slowly", "jug"], ["One good mug", "sun"]],
    pictures: ["linen-light", "harbor-sofa", "sun", "chair", "jug", "wool-stack"],
    ideas: [["Do nothing, well", "A whole day for one chair."], ["The good plates", "Today is the occasion."], ["Sunday, any day", "Slow down on a Tuesday."]],
    launch: ["linen-light", "sun", "harbor-sofa", "wool-stack", "jug", "chair"],
  },
  juniper: {
    name: "Juniper Kids", cover: "img/juniper-boots.jpg", owner: "Omar Ali",
    css: `@import url("https://fonts.googleapis.com/css2?family=Baloo+2:wght@500..800&display=swap");
body { background: #DDF1FB; color: #14304A; font-family: "Baloo 2", cursive; }
.hero h1 { font-weight: 800; letter-spacing: -0.03em; }
.cta { background: #E0301E; color: #FFFFFF; border-radius: 26px; }
.card { background: #FFFFFF; border: 3px solid #14304A; border-radius: 28px; }`,
    catalogue: [["Little pack", "launchpack", ["Sun", "Sea", "Rust", "Moss"]], ["Everyday tee", "tee", ["Sky", "Rust", "Moss", "Sun"]], ["Runners", "turntable", ["Rust", "Sea", "Sun", "Navy"]], ["Snack tote", "tote", ["Sun", "Moss", "Rust", "Navy"]], ["School pack", "pack", ["Rust", "Moss", "Navy", "Plum"]], ["Puddle boots", "juniper-boots"], ["Sun caps", "kidcaps"], ["Four tees", "kidtees"], ["Raincoat", "kidrain"]],
    products: [["Puddle boots", "juniper-boots"], ["Sun cap", "kidcaps"], ["Little pack", "launchpack"], ["Everyday tee", "kidtees"], ["Red runners", "turntable"], ["Snack tote", "tote"]],
    ads: [["Splash day", "kidrain"], ["Boots in every colour", "juniper-boots"], ["Caps up", "kidcaps"], ["Four tees, one week", "kidtees"], ["Run at the gate", "turntable"], ["Snacks inside", "tote"]],
    pictures: ["kidrain", "juniper-boots", "kidcaps", "kidtees", "launchpack", "turntable", "tote"],
    ideas: [["Rain first", "The puddle is the plan."], ["Grown-ups may join", "If they can keep up."], ["Get it dirty", "That is what it is for."]],
    launch: ["kidrain", "juniper-boots", "launchpack", "kidcaps", "kidtees", "turntable"],
  },
};
