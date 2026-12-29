"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useAuth } from "@clerk/nextjs";
import { usePathname } from "next/navigation";
import { QueryClientProvider, useQueryClient } from "@tanstack/react-query";
import { forgetUser, makeQueryClient, userChanged, useWs } from "@/lib/hooks";
import { forgetBrands } from "@/lib/brand-theme";
import { useGlobalKeys } from "@/lib/keyboard";

/** Sign-in, sign-up and set-up have no search palette. */
export const NO_PALETTE = ["/signin", "/sign-up", "/setup"] as const;

export const paletteAllowed = (path: string): boolean =>
  !NO_PALETTE.some((p) => path === p || path.startsWith(`${p}/`));

/** The page's keys, menu dismissal and picture retry. "/" and Cmd-K open search once a brand is open. */
function GlobalKeys(): null {
  const path = usePathname();
  const ws = useWs();
  useGlobalKeys(ws !== null && paletteAllowed(path));
  return null;
}

/**
 * Sign-out and a new sign-in keep the tab, and with it the QueryClient: drop what the last person
 * saw when Clerk's user changes.
 */
function ForgetOnUserChange(): null {
  const { userId } = useAuth({ treatPendingAsSignedOut: false });
  const qc = useQueryClient();
  const last = useRef<string | null | undefined>(undefined);
  useEffect(() => {
    if (userId === undefined) return;
    if (userChanged(last.current, userId)) {
      forgetUser(qc);
      forgetBrands();
    }
    last.current = userId;
  }, [userId, qc]);
  return null;
}

/**
 * Client state for every page, set-up included: one QueryClient per tab (lib/hooks.ts) and the
 * page's keys (lib/keyboard.ts). The root layout mounts it once, inside ClerkProvider.
 */
export function Providers({ children }: { children: ReactNode }) {
  const [client] = useState(makeQueryClient);
  return (
    <QueryClientProvider client={client}>
      <ForgetOnUserChange />
      <GlobalKeys />
      {children}
    </QueryClientProvider>
  );
}
