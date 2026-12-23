import type { ReactElement, ReactNode, Ref } from "react";
import { Critter, type CritterId } from "./Critter";
import { Logo } from "./Logo";
import { Mute } from "./Mute";
import { Flies, Screen, Wipe } from "./Screen";

export interface StageProps {
  /** A new value plays the entrance again. */
  k: string;
  critter: CritterId;
  /** The middle of the top bar: the set-up steps. */
  middle?: ReactNode;
  /** The right of the top bar, before the sound switch. */
  corner?: ReactNode;
  /** Shown above the critter: what the read has found. */
  art?: ReactNode;
  children: ReactNode;
  mainRef?: Ref<HTMLElement>;
}

/** The yellow stage: sign-in and set-up. Words on the left, one critter on the right. */
export function Stage({
  k,
  critter,
  middle,
  corner,
  art,
  children,
  mainRef,
}: StageProps): ReactElement {
  return (
    <Wipe>
      <div className="stage" data-theme="yellow">
        <header className="stage__top">
          <Logo />
          <div className="stage__mid">{middle}</div>
          <div className="stage__corner">
            {corner}
            <Mute />
          </div>
        </header>
        <main ref={mainRef} key={k} className="stage__main" data-k={k}>
          <Screen>
            <div className="stage__words">{children}</div>
          </Screen>
          <div className="stage__art">
            {art}
            <Flies name="critter">
              <Critter id={critter} ground="yellow" />
            </Flies>
          </div>
        </main>
      </div>
    </Wipe>
  );
}

/** The two-tone headline: a white lead-in, then the payoff in ink. Yellow stage only. */
export function Two({
  lead,
  pay,
}: {
  lead: string;
  pay: string;
}): ReactElement {
  return (
    <h1 className="sl-two">
      <span className="w">{lead}</span> {pay}
    </h1>
  );
}
