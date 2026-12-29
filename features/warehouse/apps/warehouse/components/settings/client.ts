import { useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { ApiError, BAD_RESPONSE, callJson, pathOf } from "@/lib/api";
import { ErrorEnvelopeSchema } from "@/lib/contract";
import { userError } from "@/lib/errors";
import { useWs } from "@/lib/hooks";
import { showToast } from "@/lib/store";
import {
  BrandSchema,
  ConnectionsSchema,
  InvitedSchema,
  PeopleSchema,
  PolicySchema,
  type Invited,
  type People,
  type PersonRole,
  type Policy,
  type PolicyInput,
} from "./contract";

// The settings screens' calls: /api/people (members, invites, the brand name) and /api/mcp (the
// Sloosh MCP connections and the daily limit). Every call names the active brand, so a tab left
// open on another brand gets 409 workspace_changed instead of changing the wrong one.

// ---- query keys (under ["wh", ws], so a brand switch drops them) ----

export const settingsKeys = {
  people: (ws: string) => ["wh", ws, "people"] as const,
  connections: (ws: string) => ["wh", ws, "mcp", "connections"] as const,
  policy: (ws: string) => ["wh", ws, "mcp", "policy"] as const,
};

// ---- /api/people ----

const PEOPLE = "/api/people";
/** For a write whose answer the screen does not read (a 204, or the changed row). */
const AnySchema = z.unknown();

export const getPeople = (ws: string, signal?: AbortSignal): Promise<People> =>
  callJson(PEOPLE, PeopleSchema, { workspaceId: ws, signal });

export const invitePerson = (
  ws: string,
  input: { email: string; role: PersonRole },
): Promise<Invited> =>
  callJson(PEOPLE, InvitedSchema, {
    method: "POST",
    body: input,
    workspaceId: ws,
  });

export const setMemberRole = async (
  ws: string,
  userId: string,
  role: PersonRole,
): Promise<void> => {
  await callJson(`${PEOPLE}/${pathOf("members", userId)}`, AnySchema, {
    method: "PATCH",
    body: { role },
    workspaceId: ws,
  });
};

export const removeMember = async (
  ws: string,
  userId: string,
): Promise<void> => {
  await callJson(`${PEOPLE}/${pathOf("members", userId)}`, AnySchema, {
    method: "DELETE",
    workspaceId: ws,
  });
};

export const cancelInvite = async (ws: string, id: string): Promise<void> => {
  await callJson(`${PEOPLE}/${pathOf("invites", id)}`, AnySchema, {
    method: "DELETE",
    workspaceId: ws,
  });
};

/** Sends the invite again; with a role, the new invite has that role. */
export const resendInvite = (
  ws: string,
  id: string,
  role?: PersonRole,
): Promise<Invited> =>
  callJson(`${PEOPLE}/${pathOf("invites", id, "resend")}`, InvitedSchema, {
    method: "POST",
    body: role ? { role } : {},
    workspaceId: ws,
  });

export const renameBrand = (ws: string, name: string): Promise<string> =>
  callJson(`${PEOPLE}/brand`, BrandSchema, {
    method: "PATCH",
    body: { name },
    workspaceId: ws,
  }).then((b) => b.name);

// ---- /api/mcp ----

const MCP = "/api/mcp";
/** The control proxy's stale-tab check (lib/server/control-proxy.ts MCP_WORKSPACE_HEADER). */
const MCP_WORKSPACE_HEADER = "x-mcp-workspace-id";

type McpMethod = "GET" | "PUT" | "POST" | "DELETE";

async function errorOf(res: Response): Promise<ApiError> {
  const parsed: unknown = await res.json().catch(() => null);
  const env = ErrorEnvelopeSchema.safeParse(parsed);
  return env.success
    ? new ApiError(
        res.status,
        env.data.error.code,
        env.data.error.message,
        env.data.error.details,
      )
    : new ApiError(
        res.status,
        BAD_RESPONSE,
        res.statusText || "Request failed",
      );
}

/** One /api/mcp call (lib/api's callJson has no PUT). A 204 answers undefined. */
export async function mcp<T extends z.ZodType>(
  ws: string,
  path: string,
  schema: T,
  opts: { method?: McpMethod; body?: unknown; signal?: AbortSignal } = {},
): Promise<z.output<T> | undefined> {
  const headers: Record<string, string> = {
    accept: "application/json",
    [MCP_WORKSPACE_HEADER]: ws,
  };
  if (opts.body !== undefined) headers["content-type"] = "application/json";
  const res = await fetch(`${MCP}/${path}`, {
    method: opts.method ?? "GET",
    headers,
    body: opts.body === undefined ? undefined : JSON.stringify(opts.body),
    credentials: "same-origin",
    cache: "no-store",
    signal: opts.signal,
  });
  if (!res.ok) throw await errorOf(res);
  if (res.status === 204) return undefined;
  const data: unknown = await res.json().catch(() => undefined);
  const out = schema.safeParse(data);
  if (!out.success)
    throw new ApiError(
      res.status,
      BAD_RESPONSE,
      "The answer had an unexpected shape.",
    );
  return out.data;
}

const required = <T>(v: T | undefined): T => {
  if (v === undefined)
    throw new ApiError(204, BAD_RESPONSE, "The answer was empty.");
  return v;
};

export const getConnections = (ws: string, signal?: AbortSignal) =>
  mcp(ws, "connections", ConnectionsSchema, { signal }).then(required);

export const disconnect = async (ws: string, id: string): Promise<void> => {
  await mcp(ws, pathOf("connections", id), AnySchema, {
    method: "DELETE",
  });
};

/**
 * Disconnects every id at once (all of one app's grants). Never throws: resolves with the first
 * failure, or null when every one is gone.
 */
export async function disconnectAll(
  ws: string,
  ids: readonly string[],
): Promise<{ error: unknown } | null> {
  const out = await Promise.allSettled(ids.map((id) => disconnect(ws, id)));
  for (const r of out) if (r.status === "rejected") return { error: r.reason };
  return null;
}

/**
 * Lets a revoked connection's app sign in again (POST connections/:id/reauthorize, no body; the
 * proxy checks the answer). Never throws: resolves with the failure, or null. A 404 is no failure
 * here: the connection is gone, or a live one holds its place, so nothing stops a new sign-in.
 */
export async function reauthorize(
  ws: string,
  id: string,
): Promise<{ error: unknown } | null> {
  try {
    await mcp(ws, pathOf("connections", id, "reauthorize"), AnySchema, {
      method: "POST",
    });
    return null;
  } catch (e) {
    return e instanceof ApiError && e.status === 404 ? null : { error: e };
  }
}

export const getPolicy = (ws: string, signal?: AbortSignal): Promise<Policy> =>
  mcp(ws, "policy", PolicySchema, { signal }).then(required);

export const putPolicy = (ws: string, body: PolicyInput): Promise<Policy> =>
  mcp(ws, "policy", PolicySchema, { method: "PUT", body }).then(required);

// ---- hooks ----

export function usePeople() {
  const ws = useWs();
  return useQuery({
    queryKey: settingsKeys.people(ws ?? ""),
    queryFn: ({ signal }) => getPeople(ws ?? "", signal),
    enabled: !!ws,
  });
}

export function useConnections() {
  const ws = useWs();
  return useQuery({
    queryKey: settingsKeys.connections(ws ?? ""),
    queryFn: ({ signal }) => getConnections(ws ?? "", signal),
    enabled: !!ws,
  });
}

export function usePolicy() {
  const ws = useWs();
  return useQuery({
    queryKey: settingsKeys.policy(ws ?? ""),
    queryFn: ({ signal }) => getPolicy(ws ?? "", signal),
    enabled: !!ws,
  });
}

// ---- errors ----

/**
 * The toast for a failed write. A stale brand gets Reload, as the query cache's handler does for
 * React Query calls (these writes are plain calls, so that handler never sees them). `more` goes
 * after the error text, for a second thing the user must know (files left out).
 */
export function failToast(e: unknown, more: string | null = null): void {
  const u = userError(e);
  showToast({
    text: more ? `${u.text} ${more}` : u.text,
    tone: "error",
    action:
      u.kind === "workspace"
        ? { label: "Reload", run: () => location.reload() }
        : null,
  });
}
