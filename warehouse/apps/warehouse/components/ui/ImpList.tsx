"use client";

import type { ReactElement } from "react";
import { Btn } from "./Btn";
import { Eyes } from "./Eyes";
import { Icon } from "./Icon";

/** "fail" is the site's own: a failed import, with Skip and Try again . */
export type ImpState = "idle" | "run" | "done" | "fail";

export interface ImpItem {
  id: string;
  name: string;
  sub: string;
  /** A brand mark key ("m-claude") or, when there is none, an icon key ("upload"). */
  mark: string;
  /** The button's word: "Import", "Upload". */
  verb: string;
  state?: ImpState;
  /** What came in, shown when done ("Filed into Rules and Brand kit", "3 files"). */
  got?: string;
  /** The button ("Try again" on a failed row). */
  onGo: () => void;
  /** A failed row's Skip: hides it. */
  onSkip?: () => void;
}

/** What the hidden input#imp-files beside the list takes (app.js:592). */
export const IMP_FILES_ACCEPT = "image/*,.pdf,.svg,.ttf,.otf,.woff,.woff2";

/** The two ways in v1 (app.js:573-579; the connectors are cut). Pair them with your own onGo. */
export const IMPORT_SOURCES = [
  {
    id: "ai",
    name: "Your AI assistants",
    mark: "m-claude",
    sub: "What ChatGPT or Claude already know",
    verb: "Import",
  },
  {
    id: "files",
    name: "Files on this computer",
    mark: "upload",
    sub: "Logos, fonts, photos and PDFs",
    verb: "Upload",
  },
] as const satisfies readonly Omit<ImpItem, "onGo">[];

function ImpRow({ item }: { item: ImpItem }): ReactElement {
  const st = item.state ?? "idle";
  return (
    <li className="line line--2" data-state={st}>
      <Icon name={item.mark} />
      <span className="line__t">
        <b>{item.name}</b>
        <small>{st === "done" ? (item.got ?? item.sub) : item.sub}</small>
      </span>
      {st === "done" ? (
        <span className="line__s" role="img" aria-label="Done">
          <Icon name="tick" />
        </span>
      ) : st === "run" ? (
        <span className="line__s" role="img" aria-label="Importing">
          <Eyes />
        </span>
      ) : (
        <>
          {st === "fail" && item.onSkip ? (
            <Btn
              label="Skip"
              icon="x"
              size="sm"
              kind="tertiary"
              aria-label={`Skip ${item.name}`}
              onClick={item.onSkip}
            />
          ) : null}
          <Btn
            label={item.verb}
            icon={st === "fail" ? "sync" : "plus"}
            size="sm"
            aria-label={`${item.verb} ${item.name}`}
            onClick={item.onGo}
          />
        </>
      )}
    </li>
  );
}

/** Where a brand's files can come from, one row each. */
export function ImpList({
  items,
}: {
  items: readonly ImpItem[];
}): ReactElement {
  return (
    <ul className="lines">
      {items.map((x) => (
        <ImpRow key={x.id} item={x} />
      ))}
    </ul>
  );
}
