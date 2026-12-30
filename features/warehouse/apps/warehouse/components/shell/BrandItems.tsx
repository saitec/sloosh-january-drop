"use client";

import { THROUGH } from "@/components/ui/Screen";
import { useState, type ReactElement } from "react";
import { useRouter } from "next/navigation";
import { useAuth, useClerk } from "@clerk/nextjs";
import { useQueryClient } from "@tanstack/react-query";
import { homePath, NEW_BRAND_PATH } from "@/components/auth/logic";
import { Icon } from "@/components/ui/Icon";
import { MenuDivider, MenuItem } from "@/components/ui/Menu";
import type { Me } from "@/lib/contract";
import { userError } from "@/lib/errors";
import { qk } from "@/lib/hooks";
import {
  closeMenu,
  setNewBrandFromMenu,
  setSwitching,
  showToast,
} from "@/lib/store";
import { initials, switchableBrands } from "./shell-logic";

// The brands in the account menu. One brand is one Warehouse and one connection. Staff can also
// set up a new one from here. Someone with one brand and no way to add another sees nothing.

export function BrandItems({ me }: { me: Me }): ReactElement | null {
  const router = useRouter();
  const qc = useQueryClient();
  const { setActive } = useClerk();
  const { getToken, userId } = useAuth({ treatPendingAsSignedOut: false });
  const [busy, setBusy] = useState<string | null>(null);

  const switchTo = async (id: string): Promise<void> => {
    if (busy) return;
    setBusy(id);
    // Hold the page (OrgGate) until /api/me knows the new brand: the old answer would show the new
    // brand's wall for a moment, even when it still needs set-up.
    setSwitching(true);
    try {
      await setActive({ organization: id });
      // A fresh token carries the new brand, so /api/me and the BFF see it at once.
      await getToken({ skipCache: true });
      await qc.invalidateQueries({ queryKey: qk.me });
      closeMenu();
      // Go straight where the gate would send this brand. An answer still on the old brand leaves
      // the choice to the gate.
      const fresh = qc.getQueryData<Me>(qk.session(userId ?? null));
      router.push(fresh?.activeOrgId === id ? homePath(fresh) : "/");
    } catch (e) {
      showToast({ text: userError(e).text, tone: "error" });
    } finally {
      setBusy(null);
      setSwitching(false);
    }
  };

  const brands = switchableBrands(me);
  if (!me.isStaff && brands.length < 2) return null;
  return (
    <>
      <MenuDivider />
      {brands.map((b) => {
        const here = b.id === me.activeOrgId;
        return (
          <MenuItem
            key={b.id}
            lead={<span className="avatar">{initials(b.name)}</span>}
            label={b.name}
            aria-current={here ? "true" : undefined}
            aria-busy={busy === b.id || undefined}
            disabled={here || busy !== null}
            end={here ? <Icon name="tick" /> : null}
            onClick={() => void switchTo(b.id)}
          />
        );
      })}
      {me.isStaff ? (
        <MenuItem
          icon="plus"
          label="Set up a brand"
          onClick={() => {
            closeMenu();
            setNewBrandFromMenu(true);
            router.push(NEW_BRAND_PATH, { transitionTypes: THROUGH });
          }}
        />
      ) : null}
    </>
  );
}
