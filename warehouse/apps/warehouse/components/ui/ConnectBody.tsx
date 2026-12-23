"use client";

import type { ReactElement } from "react";
import { MCP_URL } from "@/lib/config";
import { cx } from "@/lib/dom";
import { AppMark } from "./AppMark";
import { Btn } from "./Btn";
import {
  CONNECT_APP_IDS,
  CONNECT_APPS,
  connectSteps,
  NO_LINK_TEXT,
  type ConnectApp,
} from "./connect-steps";
import { CopyRow } from "./CopyRow";
import { Eyes } from "./Eyes";
import { Icon } from "./Icon";

/** Where the check is: not run, running, the app sees the Warehouse, or it does not yet. */
export type ConnectState = "idle" | "checking" | "ok" | "fail";

export interface ConnectBodyProps {
  /** The open tab. */
  app: ConnectApp;
  onApp: (app: ConnectApp) => void;
  /** The apps already connected: their tabs get a tick. */
  connected: readonly ConnectApp[];
  state: ConnectState;
  /** "Check the connection" and "Check again". */
  onCheck: () => void;
  /** "Done", shown in a dialog once connected. */
  onDone?: () => void;
  /** In the connect dialog: the check is the primary button, and Done closes it. */
  inModal?: boolean;
  /** The connector link (default: NEXT_PUBLIC_MCP_URL). */
  url?: string;
}

/** How to connect an agent: pick it, two steps, then check. Set-up and the dialog share it. */
export function ConnectBody({
  app,
  onApp,
  connected,
  state,
  onCheck,
  onDone,
  inModal = false,
  url = MCP_URL,
}: ConnectBodyProps): ReactElement {
  const name = CONNECT_APPS[app];
  const steps = connectSteps(app, url);
  const checkKind = inModal ? "primary" : "secondary";
  return (
    <div className="conn">
      <div className="agents" role="tablist" aria-label="Which agent">
        {CONNECT_APP_IDS.map((id) => (
          <button
            key={id}
            type="button"
            className={cx(id === app && "is-on")}
            role="tab"
            aria-selected={id === app}
            onClick={() => onApp(id)}
          >
            <AppMark app={id} />
            <span>{CONNECT_APPS[id]}</span>
            {connected.includes(id) ? (
              <span className="ok" role="img" aria-label="connected">
                <Icon name="tick" />
              </span>
            ) : null}
          </button>
        ))}
      </div>
      <ol className="steps">
        <li>
          <b>{steps.first.label}</b>
          {steps.first.copy.length > 0 ? (
            steps.first.copy.map((text) => <CopyRow key={text} text={text} />)
          ) : (
            <p className="bad" role="alert">
              {NO_LINK_TEXT}
            </p>
          )}
        </li>
        <li>
          <b>{steps.second.label}</b>
          {steps.second.note ? <p>{steps.second.note}</p> : null}
        </li>
      </ol>
      <div className="conn__do">
        {steps.oneClick ? (
          <a
            className="sl-btn conn__one"
            href={steps.oneClick}
            target={steps.oneClick.startsWith("https:") ? "_blank" : undefined}
            rel="noreferrer"
          >
            <Icon name="plus" />
            <span>Add to {name}</span>
          </a>
        ) : null}
        <div className="conn__state" data-state={state} role="status">
          {state === "idle" ? (
            <Btn
              label="Check the connection"
              icon="plug"
              kind={checkKind}
              onClick={onCheck}
            />
          ) : state === "checking" ? (
            <>
              <Eyes />
              <p>Looking for {name}…</p>
            </>
          ) : state === "ok" ? (
            <>
              <span className="sl-state sl-state--done">
                <Icon name="tick" />
                {name} is connected
              </span>
              {inModal ? (
                <Btn label="Done" icon="ok" kind="primary" onClick={onDone} />
              ) : null}
            </>
          ) : (
            <>
              <p className="bad">We can’t see {name} yet.</p>
              <Btn
                label="Check again"
                icon="sync"
                kind={checkKind}
                onClick={onCheck}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
