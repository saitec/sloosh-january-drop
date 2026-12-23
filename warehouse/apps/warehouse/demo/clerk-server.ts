// Demo mode only: stands in for @clerk/nextjs/server. Every page opens; the /api routes are
// never reached, because demo/backend.ts answers them in the browser.

import type { NextRequest } from "next/server";

type Handler = (auth: unknown, request: NextRequest) => unknown;
export const clerkMiddleware = (_handler: Handler) => () => undefined;
export const auth = async () => ({
  userId: null,
  orgId: null,
  orgRole: null,
  getToken: async () => null,
});
export const clerkClient = async () => {
  throw new Error("Demo mode has no Clerk.");
};
