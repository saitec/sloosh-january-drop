// Demo mode only: a fictional brand's Warehouse.

import type { Doc, Folder, KitView, RefItem, RuleItem } from "@/lib/contract";
import { designMd } from "@/lib/design-md";
import { hex, logo, wordmark } from "./art";

const DAY = 86_400_000;
const ago = (days: number): string =>
  new Date(Date.now() - days * DAY).toISOString();

export const WALL = {
  brandKit: "f_kit",
  media: "f_media",
  mediaImages: "f_img",
  mediaVideos: "f_vid",
  ads: "f_ads",
  competitors: "f_comp",
  reviews: "f_rev",
  moodboards: "f_mood",
  rules: "f_rules",
};

export interface DemoRef extends RefItem {
  pic: string | null;
}
export interface DemoFolder extends Omit<Folder, "counts"> {
  gone?: boolean;
}

const folder = (
  id: string,
  name: string,
  parentId: string | null,
  wallSlot: Folder["wallSlot"] = null,
  usage: "chats" | "search" = "chats",
): DemoFolder => ({
  id,
  name,
  parentId,
  usage,
  effectiveUsage: usage,
  wallSlot,
});

export const wallFolders = (): DemoFolder[] => [
  folder("f_kit", "Brand kit", null, "brandKit"),
  folder("f_media", "Media", null, "media"),
  folder("f_img", "Images", "f_media", "mediaImages"),
  folder("f_vid", "Videos", "f_media", "mediaVideos"),
  folder("f_ads", "Ads", null, "ads"),
  folder("f_comp", "Competitors", null, "competitors", "search"),
  folder("f_rev", "Customer reviews", null, "reviews", "search"),
  folder("f_mood", "Moodboards", null, "moodboards"),
  folder("f_rules", "Rules", null, "rules"),
];

export const ownFolders = (): DemoFolder[] => [
  folder("f_launch", "Spring launch", null),
  folder("f_mb1", "Rain on glass", "f_mood"),
  folder("f_mb2", "Quiet mornings", "f_mood"),
  folder("f_mb3", "Trail signs", "f_mood"),
  folder("f_c1", "Harbor Home", "f_comp", null, "search"),
  folder("f_c2", "Juniper Kids", "f_comp", null, "search"),
];

let n = 0;
export function ref(
  folderId: string,
  title: string,
  pic: string | null,
  o: Partial<RefItem> = {},
): DemoRef {
  n += 1;
  return {
    id: `r_${n}`,
    folderId,
    title,
    mediaType: "image",
    mime: "image/png",
    size: 380_000 + ((n * 91_337) % 4_000_000),
    approval: "approved",
    role: "reference",
    tags: [],
    aiUse: "allowed",
    noAi: false,
    previewUrl: null,
    createdAt: ago(n * 0.7),
    createdBy: "Mira Shah",
    revision: 1,
    pic,
    ...o,
  };
}
/** Made with Nano Banana 3 for the demo brand (public/demo). */
const pic = (name: string): string => `/demo/${name}.jpg`;
const win = { role: "good", tags: ["winner"] } satisfies Partial<RefItem>;
const good = { role: "good" } satisfies Partial<RefItem>;
const bad = { role: "bad" } satisfies Partial<RefItem>;
const clip = {
  mediaType: "video",
  mime: "video/mp4",
} satisfies Partial<RefItem>;
const pdf = {
  mediaType: "pdf",
  mime: "application/pdf",
} satisfies Partial<RefItem>;

