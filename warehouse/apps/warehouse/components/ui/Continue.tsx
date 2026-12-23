"use client";

import { useId, type ReactElement } from "react";
import { openConnect } from "@/components/dialogs/subject";
import { useConnections } from "@/components/settings/client";
import { say } from "@/lib/live";
import { closeMenu, showToast } from "@/lib/store";
import { AppMark } from "./AppMark";
import { Btn, IconBtn, type BtnKind, type BtnSize } from "./Btn";
import { CONNECT_APPS } from "./connect-steps";
import { copyText } from "./CopyRow";
import { HasPop, Menu, MenuDivider, MenuItem, useMenu } from "./Menu";

// The way out of every page: carry on in your own AI, with the Warehouse behind it. The Warehouse
// is a stop on the way, so this button is on every screen that has something to use.

/** The chats that open with the request already typed. The rest get it on the clipboard. */
const TYPED = {
  claude: "https://claude.ai/new",
  chatgpt: "https://chatgpt.com/",
} as const;
type Typed = keyof typeof TYPED;
/** The agents in the menu, after Claude. */
const OTHERS = ["chatgpt", "muse", "grok", "instinct"] as const;
type Chat = Typed | (typeof OTHERS)[number];

/** A new chat with the request already typed. Nobody's name or file goes in the address. */
export const chatUrl = (app: Typed, ask: string): string =>
  `${TYPED[app]}?q=${encodeURIComponent(ask)}`;

async function copyAsk(ask: string, where: string): Promise<void> {
  const ok = await copyText(ask);
  const text = ok ? `Copied. Paste it ${where}.` : "Couldn’t copy it";
  say(text);
  showToast({ text, tone: ok ? "ok" : "error" });
}

/** Carries the request on in an agent, or shows how to connect when none is connected yet. */
export function useContinue(): (ask: string, app?: Chat) => void {
  const conns = useConnections();
  const live = (conns.data?.connections ?? []).some(
    (c) => c.revokedAt === null,
  );
  return (ask, app = "claude") => {
    closeMenu();
    if (!live) openConnect(app);
    else if (app === "claude" || app === "chatgpt")
      window.open(chatUrl(app, ask), "_blank", "noopener,noreferrer");
    else void copyAsk(ask, `in ${CONNECT_APPS[app]}`);
  };
}

export interface ContinueProps {
  /** What the chat starts with. */
  ask: string;
  kind?: BtnKind;
  size?: BtnSize;
  /** Opens its menu upward. */
  up?: boolean;
}

/**
 * "Continue with Claude": a new chat with the request typed, or how to connect when no app is. The
 * arrow has the other agents, the request to paste anywhere, and every agent there is.
 */
export function Continue({ ask, kind, size, up }: ContinueProps): ReactElement {
  const menu = useMenu(`continue:${useId()}`);
  const go = useContinue();
  return (
    <HasPop className="continue">
      <Btn
        icon="m-claude"
        label={
          <>
            Continue <span className="continue__w">with Claude</span>
          </>
        }
        aria-label="Continue with Claude"
        kind={kind}
        size={size}
        onClick={() => go(ask)}
      />
      <IconBtn
        icon="chev"
        label="Other ways to continue"
        aria-haspopup="menu"
        aria-expanded={menu.open}
        onClick={menu.toggle}
      />
      {menu.open ? (
        <Menu
          label="Continue with"
          className={up ? "pop--right pop--up" : "pop--right"}
        >
          {OTHERS.map((app) => (
            <MenuItem
              key={app}
              lead={<AppMark app={app} />}
              label={CONNECT_APPS[app]}
              onClick={() => go(ask, app)}
            />
          ))}
          <MenuDivider />
          <MenuItem
            icon="copy"
            label="Copy the prompt"
            onClick={() => {
              closeMenu();
              void copyAsk(ask, "anywhere");
            }}
          />
          <MenuItem
            icon="plug"
            label="Connect any app"
            onClick={() => {
              closeMenu();
              openConnect("other");
            }}
          />
        </Menu>
      ) : null}
    </HasPop>
  );
}
