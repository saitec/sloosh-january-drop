import { describe, expect, it } from "bun:test";
import { cx, focusLost } from "./dom";

describe("dom", () => {
  it("joins class names", () => {
    expect(cx("a", false, null, undefined, "", "b")).toBe("a b");
  });
  it("knows when focus fell to the page", () => {
    const b = document.createElement("button");
    document.body.append(b);
    b.focus();
    expect(focusLost()).toBe(false);
    b.remove();
    (document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null
    )?.blur();
    expect(focusLost()).toBe(true);
  });
});
