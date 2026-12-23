import type { ReactElement, ReactNode } from "react";
import type { BadgeTone } from "@/lib/helpers";

const TONE: Readonly<Record<BadgeTone, string>> = {
  success: "sl-badge sl-badge--text",
  error: "sl-badge badge--bad",
  brand: "sl-badge sl-badge--new",
  gray: "sl-badge",
};

/** A small word on a file: its mark, or what the AI does with it. */
export function Badge({
  tone,
  children,
}: {
  tone: BadgeTone;
  children: ReactNode;
}): ReactElement {
  return <span className={TONE[tone]}>{children}</span>;
}
