// Turns what the backend knows about money into what a person needs to know.
// Input is today's real get_account payload. Nothing here does I/O.

/** Balances round down and costs round up, so a card never promises too much. */
export function fmtLeft(n) {
  const v = Math.max(0, n ?? 0);
  return v < 100 ? trim(Math.floor(v * 10 + 1e-6) / 10) : Math.floor(v + 1e-6).toLocaleString("en-US");
}
export function fmtCost(n) {
  const v = Math.max(0, n ?? 0);
  return v < 100 ? trim(Math.ceil(v * 10 - 1e-6) / 10) : Math.ceil(v - 1e-6).toLocaleString("en-US");
}
function trim(v) { return Number.isInteger(v) ? String(v) : v.toFixed(1); }

export function fmtDay(iso) {
  if (!iso) return null;
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
}

const DEFAULT_DAY = 50; // what the gateway applies until a person sets a limit

/** Raw get_account payload -> Account. Unknown stays null; it is never guessed. */
export function toAccount(raw) {
  const w = raw.wallet ?? {};
  const b = raw.budget ?? {};
  const milli = (n) => (n == null ? null : n / 1000);
  const month = w.totalMonthlyCredits > 0
    // The backend can report more left than the month's total. The bar must not overflow.
    ? { id: "month", total: w.totalMonthlyCredits, left: w.remainingMonthlyCredits ?? 0, resetsAt: w.monthlyResetsAt ?? null }
    : null;
  const free = w.freeCredits > 0 || w.freeCreditsTotal > 0
    ? { id: "free", total: w.freeCreditsTotal ?? null, left: w.freeCredits ?? 0, until: w.freeCreditsExpiresAt ?? null }
    : null;
  const extra = w.addOnCredits >= 1 ? { id: "extra", total: null, left: w.addOnCredits } : null;
  const limit = b.configured ? milli(b.dailyLimitUnits) : DEFAULT_DAY;
  const used = milli(b.settledTodayUnits) ?? 0;
  const held = milli(b.outstandingUnits) ?? 0;
  const planName = raw.plan?.name ?? "Free";
  return {
    signedIn: raw.signedIn !== false,
    workspace: raw.workspace?.name ?? null,
    plan: { name: planName, free: !raw.plan || /^free$/i.test(planName), next: raw.plan?.creditsNextStep ?? (raw.plan ? "top_up" : "plan") },
    canManage: raw.role ? raw.role !== "member" : true,
    left: w.totalCredits ?? 0,
    sources: [month, free, extra].filter(Boolean),
    cap: w.allocation ? { total: w.allocation.total, left: w.allocation.left } : null,
    today: {
      set: !!b.configured, limit, used, held,
      left: b.remainingUnits != null ? milli(b.remainingUnits) : Math.max(0, limit - used - held),
      askOver: b.configured ? milli(b.confirmationThresholdUnits) ?? 0 : 0,
    },
    // Not in the payload today. See docs/BACKEND.md.
    firstRun: raw.firstRun ?? null,
    terms: raw.uploadConsent !== false,
    urls: {
      settings: raw.settingsUrl ?? "https://sloosh.ai/mcp#agent-settings",
      credits: "https://sloosh.ai/settings/usage?top-up=1",
      plans: "https://sloosh.ai/pricing",
      home: "https://sloosh.ai",
    },
  };
}

/** What this person can actually spend right now: the tightest of the three limits. */
export function spendable(a) {
  return Math.max(0, Math.min(a.left, a.cap ? a.cap.left : Infinity, a.today.left));
}

/** One word for how the wallet is doing. Order matters: the first true one is the one to fix. */
export function walletState(a) {
  if (!a.signedIn) return "signedout";
  if (a.cap && a.cap.left < 0.5) return "cap";
  if (a.left < 0.5) return "out";
  if (a.today.limit > 0 && a.today.left < 0.5) return "day";
  if (isLow(a)) return "low";
  if (a.firstRun === "ready") return "first";
  return "ok";
}
function isLow(a) {
  const total = a.cap ? a.cap.total : a.sources.reduce((s, x) => s + (x.total ?? x.left), 0);
  const left = a.cap ? a.cap.left : a.left;
  return total > 0 && left / total <= 0.15;
}

/** Real Sloosh quotes, read 22 Dec 2026. In production these come from the quote call. */
export const PRICES = {
  image: { model: "GPT Image 2", id: "gpt-image-2", each: 0.79 },
  video5: { model: "Seedance 2.5", id: "seedance-2.5", each: 17.335 },
  video10: { model: "Seedance 2.5", id: "seedance-2.5", each: 34.67 },
  draft5: { model: "Seedance 2.5 Draft", id: "seedance-2.5-draft", each: 7.71 },
};

/** "That's about 25 images, or 1 video." Uses all credits, not just today's. */
export function buys(a) {
  const pot = a.cap ? Math.min(a.left, a.cap.left) : a.left;
  return {
    images: Math.floor(pot / PRICES.image.each),
    videos: Math.floor(pot / PRICES.video5.each),
  };
}
