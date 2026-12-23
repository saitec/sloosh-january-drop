import type { KitView } from "@/lib/contract";

// The brand as files to build with: DESIGN.md, CSS variables, a Tailwind v4 theme and design
// tokens. All four are made here from GET /kit, each time the page opens, so they always match
// what the page shows. A part the kit does not have is left out; nothing is made up.

export type CodeKind = "md" | "css" | "tailwind" | "tokens";

export const CODE_KINDS: readonly {
  id: CodeKind;
  name: string;
  file: string;
}[] = [
  { id: "md", name: "DESIGN.md", file: "DESIGN.md" },
  { id: "css", name: "CSS", file: "tokens.css" },
  { id: "tailwind", name: "Tailwind", file: "theme.css" },
  { id: "tokens", name: "Tokens", file: "tokens.json" },
];

const HEX = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;

/** One line of plain text: safe in a table cell, a CSS comment and a quoted string. */
const plain = (s: string | null | undefined): string =>
  (s ?? "")
    .replace(/\*\/|[\r\n|"\\<>;{}]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

export const slug = (s: string): string =>
  plain(s)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/** Names each thing once: a second "sand" becomes "sand-2". */
function namer(): (name: string, other: string) => string {
  const used = new Set<string>();
  return (name, other) => {
    const base = slug(name) || other;
    let out = base;
    for (let i = 2; used.has(out); i += 1) out = `${base}-${i}`;
    used.add(out);
    return out;
  };
}

interface Colour {
  key: string;
  name: string;
  hex: string;
  use: string;
}
interface Face {
  key: string;
  family: string;
  weight: string;
  size: string;
}

/** The kit's colours, full six-digit hex, skipping anything that is not a colour. */
export function coloursOf(kit: Pick<KitView, "palette">): Colour[] {
  const name = namer();
  return kit.palette
    .filter((c) => HEX.test(c.hex))
    .map((c, i) => {
      const h = c.hex.slice(1).toUpperCase();
      return {
        key: name(c.name ?? "", `colour-${i + 1}`),
        name: plain(c.name) || `Colour ${i + 1}`,
        hex: `#${h.length === 3 ? [...h].map((x) => x + x).join("") : h}`,
        use: plain(c.group),
      };
    });
}

export function facesOf(kit: Pick<KitView, "fonts">): Face[] {
  const name = namer();
  return kit.fonts
    .filter((f) => plain(f.family))
    .map((f, i) => ({
      key: name(f.family ?? "", `font-${i + 1}`),
      family: plain(f.family),
      weight: /^\d{3}$/.test(plain(f.weight)) ? plain(f.weight) : "",
      size: /^\d+(?:\.\d+)?(?:px|rem|em)$/.test(plain(f.size))
        ? plain(f.size)
        : "",
    }));
}

/** Whether there is anything to build with. */
export const hasCode = (kit: KitView): boolean =>
  coloursOf(kit).length > 0 || facesOf(kit).length > 0;

const table = (
  head: readonly string[],
  rows: readonly (readonly string[])[],
): string =>
  [head, head.map(() => "---"), ...rows]
    .map((r) => `| ${r.map((c) => c || "–").join(" | ")} |`)
    .join("\n");

const bullets = (items: readonly string[]): string =>
  items
    .map(plain)
    .filter(Boolean)
    .map((x) => `- ${x}`)
    .join("\n");

const capital = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);

/** DESIGN.md. */
export function designMd(kit: KitView): string {
  const colours = coloursOf(kit);
  const faces = facesOf(kit);
  const out: string[] = [`# ${plain(kit.name) || "Brand"}`];
  const line = plain(kit.tagline);
  if (line) out.push(`> ${line}`);
  const about = plain(kit.overview);
  if (about) out.push(about);
  if (colours.length)
    out.push(
      "## Colours",
      table(
        ["Name", "Value", "Token", "Use"],
        colours.map((c) => [c.name, c.hex, `--color-${c.key}`, capital(c.use)]),
      ),
    );
  if (faces.length)
    out.push(
      "## Type",
      table(
        ["Typeface", "Weight", "Size", "Token"],
        faces.map((f) => [f.family, f.weight, f.size, `--font-${f.key}`]),
      ),
    );
  const voice = bullets([...kit.voice.map((v) => v.voice), ...kit.tone]);
  if (voice) out.push("## Voice", voice);
  const say = bullets(kit.vocabulary?.preferred ?? []);
  if (say) out.push("## Say", say);
  const never = bullets(kit.vocabulary?.forbidden ?? []);
  if (never) out.push("## Never say", never);
  return `${out.join("\n\n")}\n`;
}

function vars(kit: KitView): string[] {
  const faces = facesOf(kit);
  return [
    ...coloursOf(kit).map((c) => `--color-${c.key}: ${c.hex};`),
    ...faces.map((f) => `--font-${f.key}: "${f.family}", sans-serif;`),
    ...faces.flatMap((f) => (f.size ? [`--text-${f.key}: ${f.size};`] : [])),
    ...faces.flatMap((f) =>
      f.weight ? [`--font-weight-${f.key}: ${f.weight};`] : [],
    ),
  ];
}

const block = (open: string, lines: readonly string[]): string =>
  `${open} {\n${lines.map((l) => `  ${l}`).join("\n")}\n}\n`;

export const cssOf = (kit: KitView): string => block(":root", vars(kit));

export const tailwindOf = (kit: KitView): string =>
  `@import "tailwindcss";\n\n${block("@theme", vars(kit))}`;

/** Design tokens in the W3C community group's format (2025.10). */
export function tokensOf(kit: KitView): string {
  const colours = coloursOf(kit);
  const faces = facesOf(kit);
  const part = (h: string, i: number): number =>
    Number((parseInt(h.slice(1 + i * 2, 3 + i * 2), 16) / 255).toFixed(4));
  const tree: Record<string, unknown> = {};
  if (colours.length)
    tree.color = {
      $type: "color",
      ...Object.fromEntries(
        colours.map((c) => [
          c.key,
          {
            $value: {
              colorSpace: "srgb",
              components: [0, 1, 2].map((i) => part(c.hex, i)),
              hex: c.hex.toLowerCase(),
            },
          },
        ]),
      ),
    };
  if (faces.length)
    tree.font = {
      $type: "fontFamily",
      ...Object.fromEntries(faces.map((f) => [f.key, { $value: f.family }])),
    };
  return `${JSON.stringify(tree, null, 2)}\n`;
}

/** One file's text. `saved` is the brand's own DESIGN.md, which is what the AI reads. */
export function codeOf(
  kit: KitView,
  kind: CodeKind,
  saved: string | null = null,
): string {
  switch (kind) {
    case "md":
      return saved?.trim() ? saved : designMd(kit);
    case "css":
      return cssOf(kit);
    case "tailwind":
      return tailwindOf(kit);
    case "tokens":
      return tokensOf(kit);
  }
}
