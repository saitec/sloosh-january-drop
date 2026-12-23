/** /api/wh/<path> -> ${MEMORY_API_ORIGIN}/memory/site/v1/<path>, with the Clerk session as Bearer. */
import { auth } from "@clerk/nextjs/server";
import { proxyWh, type BffSession } from "@/lib/server/bff";
import { serverOrigin } from "@/lib/server/env";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface Ctx {
  params: Promise<{ path?: string[] }>;
}

async function session(): Promise<BffSession> {
  const a = await auth({ treatPendingAsSignedOut: false });
  return { userId: a.userId, orgId: a.orgId, getToken: () => a.getToken() };
}

async function handle(request: Request, ctx: Ctx): Promise<Response> {
  const { path } = await ctx.params;
  return proxyWh(request, path, {
    session,
    memoryOrigin: serverOrigin("MEMORY_API_ORIGIN"),
    appOrigin: serverOrigin("NEXT_PUBLIC_APP_URL"),
    fetch,
  });
}

export const GET = handle;
export const POST = handle;
export const PATCH = handle;
export const DELETE = handle;
