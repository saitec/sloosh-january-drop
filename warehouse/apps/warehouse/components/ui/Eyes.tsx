import type { ReactElement } from "react";
import { cx } from "@/lib/dom";

/** Sloosh's loader: a pair of eyes that look about. Decorative; say what is loading beside it. */
export function Eyes({ className }: { className?: string }): ReactElement {
  return (
    <span className={cx("sl-eyes", className)} aria-hidden="true">
      <span />
      <span />
    </span>
  );
}
