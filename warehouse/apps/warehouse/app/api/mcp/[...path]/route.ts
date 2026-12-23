/**
 * /api/mcp/<path> -> ${SPACELAB_MCP_SLOOSH_CONTROL_ORIGIN}/control/<path>: Settings > Apps.
 * GET|PUT policy, GET connections, DELETE connections/:id, POST connections/:id/reauthorize.
 */
import { auth } from "@clerk/nextjs/server";
import { controlRoute, strictOrigin } from "@/lib/server/control-proxy";
import { serverOrigin } from "@/lib/server/env";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface Ctx {
  params: Promise<{ path?: string[] }>;
}

const route = controlRoute({
  appOrigin: () => serverOrigin("NEXT_PUBLIC_APP_URL"),
  controlOrigin: () =>
    strictOrigin(serverOrigin("SPACELAB_MCP_SLOOSH_CONTROL_ORIGIN")),
  readSession: async () => {
    const a = await auth({ treatPendingAsSignedOut: false });
    return {
      userId: a.userId,
      sessionId: a.sessionId,
      orgId: a.orgId,
      getToken: () => a.getToken(),
    };
  },
  request: (input, init) => fetch(input, init),
});

async function handle(request: Request, ctx: Ctx): Promise<Response> {
  const { path } = await ctx.params;
  return route(request, path);
}

export const GET = handle;
export const POST = handle;
export const PUT = handle;
export const DELETE = handle;
