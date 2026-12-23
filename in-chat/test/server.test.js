import { test } from "node:test";
import assert from "node:assert/strict";
import { Client } from "@modelcontextprotocol/client";
import { StdioClientTransport } from "@modelcontextprotocol/client/stdio";

const UI = { extensions: { "io.modelcontextprotocol/ui": { mimeTypes: ["text/html;profile=mcp-app"] } } };
/** say: what the person presses above the prompt box. Leave it out for an app with no forms. */
const open = async (person, { ui = false, say, mode = "legacy" } = {}) => {
  const c = new Client({ name: "test", version: "1" }, { capabilities: { ...(ui ? UI : {}), ...(say ? { elicitation: { form: {} } } : {}) }, versionNegotiation: { mode } });
  c.asked = []; if (say) c.setRequestHandler("elicitation/create", async (r) => { c.asked.push(r.params); return say; });
  await c.connect(new StdioClientTransport({ command: process.execPath, args: [process.env.SERVER ?? "server/index.js", `--person=${person}`], stderr: "inherit" }));
  return c;
};
const call = (c, name, args = {}) => c.callTool({ name, arguments: args });
const taste = async (c, kind = "image") => (await call(c, "find_taste", { brief: "serum", kind })).structuredContent.taste;

test("a card app gets one card file, and card-only tools are marked", async () => {
  const c = await open("max", { ui: true });
  const { tools } = await c.listTools();
  assert.deepEqual(tools.map((t) => t.name), ["get_account", "open_home", "find_taste", "create", "research_brand", "reverse_ad", "keep_rule", "show_example", "show_generation", "demo_wallet", "sloosh_refresh", "sloosh_press"]);
  for (const t of tools) { assert.equal(t._meta.ui.resourceUri, "ui://sloosh/card.html"); assert.deepEqual(t._meta.ui.visibility, /^sloosh_/.test(t.name) ? ["app"] : undefined); }
  const res = (await c.readResource({ uri: "ui://sloosh/card.html" })).contents[0];
  assert.equal(res.mimeType, "text/html;profile=mcp-app"); assert.match(res.text, /ui\/initialize/); assert.ok(!/https?:\/\/(?!sloosh\.ai|www\.w3\.org)/.test(res.text.replace(/data:[^"]+/g, "")));
  await c.close();
});
test("create refuses until it has looked", async () => {
  const c = await open("max", { ui: true }); const r = await call(c, "create", { kind: "image" });
  assert.ok(r.isError); assert.match(r.content[0].text, /find_taste/); await c.close();
});
for (const mode of ["legacy", "auto"]) {
  test(`${mode}: the ask lands above the box, and yes starts it at once`, async () => {
    const c = await open("max", { ui: true, mode, say: { action: "accept", content: { pick: "draft" } } });
    const r = await call(c, "create", { kind: "video", taste: await taste(c, "video") });
    assert.equal(c.asked.length, 1); assert.match(c.asked[0].message, /You have 912 credits/); assert.equal(c.asked[0].requestedSchema.properties.pick.oneOf.length, 2);
    assert.equal(r.structuredContent.state, "making"); assert.match(r.structuredContent.card.title, /5 second draft/);
    assert.match((await call(c, "get_account")).content[0].text, /credits/);
    await c.close();
  });
  test(`${mode}: no and closing it both start nothing`, async () => {
    const no = await open("max", { ui: true, mode, say: { action: "decline" } }); assert.equal((await call(no, "research_brand", { brand: "Fernway" })).structuredContent.state, "declined"); await no.close();
    const x = await open("max", { ui: true, mode, say: { action: "cancel" } }); const r = await call(x, "research_brand", { brand: "Fernway" }); assert.equal(r.structuredContent.state, "ask"); assert.match(r.content[0].text, /Nothing started/); await x.close();
  });
}
test("small jobs never ask", async () => { const c = await open("max", { ui: true, say: { action: "accept", content: {} } }); assert.equal((await call(c, "create", { taste: await taste(c) })).structuredContent.state, "making"); assert.equal(c.asked.length, 0); await c.close(); });
test("a block offers fewer, above the box", async () => { const c = await open("low", { ui: true, say: { action: "accept", content: {} } }); const r = await call(c, "create", { count: 4, taste: await taste(c) }); assert.match(c.asked[0].message, /Make 3 instead/); assert.equal(r.structuredContent.state, "making"); await c.close(); });
test("a rule is asked for, then kept", async () => { const c = await open("max", { ui: true, say: { action: "accept", content: {} } }); assert.equal((await call(c, "keep_rule", { rule: "Wet leaves" })).structuredContent.state, "saved"); assert.match(c.asked[0].message, /Wet leaves/); await c.close(); });
test("cards but no forms: the card asks, refuses the model, takes the press", async () => {
  const c = await open("max", { ui: true });
  const r = await call(c, "create", { kind: "video", taste: await taste(c, "video") });
  assert.equal(r.structuredContent.state, "ask"); const { pass } = r._meta.sloosh, job = r.structuredContent.job;
  assert.ok(!JSON.stringify([r.content, r.structuredContent]).includes(pass));
  assert.ok((await call(c, "create", { job, confirmed: true })).isError);
  assert.ok((await call(c, "sloosh_press", { press: "approve", job })).isError);
  const y = await call(c, "sloosh_press", { press: "approve", job, pass, pick: 1 }); assert.equal(y.structuredContent.state, "making"); assert.match(y.structuredContent.card.title, /5 second draft/);
  await c.close();
});
test("neither: the whole card arrives as words and yes works in chat", async () => {
  const c = await open("max");
  assert.match((await call(c, "get_account")).content[0].text, /912 credits left[\s\S]*This month[\s\S]*Refills 12 Jan[\s\S]*Today/);
  const b = await call(c, "find_taste", { brief: "serum", kind: "video" }); assert.match(b.content[0].text, /Pinterest/);
  const r = await call(c, "create", { kind: "video", taste: b.structuredContent.taste });
  assert.match(r.content[0].text, /34\.7 credits/);
  assert.equal((await call(c, "create", { job: r.structuredContent.job, confirmed: false })).structuredContent.state, "ask");
  assert.equal((await call(c, "create", { job: r.structuredContent.job, confirmed: true })).structuredContent.state, "making");
  await c.close();
});
test("every example opens, and wallets switch", async () => {
  const c = await open("first", { ui: true }); const names = (await c.listTools()).tools.find((t) => t.name === "show_example").inputSchema.properties.name.enum;
  for (const name of [undefined, ...names]) assert.ok((await call(c, "show_example", name ? { name } : {})).structuredContent.card.title, name);
  assert.match((await call(c, "get_account")).content[0].text, /20 credits left/); assert.match((await call(c, "demo_wallet", { person: "out" })).structuredContent.card.title, /./); await c.close();
});
