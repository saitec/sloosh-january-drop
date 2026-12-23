/** The Content-Security-Policy header (next.config.ts sends it on every page). */

// Sloosh's Clerk frontend API hosts (dev, stg and prod) and Clerk's shared dev host.
const CLERK = [
  "https://clerk.dev.sloosh.ai",
  "https://clerk.stg.sloosh.ai",
  "https://clerk.sloosh.ai",
  "https://*.clerk.accounts.dev",
];
// Clerk's bot check runs in a Cloudflare Turnstile frame.
const TURNSTILE = "https://challenges.cloudflare.com";
// Clerk Protect: clerk-js loads its script from cdn.protect.clerk.com on every
// page, and the script probes <hash>-p.client.protect.clerk.com on several ports.
// Clerk's CSP guide also lists these hosts in frame-src (abuse and fraud protection).
const PROTECT = "https://*.protect.clerk.com";
const PROTECT_PROBE = "https://*.protect.clerk.com:*";
// Vercel's preview toolbar (comments, feedback) on preview deploys.
const VERCEL_LIVE = "https://vercel.live";
// Uploads PUT straight to S3 with a presigned URL; previews load from it.
const S3 = "https://*.amazonaws.com";

/**
 * One policy for every page. Scripts need 'unsafe-inline' because Next and
 * the theme script (app/layout.tsx) inline them and there is no nonce; dev
 * adds 'unsafe-eval' for React's dev tools. Pictures come from many hosts
 * (brand kit images are stored as scraped), so img-src allows any https.
 */
export function contentSecurityPolicy(dev: boolean): string {
  const directives: Record<string, string[]> = {
    "default-src": ["'self'"],
    "script-src": [
      "'self'",
      "'unsafe-inline'",
      ...(dev ? ["'unsafe-eval'"] : []),
      ...CLERK,
      PROTECT,
      TURNSTILE,
      VERCEL_LIVE,
    ],
    "style-src": ["'self'", "'unsafe-inline'", VERCEL_LIVE],
    "img-src": ["'self'", "data:", "blob:", "https:"],
    "media-src": ["'self'", "blob:", "https:"],
    // A brand's heading font loads from where its kit keeps it, as its pictures do.
    "font-src": ["'self'", "data:", "https:"],
    "connect-src": [
      "'self'",
      ...CLERK,
      PROTECT_PROBE,
      S3,
      VERCEL_LIVE,
      "wss://ws-us3.pusher.com",
    ],
    "frame-src": ["'self'", TURNSTILE, PROTECT, VERCEL_LIVE],
    "worker-src": ["'self'", "blob:"],
    "object-src": ["'none'"],
    "base-uri": ["'self'"],
    "form-action": ["'self'"],
    "frame-ancestors": ["'none'"],
  };
  return Object.entries(directives)
    .map(([k, v]) => `${k} ${v.join(" ")}`)
    .join("; ");
}
