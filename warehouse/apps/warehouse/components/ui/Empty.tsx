import type { ReactElement, ReactNode } from "react";
import { Critter, type CritterId } from "./Critter";

export interface EmptyProps {
  critter: CritterId;
  title: string;
  /** One line. */
  text?: string;
  /** One button, two at most. */
  children?: ReactNode;
  /** "alert" when something failed. */
  role?: "status" | "alert";
}

/** An empty place, a wait or a failure: one critter, a headline, a line and a button. */
export function Empty({
  critter,
  title,
  text,
  children,
  role,
}: EmptyProps): ReactElement {
  return (
    <div className="empty" role={role}>
      <Critter id={critter} />
      <h2>{title}</h2>
      {text ? <p>{text}</p> : null}
      {children ? <div className="row">{children}</div> : null}
    </div>
  );
}
