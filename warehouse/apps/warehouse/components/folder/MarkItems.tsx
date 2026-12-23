"use client";

import type { ReactElement } from "react";
import { MenuCheckItem, MenuItem } from "@/components/ui/Menu";
import type { Mark } from "@/lib/helpers";
import { closeMenu } from "@/lib/store";
import { CLEAR_MARK, MARK_ITEMS } from "./marks";

// The four mark items, in a file's menu and in the drawer's Mark menu. The current mark is ticked;
// Clear the mark waits until there is a mark. Owner and admins only: the caller checks.

export interface MarkItemsProps {
  mark: Mark | null;
  /** The mark picked, or null to clear it. The menu closes first. */
  onPick: (mark: Mark | null) => void;
}

export function MarkItems({ mark, onPick }: MarkItemsProps): ReactElement {
  const pick = (to: Mark | null) => () => {
    closeMenu();
    onPick(to);
  };
  return (
    <>
      {MARK_ITEMS.map((m) => (
        <MenuCheckItem
          key={m.mark}
          icon={m.icon}
          label={m.label}
          checked={m.mark === mark}
          onClick={pick(m.mark)}
        />
      ))}
      <MenuItem
        icon="x"
        label={CLEAR_MARK}
        disabled={mark === null}
        onClick={pick(null)}
      />
    </>
  );
}
