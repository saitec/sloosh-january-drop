import { z } from "zod";
import { callJson, isApiError, syncUser } from "@/lib/api";
import { userError } from "@/lib/errors";

// Calls to the BFF's /api/orgs (app/api/orgs/route.ts) for the staff screens.

const BrandMadeSchema = z.object({ id: z.string().min(1), name: z.string() });
export type BrandMade = z.infer<typeof BrandMadeSchema>;

/** POST /api/orgs: staff set up a brand. The caller becomes its admin. */
export const createBrand = (name: string): Promise<BrandMade> =>
  callJson("/api/orgs", BrandMadeSchema, {
    method: "POST",
    body: { name: name.trim() },
  });

const FinishedSchema = z.object({ ok: z.literal(true) });

/** PATCH /api/orgs: staff mark set-up done for the active brand `ws`. */
export async function finishSetup(ws: string): Promise<void> {
  await callJson("/api/orgs", FinishedSchema, {
    method: "PATCH",
    body: { setupDone: true },
    workspaceId: ws,
  });
}

/** The /api/orgs refusals whose own sentence is the one to show. */
const OWN_TEXT: ReadonlySet<string> = new Set([
  "staff_only",
  "org_limit",
  "brand_limit",
  "create_failed",
  "enable_failed",
]);

/** What the user sees when /api/orgs fails. Any other error goes through userError. */
export function orgErrorText(e: unknown): string {
  if (isApiError(e) && OWN_TEXT.has(e.code) && e.message) return e.message;
  return userError(e).text;
}

// ---- POST /api/sync, once per Clerk session ----

const syncs = new Map<string, Promise<void>>();

/**
 * Makes sure pro-backend has the user (POST /api/sync), once per session. Staff "Set up a brand"
 * waits for it, since pro-backend makes the brand for that user. A failure is forgotten, so the
 * next call tries again.
 */
export function syncOnce(sessionId: string): Promise<void> {
  const known = syncs.get(sessionId);
  if (known) return known;
  const run = syncUser().catch(() => {
    syncs.delete(sessionId);
  });
  syncs.set(sessionId, run);
  return run;
}
