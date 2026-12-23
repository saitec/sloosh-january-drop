"use client";

import type { ReactElement } from "react";
import type { Here } from "@/components/dialogs/subject";
import { IconBtn } from "@/components/ui/Btn";
import { Icon } from "@/components/ui/Icon";
import { HasPop, useMenu } from "@/components/ui/Menu";
import { cx } from "@/lib/dom";
import { ago, appliesName } from "@/lib/helpers";
import { FileMenu } from "./FileMenu";
import { appliesOf, ruleTitle, type FileItem, type Wall } from "./files";

// Rules as a list. A row opens the rule in the drawer; its "more" holds the same actions as a
// tile's. A new rule is live at once: there are no drafts.

export interface RulesTableProps {
  list: readonly FileItem[];
  /** A rule in this folder applies to the whole brand. */
  rulesFolderId: string;
  segment: string;
  here: Here;
  wall: Wall | null;
  openId: string | null;
  fresh: ReadonlySet<string>;
  onOpen: (x: FileItem) => void;
}

function RuleRow({
  x,
  props,
}: {
  x: FileItem;
  props: RulesTableProps;
}): ReactElement {
  const m = useMenu(`row:${x.id}`);
  const isNote = x.docKind === "note" || x.group === "note";
  const applies = isNote
    ? null
    : appliesName(appliesOf(x, props.rulesFolderId));
  return (
    <li
      className={cx(
        "line line--2",
        x.id === props.openId && "is-on",
        props.fresh.has(x.id) && "is-new",
        m.open && "is-menu",
      )}
    >
      <button
        type="button"
        className="line__open"
        data-id={x.id}
        data-sound="tap"
        onClick={() => props.onOpen(x)}
      >
        <Icon name={isNote ? "doc" : "playbook"} />
        <span className="line__t">
          <b>{ruleTitle(x)}</b>
          <small>
            {[applies, x.added ? ago(x.added) : null]
              .filter(Boolean)
              .join(" · ")}
          </small>
        </span>
      </button>
      <HasPop>
        <IconBtn
          icon="more"
          label={`Actions for ${x.name}`}
          aria-expanded={m.open}
          aria-haspopup="menu"
          onClick={m.toggle}
        />
        {m.open ? (
          <FileMenu
            item={x}
            segment={props.segment}
            here={props.here}
            siblings={props.list}
            wall={props.wall}
            openId={props.openId}
            className="pop--right"
          />
        ) : null}
      </HasPop>
    </li>
  );
}

export function RulesTable(props: RulesTableProps): ReactElement {
  return (
    <ul className="lines" aria-label="Rules">
      {props.list.map((x) => (
        <RuleRow key={x.id} x={x} props={props} />
      ))}
    </ul>
  );
}
