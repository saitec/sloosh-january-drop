import { useSyncExternalStore } from "react";

// The page's one polite live region (app.js:224-228): counts that change as you type or tick.
// `say` waits 450 ms, so only the last of a burst is read out.

export const LIVE_MS = 450;

let text = "";
let timer: ReturnType<typeof setTimeout> | undefined;
const listeners = new Set<() => void>();

export const getLive = (): string => text;

export function subscribeLive(fn: () => void): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

/** Reads `t` out to a screen reader, once the page has been quiet for 450 ms. */
export function say(t: string): void {
  clearTimeout(timer);
  timer = setTimeout(() => {
    if (text === t) return;
    text = t;
    for (const fn of listeners) fn();
  }, LIVE_MS);
}

/** The live region's text. */
export function useLive(): string {
  return useSyncExternalStore(subscribeLive, getLive, () => "");
}

/** For tests: empty, with the timer cleared. */
export function resetLive(): void {
  clearTimeout(timer);
  text = "";
  for (const fn of listeners) fn();
}
