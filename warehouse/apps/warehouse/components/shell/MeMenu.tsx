"use client";

import type { ReactElement } from "react";
import { useRouter } from "next/navigation";
import { useClerk, useUser } from "@clerk/nextjs";
import { openFor } from "@/components/dialogs/subject";
import { useMe } from "@/lib/hooks";
import { closeMenu } from "@/lib/store";
import { Mute } from "@/components/ui/Mute";
import type { Me } from "@/lib/contract";
import { BrandItems } from "./BrandItems";
import {
  HasPop,
  Menu,
  MenuDivider,
  MenuHeader,
  MenuItem,
  useMenu,
} from "@/components/ui/Menu";
import { initials } from "./shell-logic";

// The account button and its menu: who you are, your brands, how the Warehouse works, Settings,
// Trash, sound and Sign out. Set-up shows who you are, your brands and Sign out.

export const ME_MENU = "me";

function MyMenu({
  me,
  name,
  email,
  inSetup,
}: {
  me: Me | undefined;
  name: string;
  email: string;
  inSetup: boolean;
}): ReactElement {
  const router = useRouter();
  const { signOut } = useClerk();
  const go = (href: string): void => {
    closeMenu();
    router.push(href);
  };
  return (
    <Menu className="pop--right mymenu" label="Account">
      <MenuHeader>
        <div className="who">
          <b>{name}</b>
          {email ? <small>{email}</small> : null}
        </div>
        <Mute />
      </MenuHeader>
      {me ? <BrandItems me={me} /> : null}
      {inSetup ? null : (
        <>
          <MenuDivider />
          <MenuItem
            icon="info"
            label="How it works"
            onClick={() => {
              closeMenu();
              openFor("readme", { here: null });
            }}
          />
          <MenuItem
            icon="settings"
            label="Settings"
            onClick={() => go("/settings/account")}
          />
          <MenuItem icon="trash" label="Trash" onClick={() => go("/trash")} />
        </>
      )}
      <MenuDivider />
      <MenuItem
        icon="logout"
        label="Sign out"
        danger
        onClick={() => {
          closeMenu();
          void signOut({ redirectUrl: "/signin" });
        }}
      />
    </Menu>
  );
}

export interface MeMenuProps {
  /** In set-up: who you are, your brands and Sign out. The gate keeps set-up open until it is done. */
  inSetup?: boolean;
}

/** div.has-pop > button.me: the account's initials; opens the menu. */
export function MeMenu({ inSetup = false }: MeMenuProps): ReactElement {
  const { user } = useUser();
  const me = useMe();
  const menu = useMenu(ME_MENU);
  const email = user?.primaryEmailAddress?.emailAddress ?? me.data?.email ?? "";
  const name = user?.fullName?.trim() || email || "Your account";
  return (
    <HasPop>
      <button
        type="button"
        className="me"
        aria-expanded={menu.open}
        aria-haspopup="menu"
        aria-label="Account"
        data-sound="tap"
        onClick={menu.toggle}
      >
        <span className="avatar">{initials(user?.fullName ?? "", email)}</span>
      </button>
      {menu.open ? (
        <MyMenu me={me.data} name={name} email={email} inSetup={inSetup} />
      ) : null}
    </HasPop>
  );
}
