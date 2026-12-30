"use client";

import { useEffect, type ReactElement, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { getUi, openPalette, setThemeChoice } from "@/lib/store";
import { wearKept, wearKit } from "@/lib/brand-theme";
import { useKit, useWs } from "@/lib/hooks";
import { currentThemeChoice, followSystemTheme } from "@/lib/theme";
import { Continue } from "@/components/ui/Continue";
import { Icon } from "@/components/ui/Icon";
import { Logo } from "@/components/ui/Logo";
import { Through } from "@/components/ui/Screen";
import { DropOverlay } from "@/components/upload/DropOverlay";
import { Later } from "./Later";
import { MeMenu } from "./MeMenu";
import { SEARCH_KEYS, useKeyHint } from "./search-keys";
import { askFor } from "./shell-logic";
import { ThemeSwitch } from "./ThemeSwitch";

// The app frame: one bar across the top and the page under it, at the full width.
// Dialogs mount here once; the toast and the keys mount in the root layout.

/** The top bar: home, search, the look, the way on to Claude, and you. */
export function TopBar(): ReactElement {
  const hint = useKeyHint();
  const path = usePathname();
  return (
    <header className="top">
      <Link className="top__home" href="/" aria-label="Warehouse home">
        <Logo />
      </Link>
      <button
        type="button"
        className="top__search"
        aria-label="Search"
        aria-haspopup="dialog"
        aria-keyshortcuts={SEARCH_KEYS}
        data-sound="tap"
        onClick={openPalette}
      >
        <Icon name="search" />
        <span>Search</span>
        <kbd aria-hidden="true">{hint}</kbd>
      </button>
      <ThemeSwitch />
      <Continue ask={askFor(path)} />
      <MeMenu />
    </header>
  );
}

/** Keeps the store's theme in step with the page, and follows the system while it is "system". */
function useThemeSync(): void {
  useEffect(() => {
    setThemeChoice(currentThemeChoice());
    return followSystemTheme(() => getUi().theme);
  }, []);
}

/** Dresses the page in the open brand (lib/brand-theme.ts): what was kept first, then its kit. */
function useBrandLook(): void {
  const ws = useWs();
  const kit = useKit().data;
  useEffect(() => {
    if (ws) wearKept(ws);
  }, [ws]);
  useEffect(() => {
    if (ws && kit) wearKit(ws, kit);
  }, [ws, kit]);
}

export function Shell({ children }: { children: ReactNode }): ReactElement {
  useThemeSync();
  useBrandLook();
  return (
    <Through>
      <div className="shell">
        <TopBar />
        {children}
        <DropOverlay />
        <Later />
      </div>
    </Through>
  );
}
