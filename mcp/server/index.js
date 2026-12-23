#!/usr/bin/env node
// The Sloosh demo server. Nothing here spends real credits or calls Sloosh.
//   node server/index.js                 for apps that start it themselves
//   node server/index.js --http          for a local address, http://127.0.0.1:4720/mcp
//   --person=max|low|out|first|day|cap   whose pretend wallet it runs on
import { existsSync, readFileSync, realpathSync } from "node:fs";
import { createServer } from "node:http";
import { randomBytes } from "node:crypto";
import { fileURLToPath } from "node:url";
import { McpServer, createMcpHandler, createRequestStateCodec, inputRequired, inputResponse } from "@modelcontextprotocol/server";
import { serveStdio } from "@modelcontextprotocol/server/stdio";
import { toNodeHandler, localhostHostValidation, localhostOriginValidation } from "@modelcontextprotocol/node";
import { z } from "zod";
import { Harness, askInWords, LOOK_TIME } from "../core/harness.js";
import { card, DEMO, JOBS, PEOPLE } from "../core/cards.js";
import { INLINE } from "../core/plus.js";
import { toForm } from "../core/ask.js";
import { fmtLeft } from "../core/wallet.js";

const CARD = "ui://sloosh/card.html", MIME = "text/html;profile=mcp-app";
const page = ["../dist/card.html", "./card.html"].map((p) => new URL(p, import.meta.url)).find((u) => existsSync(u));
const html = readFileSync(page, "utf8");
const arg = (k, d) => process.argv.find((a) => a.startsWith(`--${k}=`))?.split("=")[1] || d;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const key = randomBytes(32);

