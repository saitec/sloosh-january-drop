// What the user sees for a failed call (PLAN U2 "Error mapping"). Never shows codes or ids.

export interface ErrorLike {
  status: number;
  code: string;
  message?: string;
  details?: Readonly<Record<string, unknown>> | undefined;
}

/**
 * credits: the "Ask ShopOS to add credits" screen.
 * seats: "All seats are taken. Ask ShopOS for more."
 * workspace: the brand changed in another tab; reload.
 * signin: the session ended; sign in again.
 * gone: the item is not there any more.
 * conflict: someone else changed it first; reload and try again.
 * busy: too many tries; wait.
 * blocked: the brand cannot do this (owner only, read only, not turned on).
 * invalid: the input was refused; the message says why.
 * tooLarge: the file or text is over the limit.
 * offline: the request never reached us.
 * failed: anything else.
 */
export type ErrorKind =
  | "credits"
  | "seats"
  | "workspace"
  | "signin"
  | "gone"
  | "conflict"
  | "busy"
  | "blocked"
  | "invalid"
  | "tooLarge"
  | "offline"
  | "failed";

export interface UserError {
  kind: ErrorKind;
  /** One short sentence for a toast or a field note. */
  text: string;
  /** For "busy": seconds to wait, when the service said. */
  retryAfterSeconds?: number;
}

const CREDIT_CODES: ReadonlySet<string> = new Set([
  "insufficient_credits",
  "ENTITLEMENT_EXCEEDED",
  "SUBSCRIPTION_NOT_ACTIVE",
]);

export const CREDITS_TEXT = "Ask ShopOS to add credits";
export const SEATS_TEXT = "All seats are taken. Ask ShopOS for more.";
/** The page's own code for a CSV or JSON of reviews that holds an email address. */
export const HAS_EMAILS = "has_emails";

const isErrorLike = (e: unknown): e is ErrorLike =>
  typeof e === "object" &&
  e !== null &&
  "status" in e &&
  typeof e.status === "number" &&
  "code" in e &&
  typeof e.code === "string";

/** Letters, digits, spaces and plain punctuation: no ids, paths, codes or markup. */
const PLAIN_SENTENCE = /^[\p{L}\p{N} ,.’'()-]{1,160}$/u;
const NOT_SITE_WORDS = /\bENT\b|enterprise/i;

/**
 * A service message fit to show as is, in the site's words ("brand", not "workspace"), ending in a
 * full stop; else null. memory-service's cap messages name the limit, e.g. "Folders nest at most
 * 8 deep", which tells the user more than any fixed text.
 */
function plainSentence(message: string | undefined): string | null {
  const m = message?.trim() ?? "";
  if (!PLAIN_SENTENCE.test(m) || NOT_SITE_WORDS.test(m)) return null;
  const text = m
    .replace(/\bworkspace\b/g, "brand")
    .replace(/\bWorkspace\b/g, "Brand");
  return text.endsWith(".") ? text : `${text}.`;
}

function retryAfter(details: ErrorLike["details"]): number | undefined {
  const v = details?.["retryAfterSeconds"];
  return typeof v === "number" && Number.isFinite(v) && v > 0
    ? Math.ceil(v)
    : undefined;
}

/** Maps any thrown value to what the user should see. */
export function userError(e: unknown): UserError {
  if (!isErrorLike(e)) {
    return e instanceof TypeError
      ? {
          kind: "offline",
          text: "We can’t reach Warehouse. Check your connection and try again.",
        }
      : { kind: "failed", text: "Something went wrong. Try again." };
  }
  if (e.status === 402 || CREDIT_CODES.has(e.code))
    return { kind: "credits", text: CREDITS_TEXT };
  if (e.code === "SEAT_LIMIT_REACHED")
    return { kind: "seats", text: SEATS_TEXT };
  switch (e.code) {
    case "workspace_changed":
      return {
        kind: "workspace",
        text: "You switched brands in another tab. Reload to continue.",
      };
    case "unauthorized":
      return { kind: "signin", text: "Your session ended. Sign in again." };
    case "not_found":
      return { kind: "gone", text: "That is not here any more." };
    case "conflict":
      return {
        kind: "conflict",
        text: "Someone changed this first. Reload and try again.",
      };
    // An older memory-service says kit_building for a read under way; memory-service now says
    // read_running.
    case "kit_building":
      return {
        kind: "busy",
        text: "The brand kit is still being built. Try again when it is ready.",
      };
    case "read_running":
      return {
        kind: "busy",
        text: "We are still reading this brand. Try again when it ends.",
      };
    case "wall_folder":
      return {
        kind: "blocked",
        text: "This folder is part of the wall, so it stays.",
      };
    case "folder_in_trash":
      return { kind: "blocked", text: "Restore its folder first." };
    case "rate_limited": {
      const s = retryAfter(e.details);
      return s === undefined
        ? { kind: "busy", text: "Too many tries. Wait a moment and try again." }
        : {
            kind: "busy",
            text: `Too many tries. Try again in ${s} s.`,
            retryAfterSeconds: s,
          };
    }
    case "owner_only":
      return { kind: "blocked", text: "Only an owner can do this." };
    case "unknown_role":
      return {
        kind: "blocked",
        text: "Your role in this brand is not set up. Ask the brand owner.",
      };
    case "read_only":
      return { kind: "blocked", text: "This brand is read only." };
    case "not_enabled":
      return {
        kind: "blocked",
        text: "Warehouse is not turned on for this brand.",
      };
    case "site_disabled":
      return {
        kind: "blocked",
        text: "Warehouse is down for a moment. Try again soon.",
      };
    case "forbidden_origin":
      return {
        kind: "blocked",
        text: "This page cannot make changes. Reload and try again.",
      };
    case "invalid_input":
      return { kind: "invalid", text: e.message || "Check what you entered." };
    case "too_large":
      return { kind: "tooLarge", text: "That is too large." };
    case HAS_EMAILS:
      return { kind: "invalid", text: "Remove reviewer emails first." };
    // memory-service refusals the site passes through (SITE_PASSTHROUGH_STATUS).
    case "cap_reached":
      return {
        kind: "blocked",
        text: plainSentence(e.message) ?? "This brand has reached a limit.",
      };
    case "rights_forbidden":
      return {
        kind: "blocked",
        text: "This file’s rights don’t allow AI use.",
      };
    case "not_approved":
      return { kind: "blocked", text: "Approve this file first." };
    case "page_not_rendered":
      return {
        kind: "busy",
        text: "This page isn’t ready to view yet. Try again in a minute.",
      };
    case "voice_already_approved":
      return {
        kind: "blocked",
        text: "This folder already has an approved voice.",
      };
    case "memory_unavailable": {
      const s = retryAfter(e.details);
      return s === undefined
        ? {
            kind: "busy",
            text: "Warehouse is busy for a moment. Try again soon.",
          }
        : {
            kind: "busy",
            text: `Warehouse is busy. Try again in ${s} s.`,
            retryAfterSeconds: s,
          };
    }
    default:
      break;
  }
  if (e.status === 401)
    return { kind: "signin", text: "Your session ended. Sign in again." };
  if (e.status === 404)
    return { kind: "gone", text: "That is not here any more." };
  if (e.status === 413) return { kind: "tooLarge", text: "That is too large." };
  if (e.status === 429)
    return {
      kind: "busy",
      text: "Too many tries. Wait a moment and try again.",
    };
  return { kind: "failed", text: "Something went wrong. Try again." };
}
