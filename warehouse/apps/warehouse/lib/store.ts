import { useSyncExternalStore } from "react";
import type { ThemeChoice } from "./theme";

// The page's UI state (what the prototype kept in S.ui): which dialog, menu and drawer are open,
// the theme choice and the one toast. Server data lives in React Query, not here.
// A selector must return a primitive or a reference the store keeps (for example s.toast), never
// a new object or array, or React re-renders forever.

export interface ToastAction {
  label: string;
  run: () => void;
}

export interface ToastState {
  /** Changes with each new toast, so a key resets the element. */
  id: number;
  text: string;
  tone: "ok" | "error" | "busy";
  action: ToastAction | null;
  /** Easing out; removed 200 ms later. */
  leaving: boolean;
}

export interface ToastInput {
  text: string;
  tone?: "ok" | "error" | "busy";
  action?: ToastAction | null;
}

export interface UiState {
  /** The open dialog by name ("search" is the palette), or null. */
  modal: string | null;
  /** What the dialog is about: a file, folder or rule id, or null. */
  modalArg: string | null;
  /** The dialog is easing out (150 ms) before it goes. */
  closing: boolean;
  /** The open menu's key (for example "tile:<id>", "me", "sort"), or null. */
  menu: string | null;
  /** The file open in the drawer, mirrored from the route, or null. */
  drawer: string | null;
  theme: ThemeChoice;
  toast: ToastState | null;
  /**
   * A brand switch from the account menu is under way. The gate shows nothing until it ends, so
   * the page never shows the next brand before the gate checks it.
   */
  switching: boolean;
  /**
   * The account menu opened "Set up a brand" from a page of this tab, so Cancel there goes back to
   * that page. A link from elsewhere, a sign-in or a reload leaves it off, and Cancel goes home.
   */
  newBrandFromMenu: boolean;
}

export const MODAL_OUT_MS = 150;
export const TOAST_MS = 4200;
export const TOAST_OUT_MS = 200;

const INITIAL: UiState = {
  modal: null,
  modalArg: null,
  closing: false,
  menu: null,
  drawer: null,
  theme: "light",
  toast: null,
  switching: false,
  newBrandFromMenu: false,
};

let state: UiState = INITIAL;
const listeners = new Set<() => void>();

export const getUi = (): UiState => state;

export function subscribeUi(fn: () => void): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

/** Merges a patch and tells subscribers, unless nothing changed. */
export function setUi(
  patch: Partial<UiState> | ((s: UiState) => Partial<UiState>),
): void {
  const p = typeof patch === "function" ? patch(state) : patch;
  let changed = false;
  for (const k of Object.keys(p) as (keyof UiState)[]) {
    if (!Object.is(p[k], state[k])) changed = true;
  }
  if (!changed) return;
  state = { ...state, ...p };
  for (const fn of listeners) fn();
}

const getServerUi = (): UiState => INITIAL;

/** Reads a slice of the UI state; re-renders only when that slice changes. */
export function useUi<T>(select: (s: UiState) => T): T {
  return useSyncExternalStore(
    subscribeUi,
    () => select(state),
    () => select(getServerUi()),
  );
}

// ---- dialogs ----

let modalTimer: ReturnType<typeof setTimeout> | undefined;

const reducedMotion = (): boolean =>
  typeof matchMedia === "function" &&
  matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Opens a dialog; any menu closes. */
export function openModal(modal: string, arg: string | null = null): void {
  clearTimeout(modalTimer);
  setUi({ modal, modalArg: arg, closing: false, menu: null });
}

/** The search palette (Cmd-K, Ctrl-K or /). */
export const openPalette = (): void => openModal("search");

/** Eases the dialog out for 150 ms, then removes it; at once with reduced motion. */
export function closeModal(): void {
  if (!state.modal || state.closing) return;
  const done = () => setUi({ modal: null, modalArg: null, closing: false });
  if (reducedMotion()) return done();
  setUi({ closing: true });
  clearTimeout(modalTimer);
  modalTimer = setTimeout(done, MODAL_OUT_MS);
}

// ---- menus ----

export const openMenu = (menu: string): void => setUi({ menu });
export const closeMenu = (): void => setUi({ menu: null });
export const toggleMenu = (menu: string): void =>
  setUi((s) => ({ menu: s.menu === menu ? null : menu }));

// ---- drawer ----

export const setDrawer = (fileId: string | null): void =>
  setUi({ drawer: fileId });