export function build(box) {
  const codec = createRequestStateCodec({ key, ttlSeconds: 1800 });
  const server = new McpServer({ name: "sloosh", title: "Sloosh", version: "0.2.0" }, {
    instructions: [
      "This is a demo: pretend credits, sample pictures.",
      "Look first, always. Call find_taste before create, then say in one line what you took from the finds. create refuses without it.",
      "Never ask about credits in your own words when a question or a card already asks. Only the person can say yes.",
      "Never repeat what a card shows. Never poll: cards follow their own run.",
      "When they like a result, offer keep_rule.",
      "To show what fits in the chat, call show_example.",
    ].join(" "),
    requestState: { verify: codec.verify },
  });
  const h = () => box.h;
  // Newer apps send their abilities with every call, older ones once at the start.
  let mine = null;
  const can = () => mine ?? server.server.getClientCapabilities() ?? {};
  const cards = () => !!can().extensions?.["io.modelcontextprotocol/ui"]?.mimeTypes?.includes(MIME);
  // An empty elicitation object means forms. Asked fresh every call, because apps can change.
  const forms = () => { const e = can().elicitation; return !!e && (!!e.form || !e.url); };

  const answer = (r) => ({
    // Words always go out. A card app gets one instruction; a terminal gets the whole card as text.
    content: [{ type: "text", text: cards() ? `${r.text.split("\n")[0]}\n${r.say}` : [r.text, r.say, r.state === "ask" && !r.closed ? `${askInWords(r.card)} Then call create with job "${r.job}" and confirmed true.` : ""].filter(Boolean).join("\n\n") }],
    structuredContent: { card: r.card, job: r.job, state: r.state, seq: r.seq, ...(r.taste ? { taste: r.taste } : {}) },
    _meta: r.pass ? { sloosh: { pass: r.pass } } : {}, // for the card only: apps keep _meta away from the model
  });
  /** Ask above the prompt box when the app can. Otherwise the card asks, and then words. */
  async function settle(r) {
    const p = r.job && ["ask", "blocked", "rule"].includes(r.state) ? h().prompt(r.job) : null;
    if (!p || !forms()) return answer(r);
    return inputRequired({ inputRequests: { ok: inputRequired.elicit(toForm(p)) }, requestState: await codec.mint({ job: r.job }) });
  }
  /** The second visit: the app brought back what the person pressed. */
  function pressed(ctx) {
    const got = inputResponse(ctx.mcpReq.inputResponses, "ok");
    if (got.kind !== "elicit") return null;
    const { job } = ctx.mcpReq.requestState();
    if (got.action === "accept") return answer(h().accept(job, got.content?.pick));
    if (got.action === "decline") return answer(h().press("decline", job));
    return answer({ ...h().refresh(job), closed: true, say: "They closed the question. Nothing started. Leave it unless they bring it up." });
  }
  const tool = (name, title, description, inputSchema, run, x = {}) => server.registerTool(name, {
    title, description, inputSchema: z.object(inputSchema),
    annotations: x.paid ? { readOnlyHint: false, destructiveHint: false, openWorldHint: true } : { readOnlyHint: true, openWorldHint: false },
    _meta: { ui: { resourceUri: CARD, ...(x.hidden ? { visibility: ["app"] } : {}) } },
  }, async (q, ctx) => {
    mine = ctx.mcpReq.envelope?.["io.modelcontextprotocol/clientCapabilities"] ?? null;
    try { return (x.paid && pressed(ctx)) || (await run(q, ctx)); } catch (e) { return { isError: true, content: [{ type: "text", text: e.message }] }; }
  });

  server.registerResource("Sloosh card", CARD, { mimeType: MIME, description: "Every Sloosh card" }, async () => ({
    contents: [{ uri: CARD, mimeType: MIME, text: html, _meta: { ui: { prefersBorder: false, csp: { resourceDomains: [], connectDomains: [] } } } }],
  }));

  tool("get_account", "My credits", "Shows credits, plan, today's limit and what that buys. Free.", {}, () => answer(h().account()));
  tool("open_home", "What I can make", "Shows what Sloosh can make, with previews and prices. Free.", {}, () => answer(h().home()));
  tool("find_taste", "Look first", "Always the first step of making anything. Looks through the Warehouse, the Sloosh library, Pinterest, the internet and great work, then shows what it found, what to take and what to leave. Free. Gives back a taste to pass to create.", {
    brief: z.string().max(5000).describe("What the person wants to make, in their words"), kind: z.enum(["image", "video", "episode"]).default("image"),
  }, async ({ brief, kind }) => { const t = h().look(kind, brief); await sleep(LOOK_TIME + 50); return answer(h().refresh(t.job)); });
  tool("create", "Make it", "Makes images, a video or a drama episode. Needs the taste from find_taste. Small jobs start at once. Bigger ones ask the person first: above the prompt box if the app can, in the card if not. Pass job and confirmed only in a chat with neither, after the person said yes.", {
    kind: z.enum(["image", "video", "episode"]).optional(), taste: z.string().optional().describe("From find_taste. Needed for new work"), prompt: z.string().max(5000).optional(),
    count: z.number().int().min(1).max(4).optional().describe("How many images"), seconds: z.union([z.literal(5), z.literal(10)]).optional(),
    model: z.enum(["free", "best"]).optional().describe("free costs nothing"), job: z.string().optional(), confirmed: z.boolean().optional(),
  }, (q) => {
    if (!q.job) return settle(h().create(spec(q), q.taste));
    if (cards() || forms()) throw new Error("The person is being asked already. Wait for their press.");
    return answer(h().confirm(q.job, q.confirmed === true));
  }, { paid: true });
  tool("research_brand", "Growth research", "Studies how a brand grows: traffic, ads, customers, and what to copy. Ten steps, each with a cap. Asks before it spends, and charges only for steps that worked. The demo always studies Fernway, a made-up brand.", { brand: z.string().max(200).describe("Name or website") }, () => settle(h().create({ ...JOBS.research, ask: "Research Fernway" })), { paid: true });
  tool("reverse_ad", "Break down an ad", "Takes one ad apart into beats, with the reason each works. The demo always reads its own sample ad.", { link: z.string().max(500).describe("Link to the ad, or 'sample'") }, () => settle(h().create({ ...JOBS.ad, ask: "Break down this ad" })), { paid: true });
  tool("keep_rule", "Remember this", "Offers to keep something the person liked for next time. Asks them first.", { rule: z.string().max(160).describe("The rule, in a few plain words") }, ({ rule }) => settle(h().rule(rule)), { paid: true });
  tool("show_example", "Show an example", `Shows a sample card. With no name it lists them all. Names: ${INLINE.map(([id, name]) => `${id} (${name})`).join(", ")}.`, { name: z.enum(INLINE.map((x) => x[0])).optional() }, ({ name }) => {
    const c = card(name ?? "examples", h().a, { job: JOBS.images });
    return answer({ card: c, text: h().words(c), say: "A sample. Shown in the card.", job: null, state: null, seq: 0 });
  });
  tool("show_generation", "Show a run", "Shows a run again in a fresh card.", { job: z.string() }, ({ job }) => answer(h().refresh(job)));
  if (box.demo) tool("demo_wallet", "Switch wallet", `Demo only. Starts again as someone else: ${PEOPLE.map(([id, name]) => `${id} (${name})`).join(", ")}.`, { person: z.enum(Object.keys(DEMO)) }, ({ person }) => { box.h = box.demo(person); return answer(h().account()); });
  // Card-only tools. The app must hide these from the model and refuse them from it.
  tool("sloosh_refresh", "Refresh", "Card only.", { job: z.string().nullish() }, ({ job }) => answer(h().refresh(job)), { hidden: true });
  tool("sloosh_press", "Press", "Card only.", { press: z.string(), job: z.string().nullish(), pass: z.string().nullish(), pick: z.number().nullish() }, ({ press, job, pass, pick }) => answer(h().press(press, job, pass, pick ?? 0)), { hidden: true });
  return server;
}

function spec(q) {
  if (q.kind === "video") return q.seconds === 5 ? JOBS.clip : JOBS.video;
  if (q.kind === "episode") return { ...JOBS.episode, ask: "Make the clips" };
  const count = q.count ?? 4, base = q.model === "free" ? JOBS.free : JOBS.images, cost = +(base.each * count).toFixed(3);
  return { ...base, count, cost, title: `${count} image${count > 1 ? "s" : ""}`, outs: base.outs.slice(0, count), options: base.options.map((o) => ({ ...o, cost })) };
}

if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) {
  const demo = (who) => new Harness((DEMO[who] ?? DEMO.max)());
  const box = { demo, h: demo(arg("person", "max")) }; // one pretend wallet for as long as it runs
  if (process.argv.includes("--http")) {
    const port = +arg("port", 4720), node = toNodeHandler(createMcpHandler(() => build(box)));
    const host = localhostHostValidation(), origin = localhostOriginValidation();
    createServer((req, res) => {
      if (!host(req, res) || !origin(req, res)) return;
      if (new URL(req.url, "http://x").pathname !== "/mcp") return void res.writeHead(404).end();
      node(req, res);
    }).listen(port, "127.0.0.1", () => console.error(`Sloosh demo on http://127.0.0.1:${port}/mcp, ${fmtLeft(box.h.a.left)} pretend credits`));
  } else serveStdio(() => build(box));
}
