// Public config, inlined at build time. No secrets: NEXT_PUBLIC_ values ship to the browser.

/**
 * The one connector link every brand pastes into Claude or ChatGPT. No fallback origin: a
 * Vercel build without it fails (next.config.ts); a local build without it shows no link.
 */
export const MCP_URL: string = process.env.NEXT_PUBLIC_MCP_URL ?? "";
