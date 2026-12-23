// Makes the folder a person can try with nothing to install: dist/sloosh-demo/ and its zip.
// Needs bun for the bundle and @anthropic-ai/mcpb for the Claude desktop file.
import { execFileSync as run } from "node:child_process";
import { cpSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
const out = "dist/sloosh-demo", box = "dist/mcpb";
for (const d of [out, box]) { rmSync(d, { recursive: true, force: true }); mkdirSync(d, { recursive: true }); }
run("node", ["build.js"], { stdio: "inherit" });
run("bun", ["build", "server/index.js", "--target=node", "--format=esm", `--outfile=${out}/sloosh-demo.mjs`], { stdio: "inherit" });
cpSync("dist/card.html", `${out}/card.html`);
cpSync(out, box, { recursive: true });
cpSync("icon/dog-turn.png", `${box}/icon.png`);
writeFileSync(`${box}/manifest.json`, JSON.stringify({
  manifest_version: "0.3", name: "sloosh-demo", display_name: "Sloosh demo", version: "0.2.0", author: { name: "ShopOS" }, icon: "icon.png",
  description: "Try the new Sloosh cards in Claude. Pretend credits, sample pictures. Nothing is charged.",
  server: { type: "node", entry_point: "sloosh-demo.mjs", mcp_config: { command: "node", args: ["${__dirname}/sloosh-demo.mjs", "--person=${user_config.person}"], env: {} } },
  user_config: { person: { type: "string", title: "Whose wallet", description: "max, low, out, first, day or cap", default: "max", required: false } },
  tools_generated: true, compatibility: { platforms: ["darwin", "win32", "linux"], runtimes: { node: ">=20" } },
}, null, 2));
run("bunx", ["@anthropic-ai/mcpb@2.1.2", "pack", box, `${out}/sloosh-demo.mcpb`], { stdio: "inherit" });
writeFileSync(`${out}/START-HERE.md`, `# Try Sloosh in a chat

Pretend credits. Sample pictures. Nothing is charged.

## Claude desktop

1. Double-click \`sloosh-demo.mcpb\`.
2. Press Install.
3. Open a new chat.

## Claude Code

Open a terminal in this folder. Needs Node 20 or newer.

\`\`\`bash
claude mcp add sloosh-demo -- node "$PWD/sloosh-demo.mjs"
\`\`\`

To remove it later:

\`\`\`bash
claude mcp remove sloosh-demo
\`\`\`

## ChatGPT, or Claude on the web

These need a public web address. This runs it on your own computer only:

\`\`\`bash
node sloosh-demo.mjs --http
\`\`\`

It answers at http://127.0.0.1:4720/mcp. Host it before you add it there.

## Say these

1. How many Sloosh credits do I have?
2. Make a 10 second video of my serum
3. Research how Fernway grows
4. Break down the sample ad
5. What can you show me inline?
6. Switch to the free wallet and make 4 images

Look for three things:

- It looks at five places before it makes anything.
- The credit question shows above the prompt box. If your app can't do that, the card asks.
- Every result says what shaped it.

What it finds is a fixed sample. It does not search the web yet.
`);
rmSync("dist/sloosh-demo.zip", { force: true });
run("zip", ["-qr", "sloosh-demo.zip", "sloosh-demo"], { cwd: "dist" });
