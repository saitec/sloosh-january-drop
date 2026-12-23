// The spending gate. Every paid request goes through this list, in this order.
// The first rule that objects wins, and it must name one way through.
import { fmtCost, fmtLeft } from "./wallet.js";

export const FIRST_RUN_CAPS = { video: 40, space: 100 }; // the web app's own caps

/**
 * @returns {{go:"start"|"ask"|"block", why:string, free?:boolean, covered?:number, short?:number, fits?:{count:number,cost:number}|null}}
 */
export function decide(a, job) {
  const cost = job.cost;
  if (!a.signedIn) return block("signedout");
  if (job.usesUploads && !a.terms) return block("terms");
  if (job.needsPlan && a.plan.free) return block("plan");
  if (job.keyBroken) return block("key");
  if (cost <= 0) return { go: "start", why: "free", free: true };

  // Who pays. The first run on us covers what the balance can't, up to its cap.
  let pay = cost, covered = 0;
  if (cost > a.left) {
    const cap = FIRST_RUN_CAPS[job.kind];
    if (a.firstRun === "ready" && cap && cost <= cap) { covered = cost - a.left; pay = a.left; }
    else return { ...block("out"), short: cost - a.left, fits: fit(job, a.left) };
  }
  if (a.cap && pay > a.cap.left) return { ...block("cap"), short: pay - a.cap.left, fits: fit(job, a.cap.left) };
  if (pay > a.today.left) return { ...block("day"), short: pay - a.today.left, fits: fit(job, a.today.left) };
  if (covered > 0) return { go: "ask", why: "firstrun", covered };
  if (pay > a.today.askOver) return { go: "ask", why: a.today.set ? "over" : "nolimit" };
  return { go: "start", why: "under" };
}
function block(why) { return { go: "block", why }; }

/** The smaller version that would fit now, so a block is never a dead end. */
function fit(job, pot) {
  if (!job.each || !(job.count > 1)) return null;
  const count = Math.min(job.count - 1, Math.floor(pot / job.each));
  return count >= 1 ? { count, cost: count * job.each } : null;
}

export const GATES = [
  ["Signed in", "signedout"], ["Media terms", "terms"], ["Plan covers it", "plan"],
  ["Model key works", "key"], ["Enough credits", "out"], ["Team cap", "cap"],
  ["Today's limit", "day"], ["Under your ask limit", "ask"],
];
export { fmtCost, fmtLeft };
