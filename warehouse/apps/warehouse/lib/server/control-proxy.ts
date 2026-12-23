import "server-only";
import { z } from "zod";
import { errorJson } from "./bff";
import { logFailure } from "./log";

// /api/mcp/<path> -> ${SPACELAB_MCP_SLOOSH_CONTROL_ORIGIN}/control/<path>: the signed-in person's
// Sloosh MCP connections and daily limit in the active brand. Copied from
// packages/app-kit/src/server/mcp-control-proxy.ts (+ mcp-control-handlers.ts, mcp-control-config.ts,
// mcp-settings/contracts.ts) because this app never imports @repo/*. Differences: the product is
// always Sloosh, errors use the site's { error: { code, message } } envelope, and the Claude
// connector route is left out. Only authorization and content-type go upstream; the browser's
// Origin and Cookie never do.

export const MCP_WORKSPACE_HEADER = "x-mcp-workspace-id";
export const CONTROL_TIMEOUT_MS = 10_000;
export const POLICY_BODY_MAX = 2048;
const CONNECTION_ID_RE = /^[a-zA-Z0-9_-]{1,200}$/;

// ---- contracts (app-kit mcp-settings/contracts.ts) ----

export const creditUnits = z.number().int().min(0).max(1_000_000_000_000);
export const policyInput = z
  .strictObject({
    dailyLimitUnits: creditUnits,
    confirmationThresholdUnits: creditUnits,
  })
  .refine((v) => v.confirmationThresholdUnits <= v.dailyLimitUnits, {
    error: "The confirmation threshold cannot exceed your daily limit.",
  });
export const policySnapshot = z.object({
  configured: z.boolean(),
  unit: z.literal("millicredits"),
  dailyLimitUnits: creditUnits,
  confirmationThresholdUnits: creditUnits,
  settledTodayUnits: creditUnits,
  outstandingUnits: creditUnits,
  remainingUnits: creditUnits,
  resetsAt: z.iso.datetime(),
  asksEveryPaidRun: z.boolean().optional(),
});
export const connectionList = z.object({
  connections: z.array(
    z.object({
      id: z.string().min(1),
      product: z.enum(["shopos", "sloosh"]),
      clientId: z.string(),
      /** The app's own name ("Claude", "ChatGPT"), saved when it connected; null before. */
      clientName: z.string().nullable().optional(),
      resource: z.url(),
      scopes: z.array(z.string()),
      createdAt: z.iso.datetime(),
      expiresAt: z.iso.datetime(),
      revokedAt: z.iso.datetime().nullable(),
    }),
  ),
});
const reauthorizeAnswer = z.strictObject({
  requiresReconnect: z.literal(true),
});

export type PolicyInput = z.infer<typeof policyInput>;
export type PolicySnapshot = z.infer<typeof policySnapshot>;
export type ConnectionList = z.infer<typeof connectionList>;

// ---- config (app-kit mcp-control-config.ts) ----

const LOOPBACK: ReadonlySet<string> = new Set([
  "localhost",
  "127.0.0.1",
  "[::1]",
]);

/**
 * A bare origin, or null: https, or http on loopback only; no user, password, path, query, hash
 * or wildcard. Never logs the value.
 */
export function strictOrigin(value: string | null | undefined): string | null {
  if (!value) return null;
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return null;
  }
  const httpOk = url.protocol === "http:" && LOOPBACK.has(url.hostname);
  if (url.protocol !== "https:" && !httpOk) return null;
  if (url.username || url.password || url.search || url.hash) return null;
  if (url.pathname !== "/" || url.host.includes("*")) return null;
  return url.origin;
}

// ---- proxy (app-kit mcp-control-proxy.ts) ----

export class ControlError extends Error {
  readonly code: string;
  readonly status: number;
  constructor(code: string, status: number, message: string) {
    super(message);
    this.name = "ControlError";
    this.code = code;
    this.status = status;
  }
}

