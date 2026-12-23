/** /api/people: GET the brand's people (and, for owners, pending invites); POST an invite. */
import { peopleDeps } from "./clerk";
import { invitePerson, listPeople } from "./handlers";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function GET(request: Request): Promise<Response> {
  return listPeople(request, peopleDeps());
}

export function POST(request: Request): Promise<Response> {
  return invitePerson(request, peopleDeps());
}
