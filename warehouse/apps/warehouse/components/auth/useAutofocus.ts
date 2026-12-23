"use client";

import { useEffect, type RefObject } from "react";
import { isTouch } from "@/lib/dom";

/**
 * Focuses the `[data-autofocus]` control inside `root` each time `key` changes (app.js:283): the
 * first field of a screen, or the code field once the code is sent. Phones are left alone, so the
 * keyboard does not cover the page.
 */
export function useAutofocus(
  root: RefObject<HTMLElement | null>,
  key: string,
): void {
  useEffect(() => {
    if (isTouch()) return;
    const el = root.current?.querySelector("[data-autofocus]");
    if (el instanceof HTMLElement && !el.hasAttribute("disabled")) el.focus();
  }, [root, key]);
}
