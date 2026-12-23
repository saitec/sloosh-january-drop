import "server-only";
import { z } from "zod";
import {
  BRAND_NAME_MAX,
  isStaffUser,
  primaryEmail,
  setupDoneOf,
  siteRole,
  type UserEmails,
} from "@/components/auth/logic";
import type { Me } from "@/lib/contract";
import { originAllowed, WORKSPACE_HEADER } from "@/lib/server/bff";
import { logFailure } from "@/lib/server/log";

// /api/me (who is signed in, their brands, the staff check) and /api/orgs (staff: set up a brand,
// finish set-up). Staff is decided here, from Clerk's Backend API, never from the browser.
// app/api/orgs/clerk.ts builds the real deps; tests pass fakes.

export interface OrgMembership {
  orgId: string;
  name: string;
  /** Clerk's role key, e.g. "org:admin". */
  role: string;
  publicMetadata: unknown;
  /** When Clerk made the org (ms since 1970) and who made it, for createOrg's retry check. */
  createdAt?: number;
  createdBy?: string | null;
}

/** Clerk, as these routes use it. */
export interface OrgsDirectory {
  user(userId: string): Promise<UserEmails>;
  memberships(userId: string): Promise<OrgMembership[]>;
  /** Deep-merges into the org's publicMetadata. */
  mergeOrgMetadata(
    orgId: string,
    publicMetadata: Record<string, unknown>,
  ): Promise<void>;
}

export interface OrgsSession {
  userId: string | null;
  orgId: string | null | undefined;
  getToken(): Promise<string | null>;
}

export interface OrgsDeps {
  session(): Promise<OrgsSession>;
  directory: OrgsDirectory;
  appOrigin: string | null;
  proBackendOrigin: string | null;
  fetch(url: string, init: RequestInit): Promise<Response>;
  /** The clock, for tests. */
  now?: () => number;
}

export const BODY_MAX = 4096;
export const CREATE_TIMEOUT_MS = 15_000;
/** How long a brand the caller made, with set-up not done, is reused by a retry of the same name. */
export const REUSE_WINDOW_MS = 30 * 60_000;
const NO_STORE = { "cache-control": "no-store" } as const;

class HttpError extends Error {
  readonly status: number;
  readonly code: string;
  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = "HttpError";
    this.status = status;
    this.code = code;
  }
}

const errorResponse = (e: HttpError): Response =>
  Response.json(
    { error: { code: e.code, message: e.message } },
    { status: e.status, headers: NO_STORE },
  );

const json = (data: unknown, status = 200): Response =>
  Response.json(data, { status, headers: NO_STORE });

/** Runs a handler; `route` names it in the log line for an unexpected error. */
async function run(
  route: string,
  fn: () => Promise<Response>,
): Promise<Response> {
  try {
    return await fn();
  } catch (e) {
    if (e instanceof HttpError) return errorResponse(e);
    if (e instanceof z.ZodError || e instanceof SyntaxError)
      return errorResponse(
        new HttpError(422, "invalid_input", "Check what you entered."),
      );
    logFailure(route, 502, e);
    return errorResponse(
      new HttpError(
        502,
        "upstream_unavailable",
        "We can’t reach Warehouse. Try again.",
      ),
    );
  }
}

const SIGN_IN = () =>
  new HttpError(401, "unauthorized", "Sign in to continue.");
const STAFF_ONLY = () =>
  new HttpError(403, "staff_only", "Only ShopOS staff can set up a brand.");
const DISABLED = () =>
  new HttpError(503, "site_disabled", "Warehouse is not configured.");

async function readBody<T extends z.ZodType>(
  request: Request,
  schema: T,
): Promise<z.output<T>> {
  const text = await request.text();
  if (text.length > BODY_MAX)
    throw new HttpError(413, "too_large", "That is too large.");
  return schema.parse(text ? JSON.parse(text) : {});
}

/** Writes: the site must be configured and the Origin must be this site. */
function checkWrite(request: Request, appOrigin: string | null): void {
  if (!appOrigin) throw DISABLED();
  if (!originAllowed(request.method, request.headers.get("origin"), appOrigin))
    throw new HttpError(
      403,
      "forbidden_origin",
      "Writes must come from this site.",
    );
}

