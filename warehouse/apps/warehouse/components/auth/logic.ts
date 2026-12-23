import type { Me, SiteRole } from "@/lib/contract";

// The pure rules behind sign-in, the brand pick and staff checks. No React, no Clerk: the server
// routes (app/api/me, app/api/orgs) and the client gate both use these.

/** Staff are people whose verified primary email is exactly on this domain. */
export const STAFF_DOMAIN = "@shopos.ai";
/** Where staff set up a new brand. */
export const NEW_BRAND_PATH = "/setup/new";
export const SETUP_START_PATH = "/setup/brand";
export const BRAND_NAME_MAX = 100;

/** One email on a Clerk user, reduced to what the staff check needs. */
export interface EmailRecord {
  id: string;
  emailAddress: string;
  verified: boolean;
}

export interface UserEmails {
  primaryEmailAddressId: string | null;
  emailAddresses: readonly EmailRecord[];
}

export function primaryEmail(u: UserEmails): EmailRecord | null {
  if (!u.primaryEmailAddressId) return null;
  return u.emailAddresses.find((e) => e.id === u.primaryEmailAddressId) ?? null;
}

/** True only for a verified primary email that ends exactly in "@shopos.ai". */
export function isStaffUser(u: UserEmails): boolean {
  const e = primaryEmail(u);
  if (!e || !e.verified) return false;
  return e.emailAddress.trim().toLowerCase().endsWith(STAFF_DOMAIN);
}

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);

/**
 * An org's publicMetadata.warehouse.setupDone. Every Sloosh workspace has Warehouse. Only a brand
 * made with "Set up a brand" carries `false`, until staff finish it; one with no record is ready.
 */
export function setupDoneOf(publicMetadata: unknown): boolean {
  const w = isRecord(publicMetadata) ? publicMetadata["warehouse"] : undefined;
  return !(isRecord(w) && w["setupDone"] === false);
}

/** Clerk's org:admin and org:owner are owners on the site; any other role is a member. */
export const siteRole = (clerkRole: string): SiteRole =>
  clerkRole === "org:admin" || clerkRole === "org:owner" ? "owner" : "member";

export type MeOrg = Me["orgs"][number];

/**
 * The brand to open: always the active one, so a person invited to a brand stays there while staff
 * finish it. With none active, the first one that is set up, else the first.
 */
export function pickOrg(me: Me): MeOrg | null {
  return (
    me.orgs.find((o) => o.id === me.activeOrgId) ??
    me.orgs.find((o) => o.setupDone) ??
    me.orgs[0] ??
    null
  );
}

/**
 * The owner and admins of the open brand set Good, Bad, Winner and No AI use; members see the
 * marks only. memory-service checks the same role and answers 403 owner_only to anyone else.
 */
export function ownsBrand(me: Me): boolean {
  return me.orgs.find((o) => o.id === me.activeOrgId)?.role === "owner";
}

/**
 * What the gate shows:
 * ready: the app. setup: set-up is not finished and this is staff, so go to /setup/brand.
 * switch: no org is active, so make this one active. new-brand: staff with no brand yet.
 * none: "No Warehouse yet", for someone in no workspace.
 */
export type GateView =
  | { kind: "ready"; org: MeOrg }
  | { kind: "setup"; org: MeOrg }
  | { kind: "switch"; org: MeOrg }
  | { kind: "new-brand" }
  | { kind: "none" };

export function gateView(me: Me): GateView {
  const org = pickOrg(me);
  if (!org) return me.isStaff ? { kind: "new-brand" } : { kind: "none" };
  if (org.id !== me.activeOrgId) return { kind: "switch", org };
  // Staff run set-up. A brand's own people see the wall even before staff finish it.
  if (!org.setupDone && me.isStaff) return { kind: "setup", org };
  return { kind: "ready", org };
}

/**
 * Where a brand switch lands: set-up while staff still have it to finish, "Set up a brand" when
 * no brand is left, else the wall. The same choice the gate makes, made before the page changes.
 */
export function homePath(me: Me | undefined): string {
  const kind = me ? gateView(me).kind : "ready";
  if (kind === "setup") return SETUP_START_PATH;
  if (kind === "new-brand") return NEW_BRAND_PATH;
  return "/";
}

/** Who may open the set-up steps for the active org. */
export function canRunSetup(me: Me): MeOrg | null {
  if (!me.isStaff) return null;
  return me.orgs.find((o) => o.id === me.activeOrgId) ?? null;
}

/**
 * Staff on /setup/new can cancel only back to an active brand that is set up. The gate sends any
 * other brand to set-up, or straight back to /setup/new.
 */
export const canLeaveNewBrand = (me: Me): boolean =>
  canRunSetup(me)?.setupDone === true;

// ---- sign-in and invitations ----

export const TICKET_PARAM = "__clerk_ticket";
export const STATUS_PARAM = "__clerk_status";
export const REDIRECT_PARAM = "redirect_url";

/** What an invitation link asks for (Clerk's __clerk_status). */
export type TicketAction = "sign-up" | "sign-in" | "done";

