"use client";

import { useEffect } from "react";
import { useAuth } from "@clerk/nextjs";
import { syncOnce } from "./client";

/** POST /api/sync once per Clerk session, from whichever signed-in page opens first. */
export function useSyncOnce(): void {
  const { sessionId } = useAuth({ treatPendingAsSignedOut: false });
  useEffect(() => {
    if (sessionId) void syncOnce(sessionId);
  }, [sessionId]);
}
