"use client";

import type { ReactElement, ReactNode } from "react";
import { Btn } from "@/components/ui/Btn";
import type { ToyId } from "@/components/ui/Toy";
import { Stage, Two } from "@/components/ui/Stage";

export interface AuthFrameProps {
  /** The screen's state (data-k); a new value plays the entrance again. */
  k: string;
  toy: ToyId;
  /** The two-tone headline: a white lead-in, then the payoff. */
  title: readonly [lead: string, pay: string];
  /** One line under it. */
  text?: ReactNode;
  children?: ReactNode;
}

/** The sign-in screens: a headline, one line, one thing to do, and a toy for company. */
export function AuthFrame({
  k,
  toy,
  title,
  text,
  children,
}: AuthFrameProps): ReactElement {
  return (
    <Stage k={k} toy={toy}>
      <Two lead={title[0]} pay={title[1]} />
      {text ? <p className="sl-lead">{text}</p> : null}
      {children}
    </Stage>
  );
}

export interface GateErrorProps {
  title: readonly [lead: string, pay: string];
  text: string;
  onRetry: () => void;
}

/** The session or the brand cannot be read: what went wrong and Try again. */
export function GateError({
  title,
  text,
  onRetry,
}: GateErrorProps): ReactElement {
  return (
    <AuthFrame k="error" toy="unplugged" title={title} text={text}>
      <Btn
        label="Try again"
        icon="sync"
        kind="primary"
        size="lg"
        onClick={onRetry}
      />
    </AuthFrame>
  );
}
