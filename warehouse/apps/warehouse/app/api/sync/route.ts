/** Creates or refreshes the signed-in user in pro-backend (`/auth/sync?app=sloosh`). */
import { auth } from "@clerk/nextjs/server";
import { serverOrigin } from "@/lib/server/env";
import { errorJson, originAllowed } from "@/lib/server/bff";
import { logFailure } from "@/lib/server/log";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const SYNC_TIMEOUT_MS = 5000;

export async function POST(request: Request): Promise<Response> {
  const { userId, getToken } = await auth({ treatPendingAsSignedOut: false });
  if (!userId) return errorJson(401, "unauthorized", "Sign in to continue.");
  const origin = serverOrigin("PRO_BACKEND_URL");
  const appOrigin = serverOrigin("NEXT_PUBLIC_APP_URL");
  if (!origin || !appOrigin)
    return errorJson(503, "site_disabled", "Warehouse is not configured.");
  // As every other write here: only this site's own pages may post.
  if (!originAllowed("POST", request.headers.get("origin"), appOrigin))
    return errorJson(
      403,
      "forbidden_origin",
      "Writes must come from this site.",
    );
  const token = await getToken();
  if (!token) return errorJson(401, "unauthorized", "Sign in to continue.");
  try {
    const res = await fetch(`${origin}/auth/sync?app=sloosh`, {
      method: "POST",
      headers: { authorization: `Bearer ${token}` },
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(SYNC_TIMEOUT_MS),
    });
    if (!res.ok)
      return errorJson(
        502,
        "sync_failed",
        "We couldn’t finish signing you in. Try again.",
      );
    return Response.json(
      { ok: true },
      { headers: { "cache-control": "no-store" } },
    );
  } catch (e) {
    logFailure("POST /api/sync", 502, e);
    return errorJson(
      502,
      "sync_failed",
      "We couldn’t finish signing you in. Try again.",
    );
  }
}
