import { describe, expect, it } from "bun:test";
import {
  ICON_KEYS,
  iconIds,
  iconNode,
  renameIds,
  safeId,
  type SvgNode,
} from "./icons";

describe("icons", () => {
  it("knows the prototype's keys and the Claude mark", () => {
    for (const k of [
      "upload",
      "m-claude",
      "m-chatgpt",
      "brandkit",
      "ok",
      "warn",
    ]) {
      expect(ICON_KEYS).toContain(k);
      expect(iconNode(k)?.t).toBe("svg");
    }
    expect(iconNode("nope")).toBeNull();
  });
  it("renames ids and their url() references", () => {
    const node: SvgNode = {
      t: "svg",
      p: {},
      c: [
        { t: "linearGradient", p: { id: "g" } },
        { t: "path", p: { fill: "url(#g)" } },
      ],
    };
    const ids = new Set(iconIds(node));
    expect([...ids]).toEqual(["g"]);
    const out = renameIds(node, (id) => `${id}-x1`, ids);
    expect(out.c?.[0]?.p["id"]).toBe("g-x1");
    expect(out.c?.[1]?.p["fill"]).toBe("url(#g-x1)");
    expect(node.c?.[0]?.p["id"]).toBe("g");
    expect(safeId(":r1:")).toBe("r1");
  });
});
