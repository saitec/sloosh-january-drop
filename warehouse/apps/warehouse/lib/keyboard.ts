import { useEffect } from "react";
import { closeMenu, closeModal, getUi, openPalette } from "./store";

// The prototype's keyboard map (u5 §7, app.js:2101-2152) as data plus one document listener.
// The palette's own arrows and Enter live in the palette, on its input.

export interface KeyBinding {
  keys: string;
  where: string;
  does: string;
}

export const KEY_MAP: readonly KeyBinding[] = [
  { keys: "⌘K, Ctrl+K", where: "Anywhere, signed in", does: "Open search" },
  { keys: "/", where: "Not in a field, no dialog open", does: "Open search" },
  { keys: "↑ ↓", where: "Search", does: "Move the selection" },
  { keys: "Enter", where: "Search", does: "Open the selection" },
  {
    keys: "Escape",
    where: "Anywhere",
    does: "Close the dialog, else the menu, else the file drawer",
  },
  {
    keys: "← →",
    where: "File drawer, not in a field, no dialog open",
    does: "Step to the previous or next file",
  },
  {
    keys: "↑ ↓ Home End",
    where: "A menu",
    does: "Move between items, wrapping",
  },
  { keys: "Tab", where: "A menu", does: "Close the menu" },
  { keys: "← → Home End", where: "Tabs", does: "Move to a tab and open it" },
  { keys: "Tab, Shift+Tab", where: "A dialog", does: "Stay inside the dialog" },
  { keys: "Enter", where: "A field with an action", does: "Submit" },
  { keys: "6 digits", where: "The sign-in code", does: "Sign in" },
];

export interface KeyLike {
  key: string;
  metaKey: boolean;
  ctrlKey: boolean;
  altKey: boolean;
  shiftKey: boolean;
}

export interface KeyContext {
  /** Focus is in an input, textarea or select. */
  typing: boolean;
  modal: string | null;
  menu: string | null;
  /** A file is open in the drawer. */
  drawer: boolean;
  /** Signed in, with the brand loaded: search can open. */
  ready: boolean;
}

export type KeyIntent =
  | { kind: "palette" }
  | { kind: "closeModal" }
  | { kind: "closeMenu" }
  | { kind: "closeDrawer" }
  | { kind: "step"; dir: 1 | -1 }
  | { kind: "none" };

/** What a key press means at the page level (menus, tabs and the dialog trap are separate). */
export function keyIntent(e: KeyLike, ctx: KeyContext): KeyIntent {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
    return ctx.ready && !ctx.modal ? { kind: "palette" } : { kind: "none" };
  }
  if (e.key === "Escape") {
    if (ctx.modal) return { kind: "closeModal" };
    if (ctx.menu) return { kind: "closeMenu" };
    if (ctx.drawer) return { kind: "closeDrawer" };
    return { kind: "none" };
  }
  if (ctx.typing || ctx.modal) return { kind: "none" };
  if (e.key === "/" && ctx.ready && !e.metaKey && !e.ctrlKey && !e.altKey)
    return { kind: "palette" };
  if (
    ctx.drawer &&
    !e.altKey &&
    !e.metaKey &&
    !e.ctrlKey &&
    (e.key === "ArrowRight" || e.key === "ArrowLeft")
  ) {
    return { kind: "step", dir: e.key === "ArrowRight" ? 1 : -1 };
  }
  return { kind: "none" };
}

/** The index a menu key moves to, wrapping (app.js:2111-2116). -1 when the key is not a menu key. */
export function menuIndex(key: string, i: number, n: number): number {
  if (n === 0) return -1;
  if (key === "Home") return 0;
  if (key === "End") return n - 1;
  if (key === "ArrowDown") return (i + 1 + n) % n;
  if (key === "ArrowUp") return (Math.max(i, 0) - 1 + n) % n;
  return -1;
}

/** The index a tab key moves to, wrapping (app.js:2131-2135). -1 when the key is not a tab key. */
export function tabIndex(key: string, i: number, n: number): number {
  if (n === 0) return -1;
  if (key === "Home") return 0;
  if (key === "End") return n - 1;
  if (key === "ArrowRight") return (i + 1 + n) % n;
  if (key === "ArrowLeft") return (i - 1 + n) % n;
  return -1;
}

const FOCUSABLE =
  'button:not([disabled]), [href], input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** Keeps Tab inside `box` (app.js:2118-2125): the element to focus, or null to let Tab move. */
export function trapTab(
  box: Element,
  shift: boolean,
  active: Element | null,
): HTMLElement | null {
  const fs = [...box.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
    (n) => n.getClientRects().length > 0,
  );
  if (fs.length === 0) return null;
  const i = fs.findIndex((n) => n === active);
  const first = fs[0] ?? null;
  const last = fs[fs.length - 1] ?? null;
  if (shift && i <= 0) return last;
  if (!shift && (i === -1 || i === fs.length - 1)) return first;
  return null;
}

/** The next src for a broken picture: up to 3 tries, `?retry=n` (app.js:2077-2083). */
export function retrySrc(src: string, tries: number): string | null {
  if (tries >= 3) return null;
  return `${src.split("?")[0] ?? src}?retry=${tries + 1}`;
}

