"use client";

import { THROUGH } from "@/components/ui/Screen";
import { useEffect, type ReactElement } from "react";
import { useAuth } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { GateError } from "@/components/auth/AuthFrame";
import {
  canLeaveNewBrand,
  canRunSetup,
  SETUP_START_PATH,
} from "@/components/auth/logic";
import { SetupBrandScreen } from "@/components/auth/SetupBrandScreen";
import { useSyncOnce } from "@/components/auth/useSyncOnce";
import { userError } from "@/lib/errors";
import { useMe } from "@/lib/hooks";
import { getUi, setNewBrandFromMenu } from "@/lib/store";
import { BrandStep } from "./BrandStep";
import { ConnectStep } from "./ConnectStep";
import { ImportStep } from "./ImportStep";
import { ReadStep } from "./ReadStep";
import { isSetupStep, type SetupStep } from "./setup-logic";
import { Opening } from "@/components/ui/Opening";

const waiting = <Opening text="Opening set-up" />;

/** The staff "Set up a brand" screen's step name (/setup/new). */
export const NEW_STEP = "new";

/** Where a setup URL leads, once /api/me has answered. */
export type SetupRoute =
  | { kind: "new-brand" }
  | { kind: "step"; step: SetupStep; org: { id: string; name: string } }
  | { kind: "redirect"; to: string };

export function setupRoute(
  step: string,
  me: { isStaff: boolean } & Parameters<typeof canRunSetup>[0],
): SetupRoute {
  // Set-up is staff work; anyone else goes to the gate, which shows their brand or the empty state.
  if (!me.isStaff) return { kind: "redirect", to: "/" };
  if (step === NEW_STEP) return { kind: "new-brand" };
  if (!isSetupStep(step)) return { kind: "redirect", to: SETUP_START_PATH };
  const org = canRunSetup(me);
  if (!org) return { kind: "redirect", to: "/" };
  return { kind: "step", step, org: { id: org.id, name: org.name } };
}

function Step({
  step,
  org,
}: {
  step: SetupStep;
  org: { id: string; name: string };
}): ReactElement {
  switch (step) {
    case "brand":
      return <BrandStep org={org} />;
    case "read":
      return <ReadStep org={org} />;
    case "import":
      return <ImportStep org={org} />;
    case "connect":
      return <ConnectStep org={org} />;
  }
}

/**
 * /setup/[step]. The (auth) pages sit outside OrgGate, so this checks on its own: signed in,
 * staff, and a brand is active.
 */
export function SetupPage({ step }: { step: string }): ReactElement {
  const { isLoaded, isSignedIn } = useAuth({ treatPendingAsSignedOut: false });
  const router = useRouter();
  const me = useMe();
  useSyncOnce();
  const route = me.data ? setupRoute(step, me.data) : null;
  const to = route?.kind === "redirect" ? route.to : null;

  useEffect(() => {
    if (isLoaded && !isSignedIn) router.replace("/signin");
    else if (to) router.replace(to);
  }, [isLoaded, isSignedIn, to, router]);

  // Cancel on /setup/new: back to the page staff came from, only when the account menu opened it
  // in this tab. Otherwise home: going back after a sign-in lands on /signin, which sends staff
  // straight here again, and a link from another site would leave the Warehouse.
  const leave = (): void => {
    const fromMenu = getUi().newBrandFromMenu;
    setNewBrandFromMenu(false);
    if (fromMenu) router.back();
    else router.push("/", { transitionTypes: THROUGH });
  };

  if (!isLoaded || !isSignedIn) return waiting;
  if (me.isError)
    return (
      <GateError
        title={["We can’t open", "set-up"]}
        text={userError(me.error).text}
        onRetry={() => void me.refetch()}
      />
    );
  if (!route || route.kind === "redirect") return waiting;
  if (route.kind === "new-brand")
    return (
      <SetupBrandScreen
        onCancel={me.data && canLeaveNewBrand(me.data) ? leave : undefined}
      />
    );
  // The org id keys the steps, so a brand switch starts them fresh.
  return <Step key={route.org.id} step={route.step} org={route.org} />;
}
