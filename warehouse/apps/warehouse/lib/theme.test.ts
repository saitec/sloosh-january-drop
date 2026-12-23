import { afterEach, describe, expect, it } from "bun:test";
import {
  isThemeChoice,
  readThemeChoice,
  resolveTheme,
  saveTheme,
  THEME_KEY,
  THEME_SCRIPT,
} from "./theme";

afterEach(() => {
  localStorage.removeItem(THEME_KEY);
  delete document.documentElement.dataset["theme"];
});

describe("theme", () => {
  it("takes ?theme= first, then the stored choice, then dark", () => {
    expect(readThemeChoice("?theme=dark", "light")).toBe("dark");
    expect(readThemeChoice("?theme=blue", "system")).toBe("system");
    expect(readThemeChoice("", "nonsense")).toBe("dark");
    expect(readThemeChoice("", null)).toBe("dark");
  });
  it("resolves system by the media query", () => {
    expect(resolveTheme("system", true)).toBe("dark");
    expect(resolveTheme("system", false)).toBe("light");
    expect(resolveTheme("dark", false)).toBe("dark");
  });
  it("knows its choices", () => {
    expect(isThemeChoice("light")).toBe(true);
    expect(isThemeChoice("auto")).toBe(false);
    expect(isThemeChoice(undefined)).toBe(false);
  });
  it("saves and applies a choice", () => {
    saveTheme("dark");
    expect(localStorage.getItem(THEME_KEY)).toBe("dark");
    expect(document.documentElement.dataset["theme"]).toBe("dark");
  });
  it("the inline script sets the stored theme before paint", () => {
    localStorage.setItem(THEME_KEY, "dark");
    new Function(THEME_SCRIPT)();
    expect(document.documentElement.dataset["theme"]).toBe("dark");
  });
});
