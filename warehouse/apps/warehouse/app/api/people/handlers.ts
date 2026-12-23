import "server-only";
import { z } from "zod";
import {
  BrandInputSchema,
  InviteInputSchema,
  ResendInputSchema,
  RoleInputSchema,
  type Invited,
  type People,
  type Person,
} from "@/components/settings/contract";
import { SEATS_TEXT } from "@/lib/errors";
import { originAllowed, WORKSPACE_HEADER } from "@/lib/server/bff";
import { logFailure } from "@/lib/server/log";
import {
  canEditRow,
  clerkRoleFor,
  isAdminTier,
  normalEmail,
  OWNER_ONLY,
  refuseManage,
  refuseRemoval,
  refuseRoleChange,
  refuseTarget,
  siteRoleOf,
  type Refusal,
} from "./rules";

// /api/people and /api/people/<path>: Settings > People and the brand name. The org comes only
// from the session (auth().orgId); the caller's role is read fresh from Clerk on every call.
// Invites go through pro-backend (seat limit, redirect=warehouse); the rest through Clerk.

export interface Member {
  userId: string;
  role: string;
  firstName: string | null;
  lastName: string | null;
  email: string;
}

export interface Invite {
  id: string;
  email: string;
  role: string;
}

/** Clerk, as the routes use it. app/api/people/clerk.ts is the real one. */
export interface Directory {
  members(orgId: string): Promise<Member[]>;
  /** Pending invitations only. */
  invites(orgId: string): Promise<Invite[]>;
  setRole(orgId: string, userId: string, role: string): Promise<void>;
  removeMember(orgId: string, userId: string): Promise<void>;
  revokeInvite(
    orgId: string,
    inviteId: string,
    byUserId: string,
  ): Promise<void>;
  renameOrg(orgId: string, name: string): Promise<string>;
}

export interface PeopleSession {
  userId: string | null;
  orgId: string | null | undefined;
  getToken(): Promise<string | null>;
}

export interface PeopleDeps {
  session(): Promise<PeopleSession>;
  directory: Directory;
  appOrigin: string | null;
  proBackendOrigin: string | null;
  fetch(url: string, init: RequestInit): Promise<Response>;
}

export const BODY_MAX = 4096;
export const INVITE_TIMEOUT_MS = 10_000;
const ID_RE = /^[A-Za-z0-9_-]{1,200}$/;
const NO_STORE = { "cache-control": "no-store" } as const;

