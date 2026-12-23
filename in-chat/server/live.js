// How today's backend answers become cards. Pure functions, tested against real payload shapes.
// Wire these to the existing gateway calls; the card and the text stay the same.
import { toAccount } from "../core/wallet.js";

export const accountFrom = (getAccount) => toAccount(getAccount);

/** quote_generation's answer + what was asked -> the job the harness routes. */
export function jobFrom(quote) {
  const i = quote.input, cfg = i.modelConfig, count = i.generationCount ?? 1;
  const kind = /^video/.test(i.mode) ? "video" : /^(speech|music|sfx)/.test(i.mode) ? "audio" : "image";
  return {
    kind, noun: kind, count, cost: quote.credits, each: quote.credits / count, model: quote.modelLabel ?? cfg.modelName,
    title: kind === "video" ? `a ${cfg.duration} second video` : count === 1 ? "1 image" : `${count} images`,
    size: [cfg.aspectRatio, kind === "video" ? cfg.duration && `${cfg.duration} seconds` : cfg.resolution].filter(Boolean).join(", "),
    outs: Array(count).fill(null),
  };
}

/** A backend refusal -> the card that explains it. Unknown codes get the plain failed card. */
export const REFUSALS = {
  insufficient_credits: "out", CREDIT_FUNDING_REJECTED: "out", credit_cap_exceeded: "cap", daily_limit: "day",
  ENTITLEMENT_EXCEEDED: "plan", byok_key_unavailable: "key", upload_agreement_required: "terms",
  policy_missing: "nolimit", confirmation_required: "ask", approval_required: "ask", quote_expired: "old",
  content_filter: "filter", real_person_reference: "person", real_people_likeness: "person", CONCURRENCY_LIMIT_REACHED: "busy",
};
export const refusalCard = (code) => REFUSALS[code] ?? "failed";
