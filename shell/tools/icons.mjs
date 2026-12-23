// Lucide (ISC) path data for the names the Shell uses. node icons.mjs <lucide-react dir> > site/shell/icons.js
import { readFileSync } from "node:fs";
const dir = process.argv[2] + "/dist/esm/icons/";
const names = { left: "arrow-left", right: "arrow-right", up: "arrow-up", down: "arrow-down", check: "check", x: "x", plus: "plus", minus: "minus", bag: "shopping-bag", store: "store", team: "layout-dashboard", work: "kanban", review: "circle-check-big", chart: "chart-column", table: "table-2", eye: "eye", edit: "pencil", undo: "undo-2", redo: "redo-2", send: "arrow-up", copy: "copy", save: "download", code: "code", map: "map", trash: "trash-2", wide: "move-horizontal", more: "ellipsis", folder: "folder", spark: "sparkles", clock: "clock", users: "users", brush: "paintbrush", wrench: "wrench", back: "corner-up-left", box: "package", target: "target", link: "link", restart: "rotate-ccw", megaphone: "megaphone", rocket: "rocket", chat: "message-circle", menu: "panel-left", top: "panel-top", open: "external-link" };
const out = {};
for (const [k, file] of Object.entries(names)) {
  const m = readFileSync(dir + file + ".js", "utf8").match(/__iconNode = (\[[\s\S]*?\]);\s*\n?const/);
  if (!m) throw new Error(file);
  out[k] = new Function("return " + m[1])().map(([t, { key, ...a }]) => `<${t} ${Object.entries(a).map(([n, v]) => `${n}="${v}"`).join(" ")}/>`).join("");
}
console.log(`// Lucide icons (ISC). Made by tools/icons.mjs.\nexport const ICONS = ${JSON.stringify(out, null, 1)};\nexport const icon = (n) => \`<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">\${ICONS[n] ?? ""}</svg>\`;`);
