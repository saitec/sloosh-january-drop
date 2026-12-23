import "server-only";

// One log line for an error a route turns into a generic answer, so Vercel's logs tell a Clerk
// failure from a memory-service outage or a bug. next.config keeps console.error in production.

const SAFE_WORD = /^[A-Za-z0-9_.-]{1,60}$/;

const safeWord = (v: unknown): string | null =>
  typeof v === "string" && SAFE_WORD.test(v) ? v : null;

/**
 * The error's class, plus an SDK error's HTTP status and first error code (Clerk's
 * ClerkAPIResponseError has both). Never the message: it may hold an email, a token or a name.
 */
export function errorKind(e: unknown): string {
  if (typeof e !== "object" || e === null) return typeof e;
  const parts = [safeWord("name" in e ? e.name : undefined) ?? "UnknownError"];
  if ("status" in e && typeof e.status === "number") parts.push(`${e.status}`);
  const first =
    "errors" in e && Array.isArray(e.errors) ? (e.errors[0] as unknown) : null;
  const code =
    typeof first === "object" && first !== null && "code" in first
      ? safeWord(first.code)
      : null;
  if (code) parts.push(code);
  return parts.join(" ");
}

/** Logs that `route` answered `status` because of `e`. */
export function logFailure(route: string, status: number, e: unknown): void {
  console.error(`[warehouse] ${route} answered ${status}: ${errorKind(e)}`);
}
