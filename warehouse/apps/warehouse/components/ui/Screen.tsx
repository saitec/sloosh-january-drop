/// <reference types="react/canary" />
import * as React from "react";
import type { ReactElement, ReactNode } from "react";

// A page fades into the next one, and set-up fades to black and eases into the Warehouse. The motion itself
// is CSS (warehouse.css, "Changing screens"). A browser without View Transitions just swaps the page.

/** Pass to router.push or <Link transitionTypes> between set-up and the Warehouse. */
export const THROUGH = ["through"];

interface MoveProps {
  name?: string;
  enter?: string | Record<string, string>;
  exit?: string | Record<string, string>;
  share?: string;
  default?: string;
  children?: ReactNode;
}

const Bare = ({ children }: MoveProps): ReactNode => children;
// Next's React has it; the React the tests load (19.2) does not.
const Move = ((React as Partial<typeof React>).ViewTransition ??
  Bare) as React.ComponentType<MoveProps>;

const PAGE = { through: "none", default: "page" };

/** A page. */
export const Screen = ({ children }: { children: ReactNode }): ReactElement => (
  <Move enter={PAGE} exit={PAGE} default="none">
    {children}
  </Move>
);

/** The app or the stage as a whole: moves only on the way between the two. */
export const Through = ({ children }: { children: ReactNode }): ReactElement => (
  <Move
    enter={{ through: "through-in", default: "none" }}
    exit={{ through: "through-out", default: "none" }}
    default="none"
  >
    {children}
  </Move>
);

/** The one thing that is on both screens. Two with the same name become one that flies. */
export const Flies = ({
  name,
  children,
}: {
  name: string;
  children: ReactNode;
}): ReactElement => (
  <Move name={name} share="fly" default="none">
    {children}
  </Move>
);
