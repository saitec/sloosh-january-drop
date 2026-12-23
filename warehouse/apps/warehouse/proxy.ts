import { clerkMiddleware } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

/** Signed-out routes, in Clerk's route-matcher form. Everything else signs in. */
export const PUBLIC_ROUTES = ["/signin(.*)", "/sign-up(.*)", "/api/health"];

const PUBLIC_PATTERNS = PUBLIC_ROUTES.map(
  (r) => new RegExp(`^${r.replace("(.*)", ".*")}/?$`),
);

/** True when `pathname` is open without a session. Pure, for tests. */
export function isPublicPath(pathname: string): boolean {
  return PUBLIC_PATTERNS.some((re) => re.test(pathname));
}

/** Clerk's invite params: an invite link keeps them through every redirect. */
const TICKET_PARAMS = ["__clerk_ticket", "__clerk_status"] as const;

/**
 * Where a signed-out page load goes: /signin, with the invite params and the
 * page it asked for (`redirect_url`, a same-site path) kept.
 */
export function signInRedirect(requested: URL): URL {
  const to = new URL("/signin", requested.origin);
  for (const k of TICKET_PARAMS) {
    const v = requested.searchParams.get(k);
    if (v) to.searchParams.set(k, v);
  }
  const back = new URL(requested.href);
  for (const k of TICKET_PARAMS) back.searchParams.delete(k);
  const path = back.pathname + back.search;
  if (path !== "/") to.searchParams.set("redirect_url", path);
  return to;
}

export function unauthorizedJson(): NextResponse {
  return NextResponse.json(
    { error: { code: "unauthorized", message: "Sign in to continue." } },
    { status: 401 },
  );
}

export default clerkMiddleware(async (auth, request) => {
  const { pathname } = request.nextUrl;
  if (isPublicPath(pathname)) return undefined;
  // A pending session (signed in, no org active yet) is exactly the state an
  // invitee returns in; admit it so the org picker can run.
  const { userId } = await auth({ treatPendingAsSignedOut: false });
  if (userId) return undefined;
  if (pathname.startsWith("/api/") || pathname === "/api")
    return unauthorizedJson();
  return NextResponse.redirect(signInRedirect(request.nextUrl));
});

export const config = {
  matcher: [
    // Everything except Next internals and any path that ENDS in a file
    // extension (public/ files would otherwise redirect to /signin).
    "/((?!_next/|[^?]*\\.(?:svg|png|webp|jpe?g|gif|ico|avif|mp4|webm|mp3|woff2?|ttf|css|js|json|txt|xml|webmanifest|zip|wasm)$).*)",
    "/(api|trpc)(.*)",
  ],
};
