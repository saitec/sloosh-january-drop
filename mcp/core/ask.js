// One question, put above the prompt box by the chat app itself.
// The card is only the fallback, for apps that can't show a form.
import { fmtCost, fmtLeft } from "./wallet.js";

/** Job or card -> { message, options:[{id,label}], yes, no }. Null when nothing needs asking. */
export function toPrompt(card, { job, a } = {}) {
  if (job?.state === "ask") {
    const free = job.decision?.why === "firstrun", o = free ? [] : job.options ?? [], after = fmtLeft(Math.max(0, a.left - job.cost));
    const price = (x) => `${x.upTo ? "up to " : ""}${fmtCost(x.cost)} credits`;
    const pay = free ? `You pay ${fmtLeft(a.left)} credits. We cover the rest, once.` : o.length ? `You have ${fmtLeft(a.left)} credits.` : `${fmtCost(job.cost)} credits. You'd have ${after} left.`;
    return { message: `${job.ask ?? `Make ${job.title}`}? ${pay}`, options: o.map((x) => ({ id: x.id, label: free || o.every((y) => y.cost === o[0].cost) ? x.label : `${x.label}, ${price(x)}` })), same: o.length && o.every((y) => y.cost === o[0].cost) && !free ? `${fmtCost(o[0].cost)} credits` : null, yes: "Make it", no: "Not now" };
  }
  if (job?.state === "blocked" && job.decision?.fits) {
    const f = job.decision.fits;
    return { message: `That's more than you can spend now. Make ${f.count} instead, for ${fmtCost(f.cost)} credits?`, options: [], yes: `Make ${f.count}`, no: "Not now", fewer: true };
  }
  const yes = card?.acts.find((x) => x.kind !== "quiet"), no = card?.acts.find((x) => x.kind === "quiet");
  if (card?.look !== "ask" || !yes) return null;
  return { message: card.title + (yes.cost ? ` ${yes.cost} credits.` : ""), options: (card.choices ?? []).map(([id, sub]) => ({ id, label: `${id}, ${sub.toLowerCase()}` })), yes: yes.label, no: no?.label ?? "Not now" };
}
export const promptWords = (p) => p.same ? `${p.message.replace(/ You have.*/, "")} ${p.same}.${p.message.match(/ You have.*/)?.[0] ?? ""}` : p.message;

/** The same question as a form the chat app draws. One field at most, so one press answers it. */
export function toForm(p) {
  const pick = { type: "string", title: "Pick one", oneOf: p.options.map((o) => ({ const: o.id, title: o.label })), default: p.options[0]?.id };
  return { message: promptWords(p), requestedSchema: { type: "object", properties: p.options.length > 1 ? { pick } : {}, ...(p.options.length > 1 ? { required: ["pick"] } : {}) } };
}
