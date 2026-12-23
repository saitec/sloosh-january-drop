// The harness: one job, one card, one road. It owns the money and the clock.
// The demo server and the live page both run this; a real backend swaps the three marked methods.
import { decide } from "./guard.js";
import { canMove } from "./machine.js";
import { card, credits, JOBS } from "./cards.js";
import { toText, askInWords } from "./text.js";
import { NEEDS_TASTE, findsFor } from "./taste.js";
import { toPrompt } from "./ask.js";
import { fmtCost, fmtLeft, PRICES, spendable } from "./wallet.js";

export const ASK_LASTS = 24 * 3600e3; // Sloosh quotes live for a day
const TIME = { image: 6000, video: 9000, space: 12000, research: 14000, ad: 6000, episode: 12000 };
export const LOOK_TIME = 3500;

export class Harness {
  constructor(account, { now = () => Date.now(), id = () => crypto.randomUUID(), rate = 1 } = {}) {
    this.a = account; this.now = now; this.id = id; this.rate = rate; this.jobs = new Map(); this.seq = 0;
  }

  /* --- what the agent can call --- */
  account() { return this.#out(credits(this.a)); }
  home() { return this.#out(card("home", this.a)); }
  /** Step one, always. Free, and it only reads. Real backend: Warehouse search, library, Pinterest, web. */
  look(kind = "image", brief = "") {
    const t = { id: this.id(), taste: true, kind, brief, state: "look", began: this.now() };
    this.jobs.set(t.id, t);
    return this.#show(t);
  }
  /** Something the person liked, kept for next time. Real backend: memory_create_doc. */
  rule(text) {
    const r = { id: this.id(), rule: String(text).slice(0, 160), state: "rule" };
    this.jobs.set(r.id, r);
    return this.#show(r);
  }
  create(want, taste) {
    const spec = { ...(typeof want === "string" ? JOBS[want] : want) };
    const board = this.jobs.get(taste ?? spec.taste);
    if (NEEDS_TASTE.includes(spec.kind)) {
      if (board) this.#tick(board);
      if (board?.state !== "board") throw new Error("Look first. Call find_taste, then create with the taste it gives you.");
      spec.taste = board.id;
    }
    const job = { ...spec, id: this.id(), state: "check", at: this.now() };
    this.jobs.set(job.id, job);
    this.#route(job);
    return this.#show(job);
  }
  /** Chats without cards say yes in words. Same gate, same road. */
  confirm(jobId, confirmed) {
    const job = this.#job(jobId);
    if (job && confirmed && job.state === "ask" && !this.#stale(job)) this.#start(job);
    return this.#show(job);
  }

  /** A yes from the question above the prompt box. The chat app asked, so no pass is needed. */
  accept(jobId, option) {
    let job = this.#job(jobId);
    if (job?.rule) { job.state = "saved"; return this.#show(job); }
    if (job?.state === "blocked" && job.decision.fits) job = this.jobs.get(this.press("fewer", job.id).job);
    this.#tick(job);
    if (job.state === "ask") { this.#choose(job, option); this.#start(job); }
    return this.#show(job);
  }
  prompt(jobId) {
    const job = this.#job(jobId);
    if (job?.rule) return { message: `Remember this for next time? "${job.rule}"`, options: [], yes: "Keep it", no: "Not now" };
    return job ? toPrompt(null, { job, a: this.a }) : null;
  }
  #choose(job, option) {
    const o = job.options?.find((x) => x.id === option) ?? job.options?.[0]; if (!o) return;
    Object.assign(job, o.set, { cost: o.cost, chosen: o.id });
    if (o.set?.outs) job.outs = o.set.outs.slice(0, job.count);
  }

  /* --- what only the card can call --- */
  words(c) { return toText(c); }
  refresh(jobId) { return this.#show(this.#job(jobId)); }
  press(what, jobId, pass, pick = 0) {
    if (what === "credits") return this.account();
    if (what === "home") return this.home();
    const job = this.#job(jobId);
    if (!job) return this.home();
    if (job.rule) { if (what === "approve") job.state = "saved"; else if (what === "decline") job.state = "declined"; return this.#show(job); }
    this.#tick(job);
    if (what === "approve") {
      if (job.state !== "ask") return this.#show(job);            // a second press changes nothing
      if (pass !== job.pass) throw new Error("This press didn't come from the card."); // the model can't press for you
      if (!this.#stale(job)) { this.#choose(job, job.options?.[pick]?.id); this.#start(job); }
    } else if (what === "decline" && job.state === "ask") { job.state = "declined"; job.pass = null; }
    else if (what === "stop" && job.state === "making" && ["image", "space"].includes(job.kind)) {
      const landed = Math.floor(this.#p(job) * job.count);
      this.#settle(job, landed, "stopped");
    } else if (what === "fewer" && job.state === "blocked" && job.decision.fits) {
      const { count, cost } = job.decision.fits;
      return this.create({ ...strip(job), count, cost, title: `${count} ${job.noun}${count > 1 ? "s" : ""}`, outs: job.outs.slice(0, count), options: job.options?.map((o) => ({ ...o, cost })) });
    } else if (what === "again" && ["old", "declined", "stopped", "failed", "done", "blocked"].includes(job.state)) return this.create(strip(job));
    else if (what === "retry" && job.state === "partial") return this.create({ ...strip(job), count: 1, cost: job.each, title: `1 ${job.noun}`, outs: [job.outs.at(-1)], fails: 0, options: undefined });
    return this.#show(job);
  }

  /* --- the road --- */
  #move(job, to) { if (!canMove("make", job.state, to)) throw new Error(`No road from ${job.state} to ${to}`); job.state = to; }
  #route(job) {                                                    // real backend: quote_generation
    const d = decide(this.a, job); job.decision = d;
    if (d.go === "block") return this.#move(job, "blocked");
    if (d.go === "ask") { this.#move(job, "ask"); job.pass = this.id(); job.at = this.now(); return; }
    this.#start(job);
  }
  #start(job) {                                                    // real backend: generate / run_space
    const again = decide(this.a, job);                             // the wallet may have changed since the ask
    if (again.go === "block") { job.decision = again; job.pass = null; job.state = "blocked"; return; }
    job.covered = again.covered ?? 0;
    if (job.covered) this.a.firstRun = "used";
    job.held = Math.max(0, job.cost - job.covered);
    this.#take(job.held);
    this.#move(job, "making"); job.pass = null; job.began = this.now();
  }
  #tick(job) {                                                     // real backend: get_generation
    if (job.taste === true) { if (job.state === "look" && this.#p(job) >= 1) job.state = "board"; return; }
    if (this.#stale(job)) { this.#move(job, "old"); job.pass = null; }
    if (job.state === "making" && this.#p(job) >= 1) {
      const lost = Math.min(job.count, job.fails ?? 0);
      this.#settle(job, job.count - lost, lost === job.count ? "failed" : lost ? "partial" : "done");
    }
  }
  #settle(job, landed, to) {
    // Research holds its cap, then charges only what each finished step cost.
    const keep = job.actual != null && landed ? Math.min(job.held, job.actual) : job.count ? job.held * (landed / job.count) : job.held;
    this.#take(-(job.held - keep)); job.used = keep; job.landed = landed;
    this.#move(job, to);
  }
  #stale(job) { return job.state === "ask" && this.now() - job.at >= ASK_LASTS; }
  #p(job) { return Math.min(1, ((this.now() - job.began) * this.rate) / (job.taste === true ? LOOK_TIME : TIME[job.kind])); }
  #job(id) { return id ? this.jobs.get(id) : [...this.jobs.values()].at(-1); }

  /** Credits that run out soonest go first. Order to confirm with the backend. */
  #take(n) {
    const a = this.a; a.left -= n; a.today.used += n; a.today.left -= n; if (a.cap) a.cap.left -= n;
    const order = [...a.sources].sort((x, y) => (x.id === "free" ? 0 : 1) - (y.id === "free" ? 0 : 1));
    if (n < 0) { const s = order[0]; if (s) s.left -= n; return; }
    for (const s of order) { const d = Math.min(s.left, n); s.left -= d; n -= d; }
  }

  #show(job) {
    if (!job) return this.home();
    if (job.rule) {
      const c = card(job.state, this.a);
      return { ...this.#out({ ...c, title: job.state === "declined" ? "Okay, not keeping it" : c.title, body: c.body.map((b) => b.t === "quote" ? { ...b, text: job.rule } : b) }, job), say: { rule: "The card asks if they want to keep it.", saved: "Kept. It will be used next time.", declined: "Not kept." }[job.state] };
    }
    this.#tick(job);
    if (job.taste === true) {
      const c = card(job.state, this.a, { job, p: this.#p(job) }), f = findsFor(job.kind);
      return { ...this.#out(c, job), taste: job.id, say: job.state === "look" ? "Looking. Wait for the finds." : `Looked in 5 places. Taking: ${f.take}. Leaving: ${f.leave}. Say in one line what you took and why, then call create with taste "${job.id}".` };
    }
    let c = card(job.state, this.a, { job, decision: job.decision, p: job.state === "making" ? this.#p(job) : undefined });
    if (job.state === "done") c = { ...c, wallet: { ...c.wallet, used: job.used } };
    if (job.state === "partial") c = { ...c, wallet: { ...c.wallet, used: job.used } };
    return this.#out(c, job);
  }
  #out(c, job) {
    return { card: c, job: job?.id ?? null, state: job?.state ?? null, seq: ++this.seq, pass: job?.pass ?? null, text: toText(c), say: this.#line(c, job) };
  }
  /** What the agent is told to do next. Facts first, then one instruction. */
  #line(c, job) {
    const left = `${fmtLeft(this.a.left)} credits left`;
    switch (job?.state) {
      case "ask": return `Not started. The card asks the person to approve ${fmtCost(job.cost)} credits. Wait for their press; a yes in chat does not count.`;
      case "making": return "Started. The card follows the run by itself, so don't poll and don't start it again.";
      case "done": return `Finished and shown in the card. Used ${fmtCost(job.used)}, ${left}. Say it's ready in one line, then offer to keep what they liked as a rule.`;
      case "partial": return `${job.landed} of ${job.count} landed. Only those were charged, ${left}.`;
      case "failed": return `It failed and cost nothing. ${left}.`;
      case "blocked": return `Not started: ${job.decision.why}. The card shows the way through. Don't work around it.`;
      case "stopped": return `Stopped by the person. ${left}.`;
      case "declined": return "The person said no. Don't ask again unless they bring it up.";
      case "old": return "The ask is a day old, so nothing ran.";
      default: return `Shown in a card. ${left}, ${fmtLeft(spendable(this.a))} can be spent now.`;
    }
  }
}
const strip = ({ kind, title, noun, count, each, cost, model, size, outs, video, ref, fails, options, taste, ask, actual }) => ({ kind, title, noun, count, each, cost, model, size, outs, video, ref, fails, options, taste, ask, actual });
export { askInWords, PRICES };
