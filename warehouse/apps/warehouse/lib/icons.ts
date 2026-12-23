import { ICON_DATA } from "./icon-data";

/**
 * One SVG element as data: tag, React-ready props, inline style and children.
 * Icon renders it with createElement, so no markup string reaches the DOM.
 */
export interface SvgNode {
  t: string;
  p: Record<string, string>;
  s?: Record<string, string>;
  c?: SvgNode[];
}

// The Claude mark: twelve strokes from the centre, of uneven length (app.js:23).
const CLAUDE_RADII = [
  10.4, 7.6, 9.4, 8, 10.8, 7.2, 9.8, 8.4, 10.2, 7.4, 9, 8.2,
];

function claudeMark(): SvgNode {
  return {
    t: "svg",
    p: { className: "mark", viewBox: "0 0 24 24", "aria-hidden": "true" },
    c: [
      {
        t: "g",
        p: { stroke: "#D97757", strokeWidth: "2.3", strokeLinecap: "round" },
        c: CLAUDE_RADII.map((r, k) => {
          const a = ((k * 30 - 90) * Math.PI) / 180;
          const x = (12 + Math.cos(a) * r).toFixed(2);
          const y = (12 + Math.sin(a) * r).toFixed(2);
          return { t: "path", p: { d: `M12 12L${x} ${y}` } };
        }),
      },
    ],
  };
}

/** One Lucide icon the generated set lacks, from its path data. */
const drawn = (name: string, ...paths: string[]): SvgNode => ({
  t: "svg",
  p: {
    className: "ds-icon",
    "data-icon": name,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": "true",
  },
  c: paths.map((d) => ({ t: "path", p: { d } })),
});

const SPEAKER =
  "M11 4.7a.7.7 0 0 0-1.2-.5L6.4 7.6A1.4 1.4 0 0 1 5.4 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.4a1.4 1.4 0 0 1 1 .4l3.4 3.4a.7.7 0 0 0 1.2-.5Z";

const COMPUTED: Record<string, SvgNode> = {
  "m-claude": claudeMark(),
  loader: drawn("loader", "M21 12a9 9 0 1 1-6.2-8.6"),
  sound: drawn("volume", SPEAKER, "M16 9a5 5 0 0 1 0 6", "M19.4 18.4a9 9 0 0 0 0-12.8"),
  mute: drawn("volume-x", SPEAKER, "m22 9-6 6", "m16 9 6 6"),
  "folder-plus": drawn(
    "folder-plus",
    "M12 10v6",
    "M9 13h6",
    "M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.7-.9L9.6 3.9A2 2 0 0 0 7.9 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z",
  ),
};

/** Every icon key: the icons.js set, the extra MORE icons and the `m-` brand marks. */
export const ICON_KEYS: readonly string[] = [
  ...Object.keys(ICON_DATA),
  ...Object.keys(COMPUTED),
];

/** The tree for an icon key, or null for an unknown key (the prototype rendered nothing). */
export function iconNode(key: string): SvgNode | null {
  return COMPUTED[key] ?? ICON_DATA[key] ?? null;
}

/** The ids an icon defines (only the Instagram gradient today), so each instance can rename them. */
export function iconIds(node: SvgNode): string[] {
  const own = node.p["id"];
  const kids = (node.c ?? []).flatMap(iconIds);
  return own ? [own, ...kids] : kids;
}

/** A useId value made safe for an SVG id and a url(#...) reference. */
export const safeId = (raw: string): string =>
  raw.replace(/[^A-Za-z0-9_-]/g, "");

/** A copy of the tree with each id in `ids` renamed and every url(#id) reference updated. */
export function renameIds(
  node: SvgNode,
  rename: (id: string) => string,
  ids: ReadonlySet<string>,
): SvgNode {
  const p: Record<string, string> = {};
  for (const [k, v] of Object.entries(node.p)) {
    if (k === "id" && ids.has(v)) p[k] = rename(v);
    else
      p[k] = v.replace(/url\(#([^)]+)\)/g, (m, id: string) =>
        ids.has(id) ? `url(#${rename(id)})` : m,
      );
  }
  const out: SvgNode = { t: node.t, p };
  if (node.s) out.s = node.s;
  if (node.c) out.c = node.c.map((c) => renameIds(c, rename, ids));
  return out;
}
