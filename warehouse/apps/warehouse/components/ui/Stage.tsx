import type { ReactElement, ReactNode, Ref } from "react";
import { Toy, type ToyId } from "./Toy";
import { Logo } from "./Logo";
import { Mute } from "./Mute";
import { Flies, Screen, Through } from "./Screen";

export interface StageProps {
  /** A new value plays the entrance again. */
  k: string;
  toy: ToyId;
  /** The middle of the top bar: the set-up steps. */
  middle?: ReactNode;
  /** The right of the top bar, before the sound switch. */
  corner?: ReactNode;
  /** Shown above the object: what the read has found. */
  art?: ReactNode;
  children: ReactNode;
  mainRef?: Ref<HTMLElement>;
}

/** The stage, always dark: sign-in and set-up. Words on the left, one object on the right. */
export function Stage({
  k,
  toy,
  middle,
  corner,
  art,
  children,
  mainRef,
}: StageProps): ReactElement {
  return (
    <Through>
      <div className="stage" data-theme="dark">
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
            <Flies name="toy">
              <Toy id={toy} ground="ink" />
            </Flies>
          </div>
        </main>
      </div>
    </Through>
  );
}

/** The two-tone headline: a white lead-in, then the payoff in yellow. Stage only. */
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
