"use client";

import { useRef, type ReactElement, type ReactNode } from "react";
import { useAutofocus } from "@/components/auth/useAutofocus";
import { MeMenu } from "@/components/shell/MeMenu";
import type { ToyId } from "@/components/ui/Toy";
import { ReadPill } from "@/components/ui/ReadPill";
import { Stage, Two } from "@/components/ui/Stage";
import { SETUP_STEPS, stepIndex, type SetupStep } from "./setup-logic";

/** Each step's company: Sloo asks, Boof sniffs out files, Squeak looks in, Sloo tidies up. */
const TOY: Readonly<Record<SetupStep, ToyId>> = {
  brand: "crate",
  read: "toaster",
  import: "crate",
  connect: "plug",
};

export interface SetupShellProps {
  step: SetupStep;
  title: readonly [lead: string, pay: string];
  /** One line under the headline. */
  text?: ReactNode;
  /** Shown above the object. */
  art?: ReactNode;
  /** A different object for this state. */
  toy?: ToyId;
  children: ReactNode;
  /** Back, then what comes next. */
  foot: ReactNode;
}

/**
 * One set-up step: where you are, one question, and what comes next. Staff set up many brands and
 * the gate keeps them here while the open one is unfinished, so the account menu switches brand.
 */
export function SetupShell({
  step,
  title,
  text,
  art,
  toy,
  children,
  foot,
}: SetupShellProps): ReactElement {
  const i = stepIndex(step);
  const main = useRef<HTMLElement>(null);
  useAutofocus(main, step);
  return (
    <Stage
      k={step}
      mainRef={main}
      toy={toy ?? TOY[step]}
      art={art}
      middle={
        <span
          className="sl-ticks"
          role="img"
          aria-label={`Step ${i + 1} of ${SETUP_STEPS.length}`}
        >
          {SETUP_STEPS.map((s, k) => (
            <i key={s} className={k <= i ? "on" : ""} />
          ))}
        </span>
      }
      corner={
        <>
          {step === "import" || step === "connect" ? <ReadPill /> : null}
          <MeMenu inSetup />
        </>
      }
    >
      <Two lead={title[0]} pay={title[1]} />
      {text ? <p className="sl-lead">{text}</p> : null}
      {children}
      <div className="row stage__foot">{foot}</div>
    </Stage>
  );
}
