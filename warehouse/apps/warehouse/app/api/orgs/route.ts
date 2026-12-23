/** /api/orgs: POST, staff set up a brand; PATCH `{ setupDone: true }`, staff finish set-up. */
import { orgsDeps } from "./clerk";
import { createOrg, finishSetup } from "./handlers";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function POST(request: Request): Promise<Response> {
  return createOrg(request, orgsDeps());
}

export function PATCH(request: Request): Promise<Response> {
  return finishSetup(request, orgsDeps());
}
