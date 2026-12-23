import { describe, expect, it } from "bun:test";
import {
  canRetry,
  type KeyContext,
  keyIntent,
  type KeyLike,
  menuIndex,
  retrySrc,
  tabIndex,
  trapTab,
} from "./keyboard";

const key = (k: string, mods: Partial<KeyLike> = {}): KeyLike => ({
  key: k,
  metaKey: false,
  ctrlKey: false,
  altKey: false,
  shiftKey: false,
  ...mods,
});
const ctx = (c: Partial<KeyContext> = {}): KeyContext => ({
  typing: false,
  modal: null,
  menu: null,
  drawer: false,
  ready: true,
  ...c,
});

describe("keyIntent", () => {
  it("opens search with Cmd+K or Ctrl+K, even while typing", () => {
    expect(
      keyIntent(key("k", { metaKey: true }), ctx({ typing: true })),
    ).toEqual({ kind: "palette" });
    expect(keyIntent(key("K", { ctrlKey: true }), ctx())).toEqual({
      kind: "palette",
    });
    expect(
      keyIntent(key("k", { metaKey: true }), ctx({ modal: "rename" })),
    ).toEqual({ kind: "none" });
    expect(
      keyIntent(key("k", { metaKey: true }), ctx({ ready: false })),
    ).toEqual({ kind: "none" });
  });
  it("Escape closes the dialog, else the menu, else the drawer", () => {
    expect(
      keyIntent(
        key("Escape"),
        ctx({ modal: "rename", menu: "sort", drawer: true }),
      ),
    ).toEqual({ kind: "closeModal" });
    expect(
      keyIntent(key("Escape"), ctx({ menu: "sort", drawer: true })),
    ).toEqual({ kind: "closeMenu" });
    expect(keyIntent(key("Escape"), ctx({ drawer: true }))).toEqual({
      kind: "closeDrawer",
    });
    expect(keyIntent(key("Escape"), ctx())).toEqual({ kind: "none" });
  });
  it("/ opens search only outside fields and dialogs", () => {
    expect(keyIntent(key("/"), ctx())).toEqual({ kind: "palette" });
    expect(keyIntent(key("/"), ctx({ typing: true }))).toEqual({
      kind: "none",
    });
    expect(keyIntent(key("/"), ctx({ modal: "rename" }))).toEqual({
      kind: "none",
    });
    expect(keyIntent(key("/", { metaKey: true }), ctx())).toEqual({
      kind: "none",
    });
  });
  it("arrows step through the drawer", () => {
    expect(keyIntent(key("ArrowRight"), ctx({ drawer: true }))).toEqual({
      kind: "step",
      dir: 1,
    });
    expect(keyIntent(key("ArrowLeft"), ctx({ drawer: true }))).toEqual({
      kind: "step",
      dir: -1,
    });
    expect(keyIntent(key("ArrowLeft"), ctx())).toEqual({ kind: "none" });
    expect(
      keyIntent(key("ArrowLeft", { altKey: true }), ctx({ drawer: true })),
    ).toEqual({ kind: "none" });
  });
});

describe("roving focus", () => {
  it("menus wrap", () => {
    expect(menuIndex("ArrowDown", 2, 3)).toBe(0);
    expect(menuIndex("ArrowUp", 0, 3)).toBe(2);
    expect(menuIndex("ArrowUp", -1, 3)).toBe(2);
    expect(menuIndex("Home", 2, 3)).toBe(0);
    expect(menuIndex("End", 0, 3)).toBe(2);
    expect(menuIndex("a", 0, 3)).toBe(-1);
    expect(menuIndex("ArrowDown", 0, 0)).toBe(-1);
  });
  it("tabs wrap", () => {
    expect(tabIndex("ArrowRight", 2, 3)).toBe(0);
    expect(tabIndex("ArrowLeft", 0, 3)).toBe(2);
    expect(tabIndex("End", 0, 4)).toBe(3);
    expect(tabIndex("Enter", 0, 4)).toBe(-1);
  });
});

describe("trapTab", () => {
  it("wraps Tab inside the box", () => {
    const box = document.createElement("div");
    box.innerHTML =
      '<button id="a">A</button><input id="b"><button id="c" disabled>C</button><a id="d" href="#x">D</a>';
    document.body.append(box);
    const first = box.querySelector("#a");
    const last = box.querySelector("#d");
    expect(trapTab(box, false, last)).toBe(
      first instanceof HTMLElement ? first : null,
    );
    expect(trapTab(box, true, first)).toBe(
      last instanceof HTMLElement ? last : null,
    );
    expect(trapTab(box, false, first)).toBeNull();
    box.remove();
  });
});

describe("image retry", () => {
  it("adds a retry count, three times at most", () => {
    expect(retrySrc("/api/wh/refs/r1/thumb", 0)).toBe(
      "/api/wh/refs/r1/thumb?retry=1",
    );
    expect(retrySrc("/api/wh/refs/r1/thumb?retry=1", 1)).toBe(
      "/api/wh/refs/r1/thumb?retry=2",
    );
    expect(retrySrc("/x", 3)).toBeNull();
  });
  it("retries only this site's plain paths", () => {
    const origin = "https://memory.local.app.dev.sloosh.ai";
    expect(canRetry("/api/wh/refs/r1/thumb", origin)).toBe(true);
    expect(canRetry("/api/wh/refs/r1/thumb?retry=2", origin)).toBe(true);
    expect(canRetry("https://cdn.example.com/a.png", origin)).toBe(false);
    expect(canRetry("/x?sig=abc", origin)).toBe(false);
  });
});