const byName = (a: Me["orgs"][number], b: Me["orgs"][number]): number =>
  a.name.localeCompare(b.name, "en", { sensitivity: "base" }) ||
  a.id.localeCompare(b.id);

/** The Me answer from Clerk's records. Exported for tests. */
export function buildMe(
  userId: string,
  activeOrgId: string | null,
  user: UserEmails,
  memberships: readonly OrgMembership[],
): Me {
  const orgs = memberships
    .map((m) => ({
      id: m.orgId,
      name: m.name,
      role: siteRole(m.role),
      setupDone: setupDoneOf(m.publicMetadata),
    }))
    .sort(byName);
  return {
    userId,
    email: primaryEmail(user)?.emailAddress ?? null,
    isStaff: isStaffUser(user),
    activeOrgId,
    orgs,
  };
}

/** GET /api/me. */
export function getMe(_request: Request, deps: OrgsDeps): Promise<Response> {
  return run("GET /api/me", async () => {
    const s = await deps.session();
    if (!s.userId) throw SIGN_IN();
    const [user, memberships] = await Promise.all([
      deps.directory.user(s.userId),
      deps.directory.memberships(s.userId),
    ]);
    return json(buildMe(s.userId, s.orgId ?? null, user, memberships));
  });
}

export const CreateOrgInput = z.strictObject({
  name: z.string().trim().min(1).max(BRAND_NAME_MAX),
});

const ProWorkspace = z.object({ id: z.string().min(1), name: z.string() });

/** pro-backend's answer to POST /workspaces, as the site's error. */
function createFailure(status: number): HttpError {
  if (status === 409)
    return new HttpError(
      409,
      "org_limit",
      "You’ve set up as many brands as your account allows. Ask ShopOS to raise the limit.",
    );
  // 402 FEATURE_NOT_ALLOWED. Not passed on as 402: the site reads 402 as "add credits".
  if (status === 402)
    return new HttpError(
      403,
      "brand_limit",
      "Your account can’t set up brands yet. Ask ShopOS to turn this on.",
    );
  if (status === 422 || status === 400)
    return new HttpError(400, "invalid_input", "Check the brand name.");
  if (status === 401) return SIGN_IN();
  return new HttpError(
    502,
    "create_failed",
    "We couldn’t set up the brand. Try again.",
  );
}

async function markSetup(
  deps: OrgsDeps,
  orgId: string,
  flags: Record<string, boolean>,
): Promise<void> {
  const meta = { warehouse: flags };
  try {
    await deps.directory.mergeOrgMetadata(orgId, meta);
  } catch {
    // One quick retry: a blip here should not fail a brand pro-backend already made.
    await deps.directory.mergeOrgMetadata(orgId, meta);
  }
}

const ProvenDone = z.object({
  warehouse: z.object({ setupDone: z.literal(true) }),
});

const sameName = (a: string, b: string): boolean =>
  a.trim().toLowerCase() === b.trim().toLowerCase();

/**
 * The brand this caller made in the last REUSE_WINDOW_MS under this name, set-up not done, newest
 * first. pro-backend makes a new org on every POST, so a retry after a timeout or enable_failed
 * finishes this one instead of making a second.
 */
export function unfinishedBrand(
  memberships: readonly OrgMembership[],
  userId: string,
  name: string,
  now: number,
): OrgMembership | null {
  const fresh = memberships.filter(
    (m) =>
      m.createdBy === userId &&
      m.createdAt !== undefined &&
      now - m.createdAt < REUSE_WINDOW_MS &&
      siteRole(m.role) === "owner" &&
      sameName(m.name, name) &&
      // Not setupDoneOf: a brand whose metadata write failed has no record and is reused too.
      !ProvenDone.safeParse(m.publicMetadata).success,
  );
  return (
    fresh.sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0))[0] ?? null
  );
}

const ROUTE_CREATE = "POST /api/orgs";