export interface ControlSession {
  userId: string | null;
  sessionId: string | null;
  orgId: string | null | undefined;
  getToken(): Promise<string | null>;
}

export interface ControlDeps {
  /** This site's origin; writes from any other origin are refused. */
  appOrigin(): string | null;
  /** The Sloosh control origin (spacelab-mcp). */
  controlOrigin(): string | null;
  readSession(): Promise<ControlSession>;
  request(input: string, init: RequestInit): Promise<Response>;
  /** Unexpected failures only. Defaults to logFailure (the class and status, never the message). */
  log?(error: unknown): void;
}

export type ControlMethod = "GET" | "PUT" | "DELETE" | "POST";
export type ControlSend = (
  path: string,
  method?: ControlMethod,
  body?: object,
) => Promise<Response>;
export type ControlRunner = (
  request: Request,
  run: (send: ControlSend) => Promise<Response>,
) => Promise<Response>;

const SAFE: ReadonlySet<string> = new Set(["GET", "HEAD"]);

export function createControlProxy(deps: ControlDeps): ControlRunner {
  return async function withControl(request, run) {
    try {
      const appOrigin = deps.appOrigin();
      if (!appOrigin)
        throw new ControlError(
          "site_disabled",
          503,
          "Apps are not set up here yet.",
        );
      if (
        !SAFE.has(request.method.toUpperCase()) &&
        request.headers.get("origin") !== appOrigin
      )
        throw new ControlError(
          "forbidden_origin",
          403,
          "Writes must come from this site.",
        );
      const session = await deps.readSession();
      if (!session.userId || !session.sessionId)
        throw new ControlError("unauthorized", 401, "Sign in to continue.");
      if (!session.orgId)
        throw new ControlError(
          "workspace_required",
          403,
          "Open a brand first.",
        );
      // Detects a stale settings tab; it never selects or authorizes a brand.
      if (request.headers.get(MCP_WORKSPACE_HEADER) !== session.orgId)
        throw new ControlError(
          "workspace_changed",
          409,
          "The brand changed. Reload to continue.",
        );
      const origin = deps.controlOrigin();
      if (!origin)
        throw new ControlError(
          "site_disabled",
          503,
          "Apps are not set up here yet.",
        );
      const token = await session.getToken();
      if (!token)
        throw new ControlError("unauthorized", 401, "Sign in to continue.");
      const response = await run((path, method = "GET", body) =>
        deps.request(`${origin}${path}`, {
          method,
          headers: {
            authorization: `Bearer ${token}`,
            "content-type": "application/json",
          },
          body: body === undefined ? undefined : JSON.stringify(body),
          cache: "no-store",
          redirect: "error",
          signal: AbortSignal.timeout(CONTROL_TIMEOUT_MS),
        }),
      );
      response.headers.set("cache-control", "no-store");
      return response;
    } catch (error) {
      if (error instanceof ControlError)
        return errorJson(error.status, error.code, error.message);
      if (error instanceof z.ZodError || error instanceof SyntaxError)
        return errorJson(400, "invalid_input", "Check what you entered.");
      (deps.log ?? ((e) => logFailure("/api/mcp", 503, e)))(error);
      return errorJson(
        503,
        "upstream_unavailable",
        "We can’t reach the apps service. Try again.",
      );
    }
  };
}

const KEPT_STATUS: Readonly<Record<number, [string, string]>> = {
  401: ["unauthorized", "Sign in to continue."],
  403: ["workspace_access_denied", "You cannot change this for this brand."],
  404: ["not_found", "That is not here any more."],
  409: ["conflict", "Someone changed this first. Reload and try again."],
  422: ["invalid_input", "Check what you entered."],
};

/** Throws unless the upstream answer is 2xx. 401/403/404/409/422 keep their status; the rest are 503. */
export function requireControlSuccess(response: Response): void {
  if (response.ok) return;
  const kept = KEPT_STATUS[response.status];
  if (kept) throw new ControlError(kept[0], response.status, kept[1]);
  throw new ControlError(
    "control_request_failed",
    503,
    "We can’t reach the apps service. Try again.",
  );
}

