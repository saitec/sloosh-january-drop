"use client";

import type { ReactElement, ReactNode } from "react";
import { cx } from "@/lib/dom";
import { Icon } from "./Icon";

export interface SegItem<T extends string> {
  id: T;
  name: ReactNode;
  /** An icon key before the name. */
  icon?: string;
  /** A count after the name; null or left out shows none. */
  count?: number | null;
}

export interface SegsProps<T extends string> {
  /** The tab list's aria-label. */
  label: string;
  items: readonly SegItem<T>[];
  value: T;
  onChange: (id: T) => void;
  className?: string;
}

/** Sloosh's segmented tabs. Arrow keys move between them (lib/keyboard.ts). */
export function Segs<T extends string>({
  label,
  items,
  value,
  onChange,
  className,
}: SegsProps<T>): ReactElement {
  return (
    <div
      className={cx("sl-seg", className)}
      role="tablist"
      aria-label={label}
    >
      {items.map((it) => (
        <button
          key={it.id}
          type="button"
          className={cx(it.id === value && "is-on")}
          role="tab"
          aria-selected={it.id === value}
          onClick={() => onChange(it.id)}
        >
          {it.icon ? <Icon name={it.icon} /> : null}
          <span>{it.name}</span>
          {it.count != null ? <span className="tab__n">{it.count}</span> : null}
        </button>
      ))}
    </div>
  );
}
