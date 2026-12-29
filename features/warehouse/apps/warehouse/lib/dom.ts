import { useSyncExternalStore } from "react";

/** Joins class names, skipping empty ones. */
export const cx = (...parts: (string | false | null | undefined)[]): string =>
  parts.filter(Boolean).join(" ");

const noSubscribe = (): (() => void) => () => {};

/**
 * One of the page's fixed roots (#modal, #panel) for a portal. Null on the server and while
 * hydrating, so the first client render matches the server's.
 */
export function usePortalHost(id: string): HTMLElement | null {
  return useSyncExternalStore(
    noSubscribe,
    () => document.getElementById(id),
    () => null,
  );
}

/** Focus fell to the page: nothing, or the body, has it (app.js:218). */
export const focusLost = (): boolean =>
  !document.activeElement || document.activeElement === document.body;

/** A phone or tablet: dialogs do not raise the keyboard by focusing a field (app.js:283). */
export const isTouch = (): boolean =>
  typeof matchMedia === "function" && matchMedia("(pointer: coarse)").matches;

/** Saves text as a download named `fileName` (a doc's "Download" in the menu and the drawer). */
export function saveText(fileName: string, text: string): void {
  const url = URL.createObjectURL(
    new Blob([text], { type: "text/markdown;charset=utf-8" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Runs `fn` a moment after the page has loaded, so it never takes the network from what the
 * person is waiting for. Returns a way to call it off.
 */
export function afterLoad(fn: () => void, ms = 1200): () => void {
  let t: ReturnType<typeof setTimeout> | undefined;
  const start = (): void => {
    t = setTimeout(fn, ms);
  };
  if (document.readyState === "complete") start();
  else window.addEventListener("load", start, { once: true });
  return () => {
    clearTimeout(t);
    window.removeEventListener("load", start);
  };
}
