/**
 * /api/people/<path>: PATCH members/:userId {role}, DELETE members/:userId, DELETE invites/:id,
 * POST invites/:id/resend {role?}, PATCH brand {name}. Anything else is 404.
 */
import { peopleDeps } from "../clerk";
import { peoplePath } from "../handlers";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface Ctx {
  params: Promise<{ path?: string[] }>;
}

async function handle(request: Request, ctx: Ctx): Promise<Response> {
  const { path } = await ctx.params;
  return peoplePath(request, path, peopleDeps());
}

export const GET = handle;
export const POST = handle;
export const PATCH = handle;
export const DELETE = handle;
