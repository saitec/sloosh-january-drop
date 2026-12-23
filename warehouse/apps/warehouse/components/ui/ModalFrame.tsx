"use client";

import {
  useEffect,
  useRef,
  type ReactElement,
  type ReactNode,
  type RefObject,
} from "react";
import { createPortal } from "react-dom";
import { cx, focusLost, isTouch, usePortalHost } from "@/lib/dom";
import { closeModal, useUi } from "@/lib/store";
import { IconBtn } from "./Btn";

export interface DialogFocusOptions {
  /** Focus the [data-autofocus] field on a touch screen too (the search palette does). */
  evenOnTouch?: boolean;
  /** False until the dialog is on the page (its portal host found); default true. */
  active?: boolean;
}

/**
 * A dialog's focus (app.js:305-311): when it opens, its [data-autofocus] control takes focus with
 * its text selected; when it goes, focus returns to what opened it if focus fell to the page.
 * Tab stays inside #modal (lib/keyboard.ts).
 */
export function useDialogFocus(
  box: RefObject<HTMLElement | null>,
  opts: DialogFocusOptions = {},
): void {
  const evenOnTouch = opts.evenOnTouch ?? false;
  const active = opts.active ?? true;
  useEffect(() => {
    if (!active) return;
    const el = box.current;
    if (!el) return;
    const opener =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    const af = el.querySelector<HTMLElement>("[data-autofocus]");
    if (af && (evenOnTouch || !isTouch())) {
      af.focus();
      if (af instanceof HTMLInputElement || af instanceof HTMLTextAreaElement) {
        try {
          af.setSelectionRange(0, af.value.length);
        } catch {
          // not a text field (for example type=email in some browsers)
        }
      }
    }
    return () => {
      if (focusLost() && opener?.isConnected && !opener.closest("#modal"))
        opener.focus();
    };
  }, [box, evenOnTouch, active]);
}

export type ModalSize = "md" | "lg" | "xl";

export interface ModalFrameProps {
  /** The heading, h3#mt; the dialog is labelled by it. */
  title: ReactNode;
  /** The line under the heading. */
  sub?: ReactNode;
  size?: ModalSize;
  /** The body, in div.modal__body; none renders no body. */
  children?: ReactNode;
  /** The buttons, in footer.modal__foot; none renders no footer. */
  footer?: ReactNode;
  /** The close button, Escape and a click on the dimmed page call this (default: closeModal). */
  onClose?: () => void;
  /** Extra classes on div.modal. */
  className?: string;
}

/**
 * The prototype's shellOf() (app.js:1344-1347), in #modal. It eases in when it opens and out
 * (is-out, 150 ms) while the store's `closing` is set.
 */
export function ModalFrame({
  title,
  sub,
  size = "md",
  children,
  footer,
  onClose = closeModal,
  className,
}: ModalFrameProps): ReactElement | null {
  const closing = useUi((s) => s.closing);
  const host = usePortalHost("modal");
  const box = useRef<HTMLDivElement>(null);
  useDialogFocus(box, { active: host !== null });
  if (!host) return null;
  return createPortal(
    <div
      className={cx("overlay is-in", closing && "is-out")}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={box}
        className={cx("modal", `modal--${size}`, className)}
        role="dialog"
        aria-modal="true"
        aria-labelledby="mt"
      >
        <header className="modal__head">
          <div>
            <h3 id="mt">{title}</h3>
            {sub != null ? <p>{sub}</p> : null}
          </div>
          <IconBtn icon="x" label="Close" onClick={onClose} />
        </header>
        {children != null ? <div className="modal__body">{children}</div> : null}
        {footer != null ? (
          <footer className="modal__foot">{footer}</footer>
        ) : null}
      </div>
    </div>,
    host,
  );
}
