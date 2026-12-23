// Demo mode only: the worst data a real brand could have. Open with ?demo=worst.

import type { Doc, KitView } from "@/lib/contract";
import { doc, ref, type DemoFolder, type DemoRef } from "./data";

export const WORST_NAME =
  "Wiśniewska-Kowalczyk & Daughters Outdoor Clothing Company of Northern Europe";
export const WORST_PERSON = "Aleksandra Wiśniewska-Kowalczyk";

const LONG = "Autumn-winter lookbook, final approved version for all markets";

export function worstFolders(base: DemoFolder[]): DemoFolder[] {
  const own = (id: string, name: string, parentId: string | null = null) => ({
    id,
    name,
    parentId,
    usage: "chats" as const,
    effectiveUsage: "chats" as const,
    wallSlot: null,
  });
  return [
    ...base,
    own("w_long", LONG),
    own("w_one", "Q"),
    own("w_word", "Donaudampfschifffahrtsgesellschaftskapitän"),
    own("w_jp", "春の新作コレクション撮影"),
    own("w_ar", "مجموعة الربيع الجديدة"),
    own("w_emoji", "🧥 Coats 🧣 & scarves"),
    ...Array.from({ length: 18 }, (_, i) =>
      own(`w_n${i}`, `Campaign ${2008 + i}`),
    ),
    own("w_deep", "A moodboard with a very long name indeed", "f_mood"),
  ];
}

export function worstRefs(): DemoRef[] {
  return [
    ref("f_ads", `${LONG} 1080x1920 v12 FINAL final.png`, "/demo/none.webp"),
    ref("f_ads", "a.png", null, { size: 1 }),
    ref("f_img", "IMG_20261104_183355_HDR_edited_copy_copy_2.jpeg", null, {
      size: 19_990_000_000,
      createdBy: WORST_PERSON,
    }),
    ref("f_img", "撮影_最終_確定版.png", null),
    ref("w_one", "Only file.pdf", null, {
      mediaType: "pdf",
      mime: "application/pdf",
    }),
  ];
}

export function worstDocs(): Doc[] {
  return [
    doc(
      "f_rules",
      "How we write about sizes, fits, fabrics, returns and everything else",
      `# Sizes\n\nhttps://northwind.example/${"guide/".repeat(24)}\n\n${"Say the size once and say it plainly. ".repeat(40)}`,
    ),
    doc("f_rules", "x", "x"),
    doc("f_rules", "Empty rule", ""),
    doc(
      "f_rules",
      "Ton",
      "# Ton\n\n- Höflich, aber nie steif.\n- 常に短く書く。",
    ),
  ];
}

/** A white first colour, a dozen near-same colours, long font names, no pictures. */
export const worstKit = (base: KitView): KitView => ({
  ...base,
  name: WORST_NAME,
  tagline:
    "Clothes that have been made by the same four families since 1911 and still are",
  overview: `${base.overview ?? ""} `.repeat(8),
  palette: [
    { hex: "#FFFFFF", name: "Paper", group: "primary" },
    ...Array.from({ length: 13 }, (_, i) => ({
      hex: `#${(0x10 + i * 0x11).toString(16).repeat(3)}`,
      name: `Weathered limestone grey number ${i + 1}`,
      group: "other" as const,
    })),
  ],
  fonts: [
    {
      family: "Neue Haas Grotesk Display Pro Condensed",
      weight: "600",
      size: "48px",
      fileUrl: "x",
    },
  ],
  scenes: [],
  sitePages: [],
});
