"use client";

import { useState, type ReactElement } from "react";
import { useClerk } from "@clerk/nextjs";
import { Btn } from "@/components/ui/Btn";
import { AuthFrame } from "./AuthFrame";

export interface NoWarehouseProps {
  /** The signed-in email, shown so the person can tell which account they used. */
  email: string | null;
}

/**
 * "No Warehouse yet": the account is in no Sloosh workspace. Every workspace has Warehouse, so the
 * way out is to make one on Sloosh, an invite, or another email.
 */
export function NoWarehouse({ email }: NoWarehouseProps): ReactElement {
  const { signOut } = useClerk();
  const [busy, setBusy] = useState(false);
  return (
    <AuthFrame
      k="none"
      critter="cat-yawn"
      title={["No Warehouse", "here yet"]}
      text={
        <>
          {email ? <b>{email}</b> : "This account"} isn’t in a brand. Ask its
          owner for an invite.
        </>
      }
    >
      <Btn
        label="Use a different email"
        icon="left"
        kind="primary"
        size="lg"
        loading={busy}
        disabled={busy}
        onClick={() => {
          setBusy(true);
          void signOut({ redirectUrl: "/signin" }).catch(() => setBusy(false));
        }}
      />
    </AuthFrame>
  );
}
