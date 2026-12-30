"use client";

import { THROUGH } from "@/components/ui/Screen";
import { useState, type ReactElement } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@clerk/nextjs";
import { useQueryClient } from "@tanstack/react-query";
import { finishSetup, orgErrorText } from "@/components/auth/client";
import { useKnownFolders } from "@/components/folder/data";
import { Btn } from "@/components/ui/Btn";
import { ConnectBody } from "@/components/ui/ConnectBody";
import { CONNECT_APPS } from "@/components/ui/connect-steps";
import { qk } from "@/lib/hooks";
import { showToast } from "@/lib/store";
import type { SetupOrg } from "./BrandStep";
import { stepPath } from "./setup-logic";
import { SetupShell } from "./SetupShell";
import { useConnectCheck } from "./useConnectCheck";

/** Set-up step 4: the connector link, then into the Warehouse. */
export function ConnectStep({ org }: { org: SetupOrg }): ReactElement {
  const router = useRouter();
  const qc = useQueryClient();
  const { getToken } = useAuth({ treatPendingAsSignedOut: false });
  const { app, state, connected, onApp, onCheck } = useConnectCheck();
  // Loads the folders now, so the Warehouse opens full.
  useKnownFolders();
  const [finishing, setFinishing] = useState(false);

  const finish = async (): Promise<void> => {
    if (finishing) return;
    setFinishing(true);
    try {
      // The brand on screen, not the live org: a switch mid-click gets 409, never finishes another brand.
      await finishSetup(org.id);
      // The session token carries the org's metadata; a fresh one sees set-up as done.
      await getToken({ skipCache: true });
      await qc.invalidateQueries({ queryKey: qk.me });
      await qc.invalidateQueries({ queryKey: qk.all(org.id) });
      router.push("/", { transitionTypes: THROUGH });
    } catch (e) {
      setFinishing(false);
      showToast({ text: orgErrorText(e), tone: "error" });
    }
  };

  return (
    <SetupShell
      step="connect"
      toy={connected.length > 0 ? "crate" : undefined}
      title={
        connected.length > 0
          ? [`${CONNECT_APPS[connected[0] ?? app]} can see`, org.name]
          : ["Use it with", "any agent"]
      }
      foot={
        <>
          <Btn
            label="Back"
            kind="tertiary"
            size="lg"
            icon="left"
            onClick={() => router.push(stepPath("import"))}
          />
          <Btn
            label="Open my Warehouse"
            icon="right"
            kind="primary"
            size="lg"
            loading={finishing}
            disabled={finishing}
            onClick={() => void finish()}
          />
        </>
      }
    >
      <ConnectBody
        app={app}
        onApp={onApp}
        connected={connected}
        state={state}
        onCheck={() => void onCheck()}
      />
    </SetupShell>
  );
}
