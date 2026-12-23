"use client";

import { useEffect, useRef, useState, type ReactElement } from "react";
import { cx } from "@/lib/dom";
import { Icon } from "./Icon";

export const COPIED_MS = 1500;

/** Puts text on the clipboard; false when the page may not (an insecure origin, a denied permission). */
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

export interface CopyRowProps {
  /** What is shown and copied (the connector link, or a command or config with it). */
  text: string;
  /** After each click, with whether the copy worked. */
  onCopy?: (ok: boolean) => void;
}

/** The prototype's copyRow() (app.js:668-671): the text, and Copy that turns to Copied for 1.5 s. */
export function CopyRow({ text, onCopy }: CopyRowProps): ReactElement {
  const [done, setDone] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const copy = () => {
    setDone(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setDone(false), COPIED_MS);
    void copyText(text).then((ok) => onCopy?.(ok));
  };
  return (
    <button
      type="button"
      className={cx("copyrow", done && "is-done")}
      // The code is cut to one line; hover shows a long command whole.
      title={text}
      data-sound="tap"
      onClick={copy}
    >
      <code>{text}</code>
      <span className="copyrow__do">
        {done ? <Icon name="tick" /> : <Icon name="copy" />}
        {done ? "Copied" : "Copy"}
      </span>
    </button>
  );
}
