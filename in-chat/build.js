// Joins the card into one HTML file the chat app can load with nothing else to fetch.
import { readFileSync as r, writeFileSync as w, mkdirSync, readdirSync } from "node:fs";
const at = (p) => new URL(p, import.meta.url);
const plain = (p) => r(at(p), "utf8").replace(/^import .*$/gm, "").replace(/^export \{[^}]*\};?$/gm, "").replace(/^export /gm, "");
const type = { webp: "image/webp", mp4: "video/mp4" };
const assets = Object.fromEntries(readdirSync(at("assets/")).filter((f) => /\.(webp|mp4)$/.test(f)).map((f) => [f, `data:${type[f.split(".").pop()]};base64,${r(at("assets/" + f)).toString("base64")}`]));
const js = `window.__ASSETS__=${JSON.stringify(assets)};\n${plain("core/render.js")}\n${plain("core/live.js")}\n${plain("core/bits.js")}\n${plain("core/taste.js")}\n${plain("card/bridge.js")}\n${plain("card/main.js")}`;
mkdirSync(at("dist/"), { recursive: true });
w(at("dist/card.html"), r(at("card/card.html"), "utf8").replace("/*CSS*/", () => r(at("card/card.css"), "utf8")).replace("/*JS*/", () => js));
console.log("card.html", Math.round(r(at("dist/card.html")).length / 1024) + " KB");
// The page: same files the server uses, copied so it can be published as they are.
import { cpSync, rmSync } from "node:fs";
rmSync(at("dist/site/"), { recursive: true, force: true });
for (const d of ["core", "web", "assets"]) cpSync(at(d + "/"), at(`dist/site/${d}/`), { recursive: true });
cpSync(at("card/card.css"), at("dist/site/card/card.css")); cpSync(at("web/index.html"), at("dist/site/index.html")); rmSync(at("dist/site/web/index.html"));
