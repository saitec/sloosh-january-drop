"use client";

import {
  useEffect,
  useRef,
  useState,
  type ReactElement,
  type ReactNode,
} from "react";
import { useAuth, useClerk } from "@clerk/nextjs";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { userError } from "@/lib/errors";
import { qk, useMe } from "@/lib/hooks";
import { useUi } from "@/lib/store";
import { Opening } from "@/components/ui/Opening";
import { GateError } from "./AuthFrame";
import { gateView, NEW_BRAND_PATH, SETUP_START_PATH } from "./logic";
import { NoWarehouse } from "./NoWarehouse";
import { useSyncOnce } from "./useSyncOnce";

const CANT_OPEN = ["We can’t open", "your Warehouse"] as const;

/** The session, the brand or a brand switch is on its way. */
const waiting = <Opening text="Opening your Warehouse" />;

/**
 * Every signed-in page passes through here (app/(app)/layout.tsx). Every Sloosh workspace has
 * Warehouse: the active org opens, and with none active pickOrg's choice is made active here.
 * Staff go to set-up while it is not finished; staff with no brand go to "Set up a brand"; anyone
 * else with no brand sees "No Warehouse yet".
 * A pending session (no org chosen yet) is expected: /api/me answers for it.
 */
export function OrgGate({ children }: { children: ReactNode }): ReactElement {
  const { isLoaded, isSignedIn, getToken } = useAuth({
    treatPendingAsSignedOut: false,
  });
  const { setActive } = useClerk();
  const router = useRouter();
  const qc = useQueryClient();
  const me = useMe();
  // A brand switch from the account menu is under way (MeMenu): wait until it lands.
  const held = useUi((s) => s.switching);
  useSyncOnce();

  const view = me.data ? gateView(me.data) : null;
  const kind = view?.kind ?? null;
  const target = view && "org" in view ? view.org.id : null;

  // The org this tab is switching to, so a re-render does not switch twice.
  const switching = useRef<string | null>(null);
  const [switchError, setSwitchError] = useState<unknown>(null);
  // Bumped by Try again, so the switch effect runs again for the same target.
  const [switchTry, setSwitchTry] = useState(0);

  useEffect(() => {
    if (isLoaded && !isSignedIn) router.replace("/signin");
  }, [isLoaded, isSignedIn, router]);

  useEffect(() => {
    if (kind === "setup") router.replace(SETUP_START_PATH);
    else if (kind === "new-brand") router.replace(NEW_BRAND_PATH);
    if (kind !== "switch" || !target || switching.current === target) return;
    switching.current = target;
    void (async () => {
      try {
        await setActive({ organization: target });
        // A fresh token carries the new org, so /api/me and the BFF see it at once.
        await getToken({ skipCache: true });
        await qc.invalidateQueries({ queryKey: qk.me });
      } catch (e) {
        switching.current = null;
        setSwitchError(e);
      }
    })();
  }, [kind, target, switchTry, router, setActive, getToken, qc]);

  if (!isLoaded || !isSignedIn) return waiting;
  if (me.isError)
    return (
      <GateError
        title={CANT_OPEN}
        text={userError(me.error).text}
        onRetry={() => void me.refetch()}
      />
    );
  if (switchError !== null)
    return (
      <GateError
        title={CANT_OPEN}
        text={userError(switchError).text}
        onRetry={() => {
          setSwitchError(null);
          setSwitchTry((n) => n + 1);
        }}
      />
    );
  if (held) return waiting;
  if (kind === "ready") return <>{children}</>;
  if (kind === "none" && me.data) return <NoWarehouse email={me.data.email} />;
  return waiting;
}
