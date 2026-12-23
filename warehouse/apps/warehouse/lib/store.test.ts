import { afterEach, beforeEach, describe, expect, it, jest } from "bun:test";
import {
  closeMenu,
  closeModal,
  getUi,
  hideToast,
  MODAL_OUT_MS,
  openMenu,
  openModal,
  openPalette,
  markReadActive,
  readMarkOf,
  resetUi,
  runToastAction,
  setDrawer,
  setThemeChoice,
  setUi,
  showToast,
  subscribeUi,
  toggleMenu,
  TOAST_MS,
  TOAST_OUT_MS,
} from "./store";

beforeEach(() => {
  jest.useFakeTimers();
  resetUi();
});
afterEach(() => {
  resetUi();
  jest.useRealTimers();
});

describe("setUi", () => {
  it("tells subscribers only when something changed", () => {
    let calls = 0;
    const off = subscribeUi(() => {
      calls += 1;
    });
    setUi({ menu: null });
    expect(calls).toBe(0);
    setUi({ menu: "me" });
    expect(calls).toBe(1);
    setUi((s) => ({ menu: s.menu }));
    expect(calls).toBe(1);
    off();
    setUi({ menu: "sort" });
    expect(calls).toBe(1);
  });
});

describe("dialogs", () => {
  it("opens with its subject and closes any menu", () => {
    openMenu("me");
    openModal("rename", "ref_1");
    expect(getUi()).toMatchObject({
      modal: "rename",
      modalArg: "ref_1",
      closing: false,
      menu: null,
    });
    openPalette();
    expect(getUi().modal).toBe("search");
  });
  it("eases out for 150 ms, then goes", () => {
    openModal("connect");
    closeModal();
    expect(getUi()).toMatchObject({ modal: "connect", closing: true });
    closeModal();
    jest.advanceTimersByTime(MODAL_OUT_MS - 1);
    expect(getUi().modal).toBe("connect");
    jest.advanceTimersByTime(1);
    expect(getUi()).toMatchObject({
      modal: null,
      modalArg: null,
      closing: false,
    });
  });
  it("a new dialog cancels the old one's exit", () => {
    openModal("connect");
    closeModal();
    openModal("rename", "doc_1");
    jest.advanceTimersByTime(MODAL_OUT_MS * 2);
    expect(getUi()).toMatchObject({ modal: "rename", closing: false });
  });
});

describe("menus, drawer and theme", () => {
  it("toggles one menu at a time", () => {
    toggleMenu("tile:1");
    expect(getUi().menu).toBe("tile:1");
    toggleMenu("tile:2");
    expect(getUi().menu).toBe("tile:2");
    toggleMenu("tile:2");
    expect(getUi().menu).toBeNull();
    openMenu("me");
    closeMenu();
    expect(getUi().menu).toBeNull();
  });
  it("records the drawer and the theme", () => {
    setDrawer("ref_9");
    setThemeChoice("dark");
    expect(getUi()).toMatchObject({ drawer: "ref_9", theme: "dark" });
  });
});

describe("toasts", () => {
  it("shows one toast, then eases it out and removes it", () => {
    const id = showToast("Saved");
    expect(getUi().toast).toEqual({
      id,
      text: "Saved",
      tone: "ok",
      action: null,
      leaving: false,
    });
    jest.advanceTimersByTime(TOAST_MS);
    expect(getUi().toast?.leaving).toBe(true);
    jest.advanceTimersByTime(TOAST_OUT_MS);
    expect(getUi().toast).toBeNull();
  });
  it("replaces the old toast and keeps a busy one up", () => {
    const a = showToast("Uploading");
    const b = showToast({ text: "Uploading 3 files", tone: "busy" });
    expect(b).toBeGreaterThan(a);
    jest.advanceTimersByTime(TOAST_MS * 3);
    expect(getUi().toast).toMatchObject({ id: b, leaving: false });
    hideToast();
    jest.advanceTimersByTime(TOAST_OUT_MS);
    expect(getUi().toast).toBeNull();
  });
  it("a newer toast survives the old one's removal", () => {
    showToast("One");
    hideToast();
    const two = showToast("Two");
    jest.advanceTimersByTime(TOAST_OUT_MS);
    expect(getUi().toast?.id).toBe(two);
  });
  it("runs the action once, after easing out", () => {
    let ran = 0;
    showToast({
      text: "Moved to Trash",
      action: { label: "Undo", run: () => (ran += 1) },
    });
    runToastAction();
    expect(ran).toBe(1);
    expect(getUi().toast?.leaving).toBe(true);
  });
});

describe("the brand read mark", () => {
  it("keeps when this tab saw each brand's read under way, past a reload", () => {
    expect(readMarkOf("org_harbor")).toBeNull();
    markReadActive("org_harbor", 1_800_000_000_000);
    expect(readMarkOf("org_harbor")).toEqual({
      at: 1_800_000_000_000,
      webOnly: false,
    });
    expect(readMarkOf("org_juniper")).toBeNull();
    expect(sessionStorage.getItem("wh-read-active:org_harbor")).toBe(
      "1800000000000",
    );
  });

  it("reads a mark a reload left in sessionStorage", () => {
    sessionStorage.setItem("wh-read-active:org_juniper", "1800000000000");
    expect(readMarkOf("org_juniper")?.at).toBe(1_800_000_000_000);
    sessionStorage.setItem("wh-read-active:org_juniper", "soon");
    expect(readMarkOf("org_juniper")).toBeNull();
    sessionStorage.removeItem("wh-read-active:org_juniper");
  });

  it("keeps a read started without research as website-only, past later marks", () => {
    markReadActive("org_harbor", 1_800_000_000_000, true);
    expect(readMarkOf("org_harbor")?.webOnly).toBe(true);
    markReadActive("org_harbor", 1_800_000_060_000);
    expect(readMarkOf("org_harbor")).toEqual({
      at: 1_800_000_060_000,
      webOnly: true,
    });
    expect(sessionStorage.getItem("wh-read-active:org_harbor")).toBe(
      "1800000060000:web",
    );
    markReadActive("org_harbor", 1_800_000_120_000, false);
    expect(readMarkOf("org_harbor")?.webOnly).toBe(false);
    resetUi();
    sessionStorage.setItem("wh-read-active:org_juniper", "1800000000000:web");
    expect(readMarkOf("org_juniper")).toEqual({
      at: 1_800_000_000_000,
      webOnly: true,
    });
    sessionStorage.removeItem("wh-read-active:org_juniper");
  });

  it("clears with the rest of the store", () => {
    markReadActive("org_harbor", 1_800_000_000_000);
    resetUi();
    expect(readMarkOf("org_harbor")).toBeNull();
    expect(sessionStorage.getItem("wh-read-active:org_harbor")).toBeNull();
  });
});