// ---- brand switch ----

export const setSwitching = (switching: boolean): void => setUi({ switching });

// ---- new brand ----

export const setNewBrandFromMenu = (newBrandFromMenu: boolean): void =>
  setUi({ newBrandFromMenu });

// ---- theme ----

/** Records the choice; the caller applies it with theme.saveTheme or theme.applyTheme. */
export const setThemeChoice = (theme: ThemeChoice): void => setUi({ theme });

// ---- toast: one at a time (app.js:1446-1452) ----

let toastSeq = 0;
let toastTimer: ReturnType<typeof setTimeout> | undefined;
let toastOutTimer: ReturnType<typeof setTimeout> | undefined;

/** Eases the toast out, then removes it if no newer toast took its place. */
export function hideToast(): void {
  const t = state.toast;
  clearTimeout(toastTimer);
  if (!t || t.leaving) return;
  setUi({ toast: { ...t, leaving: true } });
  clearTimeout(toastOutTimer);
  toastOutTimer = setTimeout(() => {
    if (state.toast?.id === t.id) setUi({ toast: null });
  }, TOAST_OUT_MS);
}

/** Shows a toast in place of any other. A busy one stays until replaced or hidden. */
export function showToast(input: ToastInput | string): number {
  const t = typeof input === "string" ? { text: input } : input;
  clearTimeout(toastTimer);
  clearTimeout(toastOutTimer);
  toastSeq += 1;
  const tone = t.tone ?? "ok";
  setUi({
    toast: {
      id: toastSeq,
      text: t.text,
      tone,
      action: t.action ?? null,
      leaving: false,
    },
  });
  if (tone !== "busy") toastTimer = setTimeout(hideToast, TOAST_MS);
  return toastSeq;
}

/** The toast's button: it eases out, then the action runs (app.js:2047-2052). */
export function runToastAction(): void {
  const a = state.toast?.action;
  hideToast();
  if (a) a.run();
}

// ---- the brand read: when this tab last saw it under way ----

// The server calls a source that never started "queued", so a queued row alone does not mean a
// read is coming. This mark says when this tab started a read or saw a source running; it lives
// in sessionStorage so a reload mid-read keeps watching.

/** How long a queued source still counts as on its way after the mark. */
export const READ_ACTIVE_MS = 10 * 60_000;

/**
 * How long a queued source still counts after the mark when the server says no read runs. Just
 * after a start the kit row may not be visible yet, so a web-only read reads as not running.
 */
export const READ_START_GRACE_MS = 60_000;

/** When this tab last saw the brand's read under way, and how it started. */
export interface ReadMark {
  at: number;
  /** The read started with research off: the social sources stay queued and never run. */
  webOnly: boolean;
}

const readMarks = new Map<string, ReadMark>();
const readMarkKey = (ws: string): string => `wh-read-active:${ws}`;

/** This tab's mark for the brand's read, or null when it has none. */
export function readMarkOf(ws: string): ReadMark | null {
  const kept = readMarks.get(ws);
  if (kept !== undefined) return kept;
  try {
    const [at, flag] = (sessionStorage.getItem(readMarkKey(ws)) ?? "").split(
      ":",
    );
    const n = Number(at);
    return Number.isFinite(n) && n > 0
      ? { at: n, webOnly: flag === "web" }
      : null;
  } catch {
    return null;
  }
}

/**
 * Marks the brand's read as under way now. `webOnly` is set by the start of a read (true when it
 * started without research); a later mark keeps it.
 */
export function markReadActive(
  ws: string,
  at: number = Date.now(),
  webOnly?: boolean,
): void {
  const mark = { at, webOnly: webOnly ?? readMarkOf(ws)?.webOnly ?? false };
  readMarks.set(ws, mark);
  try {
    sessionStorage.setItem(
      readMarkKey(ws),
      mark.webOnly ? `${at}:web` : String(at),
    );
  } catch {
    // private mode: the mark lasts until the page reloads
  }
}

/** For tests: back to the first state, with every timer cleared. */
export function resetUi(): void {
  clearTimeout(modalTimer);
  clearTimeout(toastTimer);
  clearTimeout(toastOutTimer);
  for (const ws of readMarks.keys()) {
    try {
      sessionStorage.removeItem(readMarkKey(ws));
    } catch {
      // no storage
    }
  }
  readMarks.clear();
  state = INITIAL;
  for (const fn of listeners) fn();
}
