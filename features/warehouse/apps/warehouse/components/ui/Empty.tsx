import type { ReactElement, ReactNode } from "react";
import { Toy, type ToyId } from "./Toy";

export interface EmptyProps {
  toy: ToyId;
  title: string;
  /** One line. */
  text?: string;
  /** One button, two at most. */
  children?: ReactNode;
  /** "alert" when something failed. */
  role?: "status" | "alert";
}

/** An empty place, a wait or a failure: one object, a headline, a line and a button. */
export function Empty({
  toy,
  title,
  text,
  children,
  role,
}: EmptyProps): ReactElement {
  return (
    <div className="empty" role={role}>
      <Toy id={toy} />
      <h2>{title}</h2>
      {text ? <p>{text}</p> : null}
      {children ? <div className="row">{children}</div> : null}
    </div>
  );
}