export const refs = (): DemoRef[] => [
  ref("f_img", "Coffee on the ridge", pic("ridge-coffee"), good),
  ref("f_img", "Field jacket, forest", pic("jacket"), win),
  ref("f_img", "Ridge walk", pic("ridge")),
  ref("f_img", "Day pack, clay", pic("pack"), good),
  ref("f_img", "Spring flat lay", pic("flatlay")),
  ref("f_img", "Trail shoe, gold", pic("shoe")),
  ref("f_img", "Dusk campaign", pic("dusk"), good),
  ref("f_img", "Everyday tee, sea", pic("tee")),
  ref("f_img", "Canvas tote", pic("tote")),
  ref("f_img", "Wool cap, plum", pic("cap"), bad),
  ref("f_img", "Steel bottle", pic("bottle"), {
    noAi: true,
    aiUse: "forbidden",
  }),
  ref("f_img", "Coast walk", pic("coast-walk")),
  ref("f_img", "Wool, four colours", pic("wool-stack")),
  ref("f_img", "Boots on the step", pic("boots-step")),
  ref("f_img", "Tent by the lake", pic("tent-lake")),
  ref("f_img", "Mended strap", pic("strap-mend")),
  ref("f_img", "Kit flat lay", pic("kitlay")),
  ref("f_img", "Morning ridge", pic("morning")),
  ref("f_vid", "Rain test reel", pic("rain"), { ...clip, ...win }),
  ref("f_vid", "Packing in 20 seconds", pic("packing"), clip),
  ref("f_vid", "Trail shoe turntable", pic("turntable"), clip),
  ref("f_vid", "Brand voice-over", null, {
    mediaType: "voice",
    mime: "audio/mpeg",
  }),
  ref("f_ads", "Made for weather", pic("ad-weather"), {
    ...win,
    tags: ["winner", "active"],
  }),
  ref("f_ads", "Hang it wet", pic("ad-hang"), win),
  ref("f_ads", "Keep going", pic("ad-going")),
  ref("f_ads", "Carry less", pic("ad-carry"), good),
  ref("f_ads", "Muddy is fine", pic("ad-muddy")),
  ref("f_ads", "One tee, all week", pic("ad-tee")),
  ref("f_ads", "Bring the hat", pic("ad-hat"), bad),
  ref("f_ads", "Fill it anywhere", pic("ad-fill")),
  ref("f_kit", "Logo, forest", logo("forest", "cream")),
  ref("f_kit", "Logo, cream", logo("cream", "forest")),
  ref("f_kit", "Wordmark", wordmark("ink", "sand")),
  ref("f_kit", "Brand guidelines.pdf", null, pdf),
  ref("f_mb1", "Wet slate", pic("slate")),
  ref("f_mb1", "Cold light", pic("glass")),
  ref("f_mb1", "Shell, wet", pic("shell")),
  ref("f_mb1", "Rain on cloth", pic("rain-cloth")),
  ref("f_mb2", "Linen", pic("linen-light")),
  ref("f_mb2", "First sun", pic("sun")),
  ref("f_mb2", "Tote by the door", pic("door")),
  ref("f_mb2", "Soft tee", pic("chair")),
  ref("f_mb3", "Marker", pic("marker")),
  ref("f_mb3", "Painted sign", pic("trail-mark")),
  ref("f_mb3", "Arrow", pic("arrow")),
  ref("f_mb3", "Gate", pic("gate")),
  ref("f_c1", "Harbor Home sale", pic("blanket")),
  ref("f_c1", "Harbor Home sofa", pic("harbor-sofa")),
  ref("f_c1", "Harbor Home kitchen", pic("jug")),
  ref("f_c2", "Juniper Kids boots", pic("juniper-boots")),
  ref("f_c2", "Juniper Kids rain", pic("kidrain")),
  ref("f_c2", "Juniper Kids caps", pic("kidcaps")),
  ref("f_c2", "Juniper Kids tees", pic("kidtees")),
  ref("f_launch", "Launch hero", pic("launch")),
  ref("f_launch", "Launch parcel", pic("launch-parcel")),
  ref("f_launch", "Shop window", pic("shop-window")),
  ref("f_launch", "Launch pack", pic("launchpack")),
];

let d = 0;
export function doc(
  folderId: string,
  title: string,
  body: string,
  o: Partial<Doc> = {},
): Doc {
  d += 1;
  return {
    id: `d_${d}`,
    kind: "rule",
    title,
    description: null,
    descriptionVersion: null,
    descriptionStale: false,
    body,
    version: 1 + (d % 4),
    folderId,
    tags: [],
    readFirst: false,
    noAi: false,
    protected: false,
    servedVersion: null,
    updatedAt: ago(d * 2.3),
    ...o,
  };
}

