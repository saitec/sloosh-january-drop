"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";

/** What Clerk's finalize hands its navigate callback; only decorateUrl is used. */
export interface FinalizeNavigateArgs {
  decorateUrl: (url: string) => string;
}

export type FinalizeNavigate = (args: FinalizeNavigateArgs) => void;

/**
 * The navigate callback for Clerk's `finalize()`: it goes to `dest` once the session is active.
 * decorateUrl can return an absolute URL (Safari tracking prevention); that one needs a full load.
 * A pending session (no brand chosen yet) is fine: OrgGate picks the brand on the next page.
 */
export function useFinalizeTo(): (dest: string) => FinalizeNavigate {
  const router = useRouter();
  return useCallback(
    (dest: string) =>
      ({ decorateUrl }: FinalizeNavigateArgs) => {
        const url = decorateUrl(dest);
        if (/^https?:\/\//i.test(url)) window.location.assign(url);
        else router.push(url);
      },
    [router],
  );
}