class HttpError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details: Record<string, unknown> | undefined;
  constructor(
    status: number,
    code: string,
    message: string,
    details?: Record<string, unknown>,
  ) {
    super(message);
    this.name = "HttpError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

const refused = (r: Refusal): HttpError =>
  new HttpError(r.status, r.code, r.message);

function errorResponse(e: HttpError): Response {
  const error: Record<string, unknown> = { code: e.code, message: e.message };
  if (e.details) error["details"] = e.details;
  return Response.json({ error }, { status: e.status, headers: NO_STORE });
}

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

interface Ctx {
  userId: string;
  orgId: string;
  getToken(): Promise<string | null>;
  members: Member[];
  callerRole: string | null;
}

/** Origin (writes), session, brand header, then the caller's role read fresh from Clerk. */
async function context(request: Request, deps: PeopleDeps): Promise<Ctx> {
  if (!deps.appOrigin)
    throw new HttpError(503, "site_disabled", "Warehouse is not configured.");
  if (
    !originAllowed(
      request.method,
      request.headers.get("origin"),
      deps.appOrigin,
    )
  )
    throw new HttpError(
      403,
      "forbidden_origin",
      "Writes must come from this site.",
    );
  const s = await deps.session();
  if (!s.userId)
    throw new HttpError(401, "unauthorized", "Sign in to continue.");
  if (!s.orgId)
    throw new HttpError(403, "workspace_required", "Open a brand first.");
  if (request.headers.get(WORKSPACE_HEADER) !== s.orgId)
    throw new HttpError(
      409,
      "workspace_changed",
      "The brand changed. Reload to continue.",
    );
  const members = await deps.directory.members(s.orgId);
  const me = members.find((m) => m.userId === s.userId);
  return {
    userId: s.userId,
    orgId: s.orgId,
    getToken: () => s.getToken(),
    members,
    callerRole: me ? me.role : null,
  };
}

async function readBody<T extends z.ZodType>(
  request: Request,
  schema: T,
): Promise<z.output<T>> {
  const text = await request.text();
  if (text.length > BODY_MAX)
    throw new HttpError(413, "too_large", "That is too large.");
  return schema.parse(text ? JSON.parse(text) : {});
}

/** The caller's Clerk role, or 403 owner_only unless they are an owner on the site. */
function manage(ctx: Ctx): string {
  if (ctx.callerRole === null || refuseManage(ctx.callerRole))
    throw refused(OWNER_ONLY);
  return ctx.callerRole;
}

const fullName = (m: Member): string | null => {
  const n = [m.firstName, m.lastName]
    .filter((p): p is string => !!p && p.trim() !== "")
    .join(" ")
    .trim();
  return n || null;
};

const tierRank = (p: Person): number =>
  p.kind === "invite" ? 2 : p.role === "owner" ? 0 : 1;

/** Owners, then people who can edit, then invites; each by name or email. */
export function sortPeople(people: readonly Person[]): Person[] {
  return [...people].sort(
    (a, b) =>
      tierRank(a) - tierRank(b) ||
      (a.name ?? a.email).localeCompare(b.name ?? b.email, "en", {
        sensitivity: "base",
      }),
  );
}

// ---- pro-backend invite ----

const ProInvited = z.object({
  id: z.string().min(1),
  email: z.string(),
  role: z.string(),
});
const ProDetail = z.object({
  detail: z.object({
    code: z.string(),
    message: z.string().optional(),
    seats: z.number().optional(),
    members: z.number().optional(),
    pending_invitations: z.number().optional(),
  }),
});
// pro-backend refuses an invite with 402 when the brand cannot add people: ENTITLEMENT_EXCEEDED
// (no Pro plan and no comp seats) or SUBSCRIPTION_NOT_ACTIVE (the plan is past due or not active).
// For the person inviting, that is the same as a full brand: ShopOS has to sort out the seats.
const NO_SEAT_CODES: ReadonlySet<string> = new Set([
  "SUBSCRIPTION_NOT_ACTIVE",
  "ENTITLEMENT_EXCEEDED",
]);

async function proError(res: Response): Promise<HttpError> {
  const body: unknown = await res.json().catch(() => null);
  const d = ProDetail.safeParse(body);
  if (d.success && d.data.detail.code === "SEAT_LIMIT_REACHED") {
    const { seats, members, pending_invitations } = d.data.detail;
    return new HttpError(409, "SEAT_LIMIT_REACHED", SEATS_TEXT, {
      seats,
      members,
      pendingInvitations: pending_invitations,
    });
  }
  if (
    res.status === 402 ||
    (d.success && NO_SEAT_CODES.has(d.data.detail.code))
  )
    return new HttpError(409, "SEAT_LIMIT_REACHED", SEATS_TEXT);
  switch (res.status) {
    case 401:
      return new HttpError(401, "unauthorized", "Sign in to continue.");
    case 403:
      return refused(OWNER_ONLY);
    case 422:
      return new HttpError(422, "invalid_input", "Check the email.");
    case 503:
      return new HttpError(
        503,
        "site_disabled",
        "Invites are not set up here yet.",
      );
    default:
      return new HttpError(
        502,
        "upstream_unavailable",
        "We can’t reach Warehouse. Try again.",
      );
  }
}

async function proInvite(
  deps: PeopleDeps,
  ctx: Ctx,
  email: string,
  clerkRole: string,
): Promise<Invited> {
  if (!deps.proBackendOrigin)
    throw new HttpError(503, "site_disabled", "Warehouse is not configured.");
  const token = await ctx.getToken();
  if (!token) throw new HttpError(401, "unauthorized", "Sign in to continue.");
  const q = new URLSearchParams({
    email,
    role: clerkRole,
    redirect: "warehouse",
  });
  let res: Response;
  try {
    res = await deps.fetch(
      `${deps.proBackendOrigin}/workspaces/${encodeURIComponent(ctx.orgId)}/invite?${q.toString()}`,
      {
        method: "POST",
        headers: { authorization: `Bearer ${token}` },
        cache: "no-store",
        redirect: "error",
        signal: AbortSignal.timeout(INVITE_TIMEOUT_MS),
      },
    );
  } catch (e) {
    const timedOut = e instanceof DOMException && e.name === "TimeoutError";
    logFailure("pro-backend invite", timedOut ? 504 : 502, e);
    throw timedOut
      ? new HttpError(
          504,
          "upstream_timeout",
          "Warehouse took too long. Try again.",
        )
      : new HttpError(
          502,
          "upstream_unavailable",
          "We can’t reach Warehouse. Try again.",
        );
  }
  if (!res.ok) throw await proError(res);
  const out = ProInvited.safeParse(await res.json().catch(() => null));
  if (!out.success)
    throw new HttpError(
      502,
      "upstream_unavailable",
      "We can’t reach Warehouse. Try again.",
    );
  return {
    id: out.data.id,
    email: normalEmail(out.data.email),
    role: siteRoleOf(out.data.role),
  };
}

// ---- handlers ----

/** GET /api/people: everyone in the brand may look; only owners see pending invites. */
export function listPeople(
  request: Request,
  deps: PeopleDeps,
): Promise<Response> {
  return run("GET /api/people", async () => {
    const ctx = await context(request, deps);
    if (ctx.callerRole === null)
      throw new HttpError(
        403,
        "workspace_access_denied",
        "You are not in this brand.",
      );
    const canManage = isAdminTier(ctx.callerRole);
    const invites = canManage ? await deps.directory.invites(ctx.orgId) : [];
    const people: Person[] = [
      ...ctx.members.map(
        (m): Person => ({
          id: m.userId,
          kind: "member",
          name: fullName(m),
          email: normalEmail(m.email),
          role: siteRoleOf(m.role),
          you: m.userId === ctx.userId,
          canEdit: canEditRow(ctx.callerRole, m.role, m.userId === ctx.userId),
        }),
      ),
      ...invites.map(
        (i): Person => ({
          id: i.id,
          kind: "invite",
          name: null,
          email: normalEmail(i.email),
          role: siteRoleOf(i.role),
          you: false,
          canEdit: canEditRow(ctx.callerRole, i.role, false),
        }),
      ),
    ];
    const body: People = {
      viewer: {
        userId: ctx.userId,
        role: siteRoleOf(ctx.callerRole),
        canManage,
      },
      people: sortPeople(people),
    };
    return json(body);
  });
}

function refuseDuplicate(
  email: string,
  members: readonly Member[],
  invites: readonly Invite[],
): void {
  if (
    members.some((m) => normalEmail(m.email) === email) ||
    invites.some((i) => normalEmail(i.email) === email)
  )
    throw new HttpError(422, "invalid_input", "They’re already here.");
}

/** POST /api/people {email, role}: invite through pro-backend (seat limit, redirect=warehouse). */
export function invitePerson(
  request: Request,
  deps: PeopleDeps,
): Promise<Response> {
  return run("POST /api/people", async () => {
    const ctx = await context(request, deps);
    manage(ctx);
    const input = await readBody(request, InviteInputSchema);
    const email = normalEmail(input.email);
    // Clerk refuses a duplicate with an error pro-backend turns into a bare 500, so check first.
    refuseDuplicate(
      email,
      ctx.members,
      await deps.directory.invites(ctx.orgId),
    );
    return json(
      await proInvite(deps, ctx, email, clerkRoleFor(input.role)),
      201,
    );
  });
}

function safeId(id: string | undefined): string {
  if (!id || !ID_RE.test(id))
    throw new HttpError(404, "not_found", "That is not here any more.");
  return id;
}

function findMember(ctx: Ctx, userId: string): Member {
  const m = ctx.members.find((x) => x.userId === userId);
  if (!m) throw new HttpError(404, "not_found", "That is not here any more.");
  return m;
}

async function findInvite(
  deps: PeopleDeps,
  ctx: Ctx,
  inviteId: string,
): Promise<Invite> {
  const invite = (await deps.directory.invites(ctx.orgId)).find(
    (i) => i.id === inviteId,
  );
  if (!invite)
    throw new HttpError(404, "not_found", "That is not here any more.");
  return invite;
}

async function changeRole(
  request: Request,
  deps: PeopleDeps,
  userId: string,
): Promise<Response> {
  const ctx = await context(request, deps);
  manage(ctx);
  const { role } = await readBody(request, RoleInputSchema);
  const target = findMember(ctx, userId);
  const next = clerkRoleFor(role);
  const r = refuseRoleChange(ctx.members, ctx.callerRole, target, next);
  if (r) throw refused(r);
  // "Owner" on an org:owner stays org:owner; never lower it to org:admin.
  if (siteRoleOf(target.role) === role) return json({ id: userId, role });
  await deps.directory.setRole(ctx.orgId, userId, next);
  return json({ id: userId, role });
}

async function removeMember(
  request: Request,
  deps: PeopleDeps,
  userId: string,
): Promise<Response> {
  const ctx = await context(request, deps);
  manage(ctx);
  const r = refuseRemoval(ctx.members, ctx.callerRole, findMember(ctx, userId));
  if (r) throw refused(r);
  await deps.directory.removeMember(ctx.orgId, userId);
  return new Response(null, { status: 204, headers: NO_STORE });
}

async function cancelInvite(
  request: Request,
  deps: PeopleDeps,
  inviteId: string,
): Promise<Response> {
  const ctx = await context(request, deps);
  const caller = manage(ctx);
  const invite = await findInvite(deps, ctx, inviteId);
  const r = refuseTarget(caller, invite.role);
  if (r) throw refused(r);
  await deps.directory.revokeInvite(ctx.orgId, inviteId, ctx.userId);
  return new Response(null, { status: 204, headers: NO_STORE });
}

/**
 * Clerk cannot resend an invitation, so "Send the invite again" (and a role change on an invite)
 * cancels it and invites the same email again. If the new invite fails, the old one is gone.
 */
async function resendInvite(
  request: Request,
  deps: PeopleDeps,
  inviteId: string,
): Promise<Response> {
  const ctx = await context(request, deps);
  const caller = manage(ctx);
  const { role } = await readBody(request, ResendInputSchema);
  const invite = await findInvite(deps, ctx, inviteId);
  const r = refuseTarget(caller, invite.role);
  if (r) throw refused(r);
  await deps.directory.revokeInvite(ctx.orgId, inviteId, ctx.userId);
  const next = role === undefined ? invite.role : clerkRoleFor(role);
  return json(await proInvite(deps, ctx, normalEmail(invite.email), next), 201);
}

async function renameBrand(
  request: Request,
  deps: PeopleDeps,
): Promise<Response> {
  const ctx = await context(request, deps);
  manage(ctx);
  const { name } = await readBody(request, BrandInputSchema);
  return json({ name: await deps.directory.renameOrg(ctx.orgId, name) });
}

/**
 * /api/people/<path>:
 * PATCH members/:userId {role}, DELETE members/:userId, DELETE invites/:id,
 * POST invites/:id/resend {role?}, PATCH brand {name}.
 */
export function peoplePath(
  request: Request,
  path: readonly string[] | undefined,
  deps: PeopleDeps,
): Promise<Response> {
  return run(`${request.method.toUpperCase()} /api/people/*`, async () => {
    const method = request.method.toUpperCase();
    const p = path ?? [];
    const [a, b, c] = p;
    if (p.length === 2 && a === "members" && method === "PATCH")
      return changeRole(request, deps, safeId(b));
    if (p.length === 2 && a === "members" && method === "DELETE")
      return removeMember(request, deps, safeId(b));
    if (p.length === 2 && a === "invites" && method === "DELETE")
      return cancelInvite(request, deps, safeId(b));
    if (
      p.length === 3 &&
      a === "invites" &&
      c === "resend" &&
      method === "POST"
    )
      return resendInvite(request, deps, safeId(b));
    if (p.length === 1 && a === "brand" && method === "PATCH")
      return renameBrand(request, deps);
    throw new HttpError(404, "not_found", "That is not here.");
  });
}
