// The MCP Apps handshake, by hand: JSON-RPC over postMessage. No library, so the card stays small.
// Spec: modelcontextprotocol/ext-apps, 2026-01-26.
export function connect({ onCard, onHost, onInput }) {
  let id = 0, caps = {}, host = {};
  const waiting = new Map();
  const post = (m) => window.parent.postMessage({ jsonrpc: "2.0", ...m }, "*");
  const ask = (method, params = {}, ms = 20000) => new Promise((ok, no) => {
    const n = ++id; waiting.set(n, { ok, no }); post({ id: n, method, params });
    setTimeout(() => waiting.delete(n) && no(new Error("timeout")), ms);
  });
  const context = (c) => {
    host = { ...host, ...c };
    const r = document.documentElement;
    if (host.theme) { r.dataset.theme = host.theme; r.style.colorScheme = host.theme; }
    for (const [k, v] of Object.entries(host.styles?.variables ?? {})) if (v != null) r.style.setProperty(k, v);
    if (host.styles?.css?.fonts) { let s = document.getElementById("host-fonts"); if (!s) { s = document.createElement("style"); s.id = "host-fonts"; document.head.append(s); } s.textContent = host.styles.css.fonts; }
    onHost?.(host);
  };
  addEventListener("message", (e) => {
    if (e.source !== window.parent) return; // only the chat app may talk to the card
    const m = e.data;
    if (!m || m.jsonrpc !== "2.0") return;
    if (m.id != null && !m.method) { const w = waiting.get(m.id); if (!w) return; waiting.delete(m.id); m.error ? w.no(new Error(m.error.message)) : w.ok(m.result); return; }
    if (m.method === "ui/notifications/tool-result") onCard(m.params, true);
    else if (m.method === "ui/notifications/tool-input") onInput?.(m.params);
    else if (m.method === "ui/notifications/host-context-changed") context(m.params);
    else if (m.method === "ui/resource-teardown" || m.method === "ping") post({ id: m.id, result: {} });
  });
  const ready = ask("ui/initialize", { protocolVersion: "2026-01-26", appInfo: { name: "Sloosh", version: "0.1.0" }, appCapabilities: { availableDisplayModes: ["inline", "fullscreen"] } })
    .then((r) => { caps = r.hostCapabilities ?? {}; context(r.hostContext ?? {}); post({ method: "ui/notifications/initialized", params: {} }); });
  return {
    ready, caps: () => caps, host: () => host,
    call: (name, args) => ask("tools/call", { name, arguments: args }),
    link: (url) => ask("ui/open-link", { url }),
    say: (text) => ask("ui/message", { role: "user", content: [{ type: "text", text }] }, 120000),
    mode: (mode) => ask("ui/request-display-mode", { mode }),
    tell: (text) => ask("ui/update-model-context", { content: [{ type: "text", text }] }),
    save: (contents) => ask("ui/download-file", { contents }, 120000),
    size: (width, height) => post({ method: "ui/notifications/size-changed", params: { width, height } }),
  };
}
