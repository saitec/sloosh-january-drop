"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useRef, useState } from "react";
import { appOf } from "@/components/settings/apps-logic";
import { getConnections, settingsKeys } from "@/components/settings/client";
import type { ConnectState } from "@/components/ui/ConnectBody";
import type { ConnectApp } from "@/components/ui/connect-steps";
import { useWs } from "@/lib/hooks";
import { creditConnection } from "./setup-logic";

export interface ConnectCheck {
  app: ConnectApp;
  state: ConnectState;
  /** The apps a check has seen a new connection for. */
  connected: ConnectApp[];
  onApp: (id: ConnectApp) => void;
  onCheck: () => Promise<void>;
}

/**
 * The connector tabs and "Check the connection" of set-up step 4 and the connect dialog, open on
 * `initial` (Claude unless a caller names an app). Advisory: the check only tells the person
 * whether a connection showed up. It passes the open tab only for a connection of that app, or
 * one appOf cannot name yet (creditConnection). Each check also refreshes the list Settings > Apps
 * shows, so its rows change once the dialog closes.
 */
export function useConnectCheck(initial: ConnectApp = "claude"): ConnectCheck {
  const ws = useWs();
  const qc = useQueryClient();
  const [app, setApp] = useState<ConnectApp>(initial);
  const [state, setState] = useState<ConnectState>("idle");
  const [credited, setCredited] = useState<Record<string, ConnectApp>>({});
  const check = useRef(0);
  const connected = [...new Set(Object.values(credited))];

  const onApp = (id: ConnectApp): void => {
    check.current += 1;
    setApp(id);
    setState(connected.includes(id) ? "ok" : "idle");
  };

  const onCheck = async (): Promise<void> => {
    if (!ws) return;
    const mine = (check.current += 1);
    setState("checking");
    try {
      const res = await getConnections(ws);
      qc.setQueryData(settingsKeys.connections(ws), res);
      if (mine !== check.current) return;
      const active = res.connections
        .filter((c) => c.revokedAt === null)
        .map((c) => ({ id: c.id, app: appOf(c) }));
      const out = creditConnection(active, credited, app);
      setCredited(out.credited);
      setState(out.ok ? "ok" : "fail");
    } catch {
      if (mine === check.current) setState("fail");
    }
  };

  return { app, state, connected, onApp, onCheck };
}
