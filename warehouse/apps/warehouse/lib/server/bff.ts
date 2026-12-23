// The /api/wh proxy (PLAN U3 "BFF"), as pure parts plus one handler that takes its session, env and
// fetch as arguments, so tests need no Clerk and no network.
// Browser -> /api/wh/<path> (Clerk cookie) -> ${MEMORY_API_ORIGIN}/memory/site/v1/<path> (Bearer).

import { logFailure } from "./log";

export const SEGMENT_RE = /^[A-Za-z0-9._~-]{1,200}$/;
export const MAX_SEGMENTS = 12;
export const BODY_MAX_BYTES = 80 * 1024;
export const QUERY_ALLOWLIST = [
  "parentId",
  "cursor",
  "q",
  "type",
  "limit",
  "folderId",
  "app",
] as const;
export const QUERY_VALUE_MAX = 500;
export const UPSTREAM_TIMEOUT_MS = 15_000;
export const UPSTREAM_PREFIX = "/memory/site/v1";
export const WORKSPACE_HEADER = "x-wh-workspace-id";

const NO_STORE = { "cache-control": "no-store" } as const;

/** The 3.0 error envelope, never cached. */
export function errorJson(
  status: number,
  code: string,
  message: string,
): Response {
  return Response.json(
    { error: { code, message } },
    { status, headers: NO_STORE },
  );
}

/**
 * The path pieces, or null when any is unsafe: empty, more than 12, "." or "..", or anything
 * outside [A-Za-z0-9._~-] (so "%2e%2e", "%2F" and a decoded "/" all fail).
 */
export function checkSegments(
  segments: readonly string[] | undefined,
): string[] | null {
  if (!segments || segments.length === 0 || segments.length > MAX_SEGMENTS)
    return null;
  for (const s of segments) {
    if (s === "." || s === ".." || !SEGMENT_RE.test(s)) return null;
  }
  return [...segments];
}

/** The forwarded query: allowlisted keys only, first value each. Null when a value is too long. */
export function buildQuery(params: URLSearchParams): string | null {
  const out = new URLSearchParams();
  for (const k of QUERY_ALLOWLIST) {
    const v = params.get(k);
    if (v === null) continue;
    if (v.length > QUERY_VALUE_MAX) return null;
    out.set(k, v);
  }
  const s = out.toString();
  return s ? `?${s}` : "";
}

export const upstreamUrl = (
  origin: string,
  segments: readonly string[],
  query: string,
): string => `${origin}${UPSTREAM_PREFIX}/${segments.join("/")}${query}`;

const SAFE_METHODS: ReadonlySet<string> = new Set(["GET", "HEAD"]);

/** A write must come from this site's own origin. */
export const originAllowed = (
  method: string,
  origin: string | null,
  appOrigin: string,
): boolean => SAFE_METHODS.has(method.toUpperCase()) || origin === appOrigin;

export type CappedBody =
  | { ok: true; bytes: Uint8Array<ArrayBuffer> }
  | { ok: false };

/** Reads at most `cap` bytes; a longer body (even chunked, with no length) is refused. */
export async function readCapped(
  body: ReadableStream<Uint8Array> | null,
  cap: number,
): Promise<CappedBody> {
  if (!body) return { ok: true, bytes: new Uint8Array(0) };
  const reader = body.getReader();
  const parts: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > cap) {
      await reader.cancel().catch(() => undefined);
      return { ok: false };
    }
    parts.push(value);
  }
  const bytes = new Uint8Array(size);
  let at = 0;
  for (const p of parts) {
    bytes.set(p, at);
    at += p.byteLength;
  }
  return { ok: true, bytes };
}

export interface BffSession {
  userId: string | null;
  orgId: string | null | undefined;
  getToken: () => Promise<string | null>;
}

export interface BffDeps {
  session: () => Promise<BffSession>;
  /** MEMORY_API_ORIGIN and NEXT_PUBLIC_APP_URL, or null when unset. */
  memoryOrigin: string | null;
  appOrigin: string | null;
  fetch: typeof fetch;
  timeoutMs?: number;
}

/** The whole /api/wh handler. */
export async function proxyWh(
  request: Request,
  segments: readonly string[] | undefined,
  deps: BffDeps,
): Promise<Response> {
  const method = request.method.toUpperCase();
  if (!["GET", "POST", "PATCH", "DELETE"].includes(method)) {
    return errorJson(405, "method_not_allowed", "That method is not allowed.");
  }
  const path = checkSegments(segments);
  if (!path)
    return errorJson(400, "invalid_input", "That path is not allowed.");
  const query = buildQuery(new URL(request.url).searchParams);
  if (query === null)
    return errorJson(400, "invalid_input", "A query value is too long.");

  if (!deps.memoryOrigin || !deps.appOrigin) {
    return errorJson(503, "site_disabled", "Warehouse is not configured.");
  }
  if (!originAllowed(method, request.headers.get("origin"), deps.appOrigin)) {
    return errorJson(
      403,
      "forbidden_origin",
      "Writes must come from this site.",
    );
  }

  const length = Number(request.headers.get("content-length") ?? "0");
  if (Number.isFinite(length) && length > BODY_MAX_BYTES) {
    return errorJson(413, "too_large", "That is too large.");
  }

  const session = await deps.session();
  if (!session.userId || !session.orgId)
    return errorJson(401, "unauthorized", "Sign in to continue.");
  // Detects a tab left open on another brand; it never selects or authorizes a brand.
  if (request.headers.get(WORKSPACE_HEADER) !== session.orgId) {
    return errorJson(
      409,
      "workspace_changed",
      "The brand changed. Reload to continue.",
    );
  }

  let body: Uint8Array<ArrayBuffer> | undefined;
  if (method !== "GET") {
    const read = await readCapped(request.body, BODY_MAX_BYTES);
    if (!read.ok) return errorJson(413, "too_large", "That is too large.");
    body = read.bytes.byteLength > 0 ? read.bytes : undefined;
  }

  const token = await session.getToken();
  if (!token) return errorJson(401, "unauthorized", "Sign in to continue.");

  const headers: Record<string, string> = { authorization: `Bearer ${token}` };
  const type = request.headers.get("content-type");
  if (body && type) headers["content-type"] = type;

  let upstream: Response;
  try {
    upstream = await deps.fetch(upstreamUrl(deps.memoryOrigin, path, query), {
      method,
      headers,
      body,
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(deps.timeoutMs ?? UPSTREAM_TIMEOUT_MS),
    });
  } catch (err) {
    const timedOut =
      err instanceof DOMException &&
      (err.name === "TimeoutError" || err.name === "AbortError");
    logFailure(`${method} /api/wh`, timedOut ? 504 : 502, err);
    return timedOut
      ? errorJson(
          504,
          "upstream_timeout",
          "Warehouse took too long. Try again.",
        )
      : errorJson(
          502,
          "upstream_unavailable",
          "We can’t reach Warehouse. Try again.",
        );
  }

  const out: Record<string, string> = { ...NO_STORE };
  const upType = upstream.headers.get("content-type");
  if (upType) out["content-type"] = upType;
  const nullBody =
    upstream.status === 204 || upstream.status === 304 || method === "HEAD";
  return new Response(nullBody ? null : upstream.body, {
    status: upstream.status,
    headers: out,
  });
}