export const docs = (): Doc[] => [
  doc(
    "f_rules",
    "Voice and tone",
    "# Voice and tone\n\nPlain words. Short lines.\n\n- Talk like a friend who hikes.\n- Name the weather, not the technology.\n- Never say epic, ultimate or adventure.\n\n## Good\n\nMade for weather.\n\n## Bad\n\nUnleash your inner explorer.",
    {
      readFirst: true,
      tags: ["read-first"],
      description: "How Northwind sounds in every line.",
    },
  ),
  doc(
    "f_rules",
    "Photos",
    "# Photos\n\n- Real light. No studio flash.\n- One product in each picture.\n- Mud is good.",
    { description: "What a Northwind picture looks like." },
  ),
  doc(
    "f_rules",
    "Prices",
    "# Prices\n\n- Whole numbers.\n- Never cross out a price.",
  ),
  doc(
    "f_rules",
    "Logo space",
    "# Logo space\n\nKeep one N of space on every side.",
  ),
  doc(
    "f_rules",
    "Spring launch notes",
    "# Spring launch notes\n\nThe rain jacket leads. The pack follows two weeks later.",
    { kind: "note" },
  ),
  doc("f_kit", "DESIGN.md", designMd(kit()), {
    protected: true,
    tags: ["design-md"],
  }),
  doc(
    "f_rev",
    "reviews-november.csv",
    "stars,review\n5,Wore it through a storm and stayed dry.\n4,Runs a little large.\n5,Best pack I have owned.",
    { kind: "note" },
  ),
  doc(
    "f_rev",
    "store-reviews.json",
    '[{"stars":5,"text":"The shoes needed no breaking in."}]',
    { kind: "note" },
  ),
  doc("f_mood", "harborhome.com/journal", "https://harborhome.com/journal", {
    kind: "note",
    tags: ["link"],
  }),
  doc(
    "f_launch",
    "Launch plan",
    "# Launch plan\n\n1. Rain jacket, 4 March\n2. Day pack, 18 March\n3. Repair shop, April",
  ),
];

export const asRule = (x: Doc): RuleItem => ({
  ...x,
  folderPath: [x.folderId === "f_rules" ? "Rules" : "Brand kit"],
});

export const kit = (status: KitView["status"] = "ready"): KitView => ({
  status,
  name: "Northwind Apparel",
  overview:
    "Northwind makes outdoor clothes for ordinary days. Everything is repairable and sold in five colours.",
  tagline: "Made for weather",
  voice: [{ voice: "Plain", intensity: "high" }],
  tone: ["Warm", "Dry"],
  writingStyles: [],
  vocabulary: { preferred: ["weather", "mend"], forbidden: ["epic"] },
  palette: [
    { hex: hex.forest, name: "Forest", group: "primary" },
    { hex: hex.clay, name: "Clay", group: "primary" },
    { hex: hex.sand, name: "Sand", group: "secondary" },
    { hex: hex.sky, name: "Sky", group: "secondary" },
    { hex: hex.gold, name: "Gold", group: "other" },
    { hex: hex.ink, name: "Ink", group: "other" },
  ],
  fonts: [
    {
      family: "Bricolage Grotesque",
      weight: "800",
      size: "48px",
      fileUrl: "/demo/bricolage.woff2",
    },
    { family: "Inter", weight: "400", size: "16px", fileUrl: "x" },
  ],
  logos: [
    { url: logo("forest", "cream"), colors: ["#2F4A3A"] },
    { url: logo("cream", "forest"), colors: ["#F6F0E4"] },
    { url: wordmark("ink", "sand"), colors: ["#1E2422"] },
  ],
  characters: [],
  poses: [],
  scenes: [
    { url: pic("valley"), name: "Valley" },
    { url: pic("dusk"), name: "Dusk" },
    { url: pic("morning"), name: "Morning" },
  ],
  siteImages: [],
  sitePages: [
    ["Home", "site-home"],
    ["New arrivals", "site-new"],
    ["Repairs", "site-repairs"],
  ].map(([label = "", file = ""], i) => ({
    refId: `site_${i}`,
    page: i + 1,
    label,
    url: "https://northwind.example",
    device: "desktop",
    previewUrl: pic(file),
  })),
});
