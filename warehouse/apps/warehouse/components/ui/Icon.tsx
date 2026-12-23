import { createElement, useId, type ReactElement } from "react";
import {
  iconIds,
  iconNode,
  renameIds,
  safeId,
  type SvgNode,
} from "@/lib/icons";

export interface IconProps {
  /** An icon key (lib/icons.ts ICON_KEYS), for example "tick", "folder" or "m-claude". */
  name: string;
  /** Added to the root svg's own class (for example "ds-select__chevron"). */
  className?: string;
}

function draw(node: SvgNode, extraClass?: string): ReactElement {
  const props: Record<string, unknown> = { ...node.p };
  if (extraClass)
    props["className"] = node.p["className"]
      ? `${node.p["className"]} ${extraClass}`
      : extraClass;
  if (node.s) props["style"] = node.s;
  return createElement(node.t, props, ...(node.c ?? []).map((c) => draw(c)));
}

/**
 * The prototype's ic(key): an inline SVG built from data, so no markup string reaches the DOM.
 * An unknown key renders nothing, as ic() did. Ids inside an icon (the Instagram gradient) get a
 * per-instance suffix, so two copies on one page do not share a gradient.
 */
export function Icon({ name, className }: IconProps): ReactElement | null {
  const uid = safeId(useId());
  const node = iconNode(name);
  if (!node) return null;
  const ids = new Set(iconIds(node));
  const tree =
    ids.size > 0 ? renameIds(node, (id) => `${id}-${uid}`, ids) : node;
  return draw(tree, className);
}
