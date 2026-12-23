// Light, dark or system. Dark (Sloosh ink) unless the person chose otherwise;
// the choice is remembered in localStorage.

export type ThemeChoice = "light" | "dark" | "system";
export type Theme = "light" | "dark";

export const THEME_KEY = "wh-theme";
export const DARK_QUERY = "(prefers-color-scheme: dark)";

export const isThemeChoice = (v: unknown): v is ThemeChoice =>
  v === "light" || v === "dark" || v === "system";

/** `?theme=` first, then the stored choice, then dark: Sloosh’s product ground is ink. */
export function readThemeChoice(
  search: string,
  stored: string | null,
): ThemeChoice {
  const q = new URLSearchParams(search).get("theme");
  if (isThemeChoice(q)) return q;
  if (isThemeChoice(stored)) return stored;
  return "dark";
}

export const resolveTheme = (
  choice: ThemeChoice,
  prefersDark: boolean,
): Theme => (choice === "system" ? (prefersDark ? "dark" : "light") : choice);

function storedChoice(): string | null {
  try {
    return localStorage.getItem(THEME_KEY);
  } catch {
    return null;
  }
}

/** The choice for this page load. Browser only. */
export const currentThemeChoice = (): ThemeChoice =>
  readThemeChoice(location.search, storedChoice());

/** Sets data-theme with every colour transition held for two frames, so a switch does not animate. */
export function applyTheme(choice: ThemeChoice): void {
  const root = document.documentElement;
  root.classList.add("no-anim");
  root.dataset["theme"] = resolveTheme(choice, matchMedia(DARK_QUERY).matches);
  requestAnimationFrame(() =>
    requestAnimationFrame(() => root.classList.remove("no-anim")),
  );
}

/** Remembers the user's own choice and applies it. */
export function saveTheme(choice: ThemeChoice): void {
  try {
    localStorage.setItem(THEME_KEY, choice);
  } catch {
    // private mode: the choice lasts for this page only
  }
  applyTheme(choice);
}

/** Follows the system setting while the choice is "system". Returns the unsubscribe. */
export function followSystemTheme(getChoice: () => ThemeChoice): () => void {
  const mq = matchMedia(DARK_QUERY);
  const on = () => {
    if (getChoice() === "system") applyTheme("system");
  };
  mq.addEventListener("change", on);
  return () => mq.removeEventListener("change", on);
}

/**
 * The inline script in <head> that sets data-theme before the first paint. It is a constant
 * (no user data), so the CSP's 'unsafe-inline' for scripts covers it.
 */
export const THEME_SCRIPT = `(function(){try{var q=new URLSearchParams(location.search).get("theme"),s=null;try{s=localStorage.getItem("${THEME_KEY}")}catch(e){}var ok=function(v){return v==="light"||v==="dark"||v==="system"};var c=ok(q)?q:ok(s)?s:"dark";var d=document.documentElement;d.classList.add("no-anim");d.dataset.theme=c==="system"?(matchMedia("${DARK_QUERY}").matches?"dark":"light"):c;requestAnimationFrame(function(){requestAnimationFrame(function(){d.classList.remove("no-anim")})})}catch(e){}})();`;