export function ticketAction(status: string | null): TicketAction | null {
  if (status === "sign_up") return "sign-up";
  if (status === "sign_in") return "sign-in";
  if (status === "complete") return "done";
  return null;
}

/** Only the invitation params of a query, so they survive a redirect. */
export function ticketQuery(search: string): string {
  const from = new URLSearchParams(search);
  const out = new URLSearchParams();
  for (const k of [TICKET_PARAM, STATUS_PARAM]) {
    const v = from.get(k);
    if (v) out.set(k, v);
  }
  const s = out.toString();
  return s ? `?${s}` : "";
}

const AUTH_PATHS = ["/signin", "/sign-up"];

/**
 * Where to go after signing in: a path on this site, never another host, never back to sign-in.
 * An absolute URL is accepted only on `origin`.
 */
export function safeRedirect(
  url: string | null | undefined,
  origin?: string,
): string {
  if (!url) return "/";
  const raw = url.trim();
  let path: string;
  if (raw.startsWith("/")) {
    if (raw.startsWith("//") || raw.startsWith("/\\")) return "/";
    path = raw;
  } else {
    if (!origin) return "/";
    let u: URL;
    try {
      u = new URL(raw);
    } catch {
      return "/";
    }
    if (u.origin !== origin) return "/";
    path = `${u.pathname}${u.search}${u.hash}`;
  }
  if (/[\u0000-\u001f\\]/.test(path)) return "/";
  const bare = path.split(/[?#]/)[0] ?? "/";
  if (AUTH_PATHS.some((p) => bare === p || bare.startsWith(`${p}/`)))
    return "/";
  return path;
}

const EMAIL_RE = /^\S+@\S+\.\S+$/;

/** The sign-in email check (app.js:1741). Null when it is fine. */
export function emailError(email: string): string | null {
  const v = email.trim();
  if (!v) return "Enter your work email.";
  return EMAIL_RE.test(v) ? null : "Enter your full work email.";
}

/** The brand name for a new brand. Null when it is fine. */
export function brandNameError(name: string): string | null {
  const v = name.trim();
  if (!v) return "Give the brand a name.";
  return v.length > BRAND_NAME_MAX ? "Use a shorter name." : null;
}

// ---- Clerk errors ----

/**
 * The first Clerk error code: `errors[0].code` of a ClerkAPIResponseError, else a ClerkError's
 * own `code`. Null for anything else.
 */
export function clerkCode(e: unknown): string | null {
  if (typeof e !== "object" || e === null) return null;
  if ("errors" in e && Array.isArray(e.errors)) {
    const first: unknown = e.errors[0];
    if (
      typeof first === "object" &&
      first !== null &&
      "code" in first &&
      typeof first.code === "string"
    )
      return first.code;
  }
  if ("code" in e && typeof e.code === "string") return e.code;
  return null;
}

export const NOT_FOUND_CODE = "form_identifier_not_found";
export const CODE_WRONG = "That code didn’t work.";

/** What the user sees for a failed Clerk step. Never the raw code. */
export function clerkText(code: string | null): string {
  switch (code) {
    case "form_code_incorrect":
    case "verification_failed":
      return CODE_WRONG;
    case "verification_expired":
      return "That code has expired. Send a new code.";
    case "too_many_requests":
    case "rate_limit_exceeded":
      return "Too many tries. Wait a moment and try again.";
    case "form_param_format_invalid":
    case "form_identifier_invalid":
      return "Enter your full work email.";
    case "form_identifier_exists":
      return "That email already has an account. Sign in instead.";
    case "session_exists":
      return "You’re already signed in.";
    default:
      return "Something went wrong. Try again.";
  }
}

/** An invitation link that Clerk refused. */
export const TICKET_FAILED =
  "This invitation link no longer works. Ask for a new invitation.";

/** A page's searchParams as a query string ("?a=1", or "" when empty). The first of repeated keys. */
export function searchString(
  sp: Readonly<Record<string, string | readonly string[] | undefined>>,
): string {
  const out = new URLSearchParams();
  for (const [k, v] of Object.entries(sp)) {
    const one = typeof v === "string" ? v : v?.[0];
    if (one !== undefined) out.set(k, one);
  }
  const s = out.toString();
  return s ? `?${s}` : "";
}

export const CODE_LENGTH = 6;

/** The sign-in code as typed: digits only, at most six (app.js:2088). */
export const cleanCode = (raw: string): string =>
  raw.replace(/\D/g, "").slice(0, CODE_LENGTH);

/** The code box the caret sits in: the next empty one, or the last (app.js:501). */
export const nextCell = (code: string): number =>
  Math.min(code.length, CODE_LENGTH - 1);

/**
 * What an invitation link that failed shows. A Clerk refusal of the ticket means the link is
 * spent or wrong; a rate limit says wait; anything without a code (the network) says try again.
 */
export function ticketErrorText(code: string | null): string {
  if (code === null) return clerkText(null);
  if (code === "too_many_requests" || code === "rate_limit_exceeded")
    return clerkText(code);
  return TICKET_FAILED;
}