// ---- handlers (app-kit mcp-control-handlers.ts, without the Claude connectors) ----

const noStoreJson = (data: unknown, status = 200): Response =>
  Response.json(data, { status, headers: { "cache-control": "no-store" } });

async function parsed<T extends z.ZodType>(
  response: Response,
  schema: T,
): Promise<z.output<T>> {
  requireControlSuccess(response);
  const body: unknown = await response.json().catch(() => undefined);
  const out = schema.safeParse(body);
  if (!out.success)
    throw new ControlError(
      "control_invalid_response",
      503,
      "The apps service answered oddly. Try again.",
    );
  return out.data;
}

function connectionId(id: string): string {
  if (!CONNECTION_ID_RE.test(id))
    throw new ControlError("invalid_input", 400, "That app is not known.");
  return encodeURIComponent(id);
}

export function createControlHandlers(withControl: ControlRunner) {
  return {
    readPolicy: (request: Request) =>
      withControl(request, async (send) =>
        noStoreJson(
          await parsed(await send("/control/policy"), policySnapshot),
        ),
      ),
    writePolicy: (request: Request) =>
      withControl(request, async (send) => {
        const text = await request.text();
        if (text.length > POLICY_BODY_MAX)
          throw new ControlError("too_large", 413, "That is too large.");
        const input = policyInput.parse(JSON.parse(text));
        return noStoreJson(
          await parsed(
            await send("/control/policy", "PUT", input),
            policySnapshot,
          ),
        );
      }),
    listConnections: (request: Request) =>
      withControl(request, async (send) =>
        noStoreJson(
          await parsed(await send("/control/connections"), connectionList),
        ),
      ),
    disconnect: (request: Request, id: string) =>
      withControl(request, async (send) => {
        const res = await send(
          `/control/connections/${connectionId(id)}`,
          "DELETE",
        );
        requireControlSuccess(res);
        return new Response(null, { status: 204 });
      }),
    reauthorize: (request: Request, id: string) =>
      withControl(request, async (send) => {
        if ((await request.text()).length > 0)
          throw new ControlError("invalid_input", 400, "Send no body.");
        return noStoreJson(
          await parsed(
            await send(
              `/control/connections/${connectionId(id)}/reauthorize`,
              "POST",
            ),
            reauthorizeAnswer,
          ),
        );
      }),
  };
}

export type ControlHandlers = ReturnType<typeof createControlHandlers>;

/**
 * Routes one /api/mcp call. Only these exist:
 * GET|PUT policy, GET connections, DELETE connections/:id, POST connections/:id/reauthorize.
 */
export function routeControl(
  handlers: ControlHandlers,
  request: Request,
  path: readonly string[] | undefined,
): Promise<Response> {
  const method = request.method.toUpperCase();
  const p = path ?? [];
  const [a, b, c] = p;
  if (p.length === 1 && a === "policy") {
    if (method === "GET") return handlers.readPolicy(request);
    if (method === "PUT") return handlers.writePolicy(request);
  }
  if (p.length === 1 && a === "connections" && method === "GET")
    return handlers.listConnections(request);
  if (p.length === 2 && a === "connections" && b && method === "DELETE")
    return handlers.disconnect(request, b);
  if (
    p.length === 3 &&
    a === "connections" &&
    b &&
    c === "reauthorize" &&
    method === "POST"
  )
    return handlers.reauthorize(request, b);
  return Promise.resolve(errorJson(404, "not_found", "That is not here."));
}

/** The whole /api/mcp handler: proxy + handlers + routing, with the deps injected. */
export function controlRoute(deps: ControlDeps) {
  const handlers = createControlHandlers(createControlProxy(deps));
  return (request: Request, path: readonly string[] | undefined) =>
    routeControl(handlers, request, path);
}
