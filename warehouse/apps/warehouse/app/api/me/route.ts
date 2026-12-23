/** /api/me: who is signed in, their brands and whether they are ShopOS staff. */
import { orgsDeps } from "@/app/api/orgs/clerk";
import { getMe } from "@/app/api/orgs/handlers";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function GET(request: Request): Promise<Response> {
  return getMe(request, orgsDeps());
}