const isTimeout = (e: unknown): boolean =>
  e instanceof DOMException &&
  (e.name === "TimeoutError" || e.name === "AbortError");

/** pro-backend's POST /workspaces; answers the new org. */
async function proCreate(
  deps: OrgsDeps,
  pro: string,
  token: string,
  name: string,
): Promise<{ id: string; name: string }> {
  const url = `${pro}/workspaces?name=${encodeURIComponent(name)}&app=sloosh`;
  let res: Response;
  try {
    res = await deps.fetch(url, {
      method: "POST",
      headers: { authorization: `Bearer ${token}` },
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(CREATE_TIMEOUT_MS),
    });
  } catch (e) {
    if (!isTimeout(e)) {
      logFailure(ROUTE_CREATE, 502, e);
      throw createFailure(502);
    }
    logFailure(ROUTE_CREATE, 504, e);
    // pro-backend may still make the org. A retry after it finishes reuses it (unfinishedBrand).
    throw new HttpError(
      504,
      "create_failed",
      "Setting up the brand is taking a while. Wait a minute, then try again.",
    );
  }
  if (!res.ok) throw createFailure(res.status);
  const made = ProWorkspace.safeParse(await res.json().catch(() => null));
  if (!made.success) throw createFailure(502);
  return made.data;
}

/**
 * POST /api/orgs `{ name }`, staff only: pro-backend makes the Clerk org (the caller becomes its
 * admin), then it is marked as still to set up. A brand the caller just made under this name,
 * with set-up not done, is reused instead. Answers 201 `{ id, name }`.
 */
export function createOrg(request: Request, deps: OrgsDeps): Promise<Response> {
  return run(ROUTE_CREATE, async () => {
    checkWrite(request, deps.appOrigin);
    const pro = deps.proBackendOrigin;
    if (!pro) throw DISABLED();
    const s = await deps.session();
    if (!s.userId) throw SIGN_IN();
    if (!isStaffUser(await deps.directory.user(s.userId))) throw STAFF_ONLY();
    const input = await readBody(request, CreateOrgInput);
    const token = await s.getToken();
    if (!token) throw SIGN_IN();
    const known = unfinishedBrand(
      await deps.directory.memberships(s.userId),
      s.userId,
      input.name,
      (deps.now ?? Date.now)(),
    );
    const made = known
      ? { id: known.orgId, name: known.name }
      : await proCreate(deps, pro, token, input.name);
    try {
      // Nothing reads `enabled` now. It stays so a rollback to the release that did still opens
      // the brands made since.
      await markSetup(deps, made.id, { enabled: true, setupDone: false });
    } catch (e) {
      logFailure(ROUTE_CREATE, 502, e);
      throw new HttpError(
        502,
        "enable_failed",
        "We made the brand but couldn’t start its set-up. Try again.",
      );
    }
    return json({ id: made.id, name: made.name }, 201);
  });
}

export const FinishSetupInput = z.strictObject({ setupDone: z.literal(true) });

/** PATCH /api/orgs `{ setupDone: true }`, staff only, for the session's brand. */
export function finishSetup(
  request: Request,
  deps: OrgsDeps,
): Promise<Response> {
  return run("PATCH /api/orgs", async () => {
    checkWrite(request, deps.appOrigin);
    const s = await deps.session();
    if (!s.userId) throw SIGN_IN();
    if (!s.orgId)
      throw new HttpError(403, "workspace_required", "Open a brand first.");
    if (request.headers.get(WORKSPACE_HEADER) !== s.orgId)
      throw new HttpError(
        409,
        "workspace_changed",
        "The brand changed. Reload to continue.",
      );
    const [user, memberships] = await Promise.all([
      deps.directory.user(s.userId),
      deps.directory.memberships(s.userId),
    ]);
    if (!isStaffUser(user)) throw STAFF_ONLY();
    await readBody(request, FinishSetupInput);
    const org = memberships.find((m) => m.orgId === s.orgId);
    if (!org)
      throw new HttpError(403, "workspace_required", "Open a brand first.");
    await markSetup(deps, org.orgId, { setupDone: true });
    return json({ ok: true });
  });
}
