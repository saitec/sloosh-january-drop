import "server-only";
import { z } from "zod";

// Server env, read per request so a missing value fails the request that needs it (503), not the
// build. There are no fallbacks: a missing origin must not point somewhere wrong.

const OriginSchema = z
  .url({ protocol: /^https?$/ })
  .transform((v) => v.replace(/\/+$/, ""));

export const ENV_KEYS = [
  "MEMORY_API_ORIGIN",
  "PRO_BACKEND_URL",
  "NEXT_PUBLIC_APP_URL",
  "SPACELAB_MCP_SLOOSH_CONTROL_ORIGIN",
] as const;
export type EnvKey = (typeof ENV_KEYS)[number];

/** An origin from the env, without a trailing slash, or null when unset or not http(s). Never logs it. */
export function serverOrigin(
  key: EnvKey,
  source: Readonly<Record<string, string | undefined>> = process.env,
): string | null {
  const raw = source[key]?.trim();
  if (!raw) return null;
  const parsed = OriginSchema.safeParse(raw);
  return parsed.success ? parsed.data : null;
}
