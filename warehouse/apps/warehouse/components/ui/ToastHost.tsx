"use client";

import type { ReactElement } from "react";
import { cx } from "@/lib/dom";
import { runToastAction, useUi } from "@/lib/store";
import { Eyes } from "./Eyes";
import { Icon } from "./Icon";

/**
 * #toasts and its one toast (app.js:1444-1450). Show one with showToast() from lib/store.ts: it
 * leaves after 4.2 s (a busy one stays), easing out for 200 ms. Mounted once, in the root layout.
 */
export function ToastHost(): ReactElement {
  const toast = useUi((s) => s.toast);
  return (
    <div id="toasts" aria-live="polite">
      {toast ? (
        <div
          key={toast.id}
          className={cx("sl-toast", toast.leaving && "is-leaving")}
          role="status"
        >
          {toast.tone === "busy" ? (
            <Eyes />
          ) : (
            <Icon name={toast.tone === "error" ? "warn" : "ok"} />
          )}
          <span className="sl-toast__text">{toast.text}</span>
          {toast.action ? (
            <button
              type="button"
              className="act"
              onClick={runToastAction}
            >
              {toast.action.label}
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
