/** Liveness for the load balancer and uptime checks. Public (see proxy.ts). */
export const dynamic = "force-dynamic";

export function GET(): Response {
  return Response.json(
    { ok: true },
    { headers: { "cache-control": "no-store" } },
  );
}