/** Only our own static pictures retry; a signed URL would break with an added query. */
export function canRetry(src: string, origin: string): boolean {
  try {
    const u = new URL(src, origin);
    return (
      u.origin === origin &&
      !u.search.replace(/^\?retry=\d+$/, "") &&
      u.pathname.startsWith("/")
    );
  } catch {
    return false;
  }
}

// ---- the drawer registers how to close and step ----

export interface DrawerKeys {
  close: () => void;
  step: (dir: 1 | -1) => void;
}

let drawerKeys: DrawerKeys | null = null;

/** The file drawer calls this while it is open, so Escape and ←/→ reach it. */
export function useDrawerKeys(keys: DrawerKeys | null): void {
  useEffect(() => {
    if (!keys) return;
    drawerKeys = keys;
    return () => {
      if (drawerKeys === keys) drawerKeys = null;
    };
  }, [keys]);
}

const isTyping = (t: EventTarget | null): boolean =>
  t instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName);

function onMenuKey(e: KeyboardEvent, target: HTMLElement): boolean {
  const menu = target.closest('[role="menu"]');
  if (!menu) return false;
  if (e.key === "Tab") {
    e.preventDefault();
    closeMenu();
    return true;
  }
  const items = [
    ...menu.querySelectorAll<HTMLElement>('[role^="menuitem"]:not([disabled])'),
  ];
  const to = menuIndex(e.key, items.indexOf(target), items.length);
  if (to < 0) return false;
  e.preventDefault();
  items[to]?.focus();
  return true;
}

function onTabKey(e: KeyboardEvent, target: HTMLElement): boolean {
  const tab = target.closest<HTMLElement>('[role="tab"]');
  const list = tab?.closest('[role="tablist"]');
  if (!tab || !list) return false;
  const ts = [...list.querySelectorAll<HTMLElement>('[role="tab"]')];
  const to = tabIndex(e.key, ts.indexOf(tab), ts.length);
  if (to < 0) return false;
  const next = ts[to];
  if (!next) return false;
  e.preventDefault();
  next.focus();
  next.click();
  return true;
}

function onKeyDown(e: KeyboardEvent, ready: boolean): void {
  const target = e.target instanceof HTMLElement ? e.target : null;
  const ui = getUi();
  if (target && onMenuKey(e, target)) return;
  if (e.key === "Tab" && ui.modal) {
    const box = document.getElementById("modal");
    const to = box ? trapTab(box, e.shiftKey, document.activeElement) : null;
    if (to) {
      e.preventDefault();
      to.focus();
    }
    return;
  }
  if (target && !e.metaKey && !e.ctrlKey && onTabKey(e, target)) return;
  const intent = keyIntent(e, {
    typing: isTyping(e.target),
    modal: ui.modal,
    menu: ui.menu,
    drawer: drawerKeys !== null,
    ready,
  });
  switch (intent.kind) {
    case "palette":
      e.preventDefault();
      openPalette();
      return;
    case "closeModal":
      closeModal();
      return;
    case "closeMenu":
      closeMenu();
      return;
    case "closeDrawer":
      drawerKeys?.close();
      return;
    case "step":
      e.preventDefault();
      drawerKeys?.step(intent.dir);
      return;
    case "none":
      return;
  }
}

/** A click outside any menu (or on a phone's dimmed area around a sheet) closes it (app.js:2061-2065). */
function onClick(e: MouseEvent): void {
  if (!getUi().menu) return;
  const t = e.target instanceof Element ? e.target : null;
  if (!t || t.matches(".has-pop") || !t.closest(".has-pop")) closeMenu();
}

function onImageLoad(e: Event): void {
  if (e.target instanceof HTMLImageElement) delete e.target.dataset["broken"];
}

function onImageError(e: Event): void {
  const el = e.target;
  if (!(el instanceof HTMLImageElement)) return;
  // Its alt says nothing, so show the ground behind it, not the browser's torn picture.
  if (el.alt === "") el.dataset["broken"] = "";
  const src = el.getAttribute("src") ?? "";
  if (!canRetry(src, location.origin)) return;
  const n = Number(el.dataset["retry"] ?? 0);
  const next = retrySrc(src, n);
  if (!next) return;
  el.dataset["retry"] = String(n + 1);
  setTimeout(
    () => {
      el.src = next;
    },
    400 * (n + 1),
  );
}

/** Installs the page's keys, menu dismissal and picture retry. Mount once, in the app layout. */
export function useGlobalKeys(ready: boolean): void {
  useEffect(() => {
    const key = (e: KeyboardEvent) => onKeyDown(e, ready);
    document.addEventListener("keydown", key);
    document.addEventListener("click", onClick);
    document.addEventListener("error", onImageError, true);
    document.addEventListener("load", onImageLoad, true);
    return () => {
      document.removeEventListener("keydown", key);
      document.removeEventListener("click", onClick);
      document.removeEventListener("error", onImageError, true);
      document.removeEventListener("load", onImageLoad, true);
    };
  }, [ready]);
}
