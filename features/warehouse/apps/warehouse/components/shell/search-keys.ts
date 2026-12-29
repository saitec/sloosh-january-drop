"use client";

import { useSyncExternalStore } from "react";

// The search shortcut: ⌘K or Ctrl K opens the palette, as the top bar's Search does.

/** Both platforms' shortcut, so assistive tech names the one that works. */
export const SEARCH_KEYS = "Meta+K Control+K";

export const isMacLike = (platform: string): boolean =>
  /Mac|iPhone|iPad/.test(platform);

/** The key hint: "⌘K" on Apple devices, "Ctrl K" elsewhere. */
export const keyHint = (mac: boolean): string => (mac ? "⌘K" : "Ctrl K");

const noSubscribe = (): (() => void) => () => {};

/** The hint for this browser; "⌘K" while rendering on the server. */
export function useKeyHint(): string {
  return useSyncExternalStore(
    noSubscribe,
    () => keyHint(isMacLike(navigator.platform || navigator.userAgent)),
    () => keyHint(true),
  );
}
