import { mock } from "bun:test";
import { GlobalWindow, PropertySymbol } from "happy-dom";

// `server-only` throws outside Next's react-server build; tests import server
// modules directly, so the guard is a no-op here.
mock.module("server-only", () => ({}));
// next/font is a build-time transform with no runtime exports.
mock.module("next/font/local", () => ({
  default: () => ({ className: "", variable: "font-local", style: {} }),
}));

/**
 * Preloaded for every bun test in this app (bunfig.toml), as apps/sloosh does:
 * React DOM decides whether a DOM exists when it is first imported, so a
 * window installed per file comes too late. A test about server rendering
 * hides the window itself with `withoutWindow`.
 */
const win = new GlobalWindow({
  url: "https://memory.local.app.dev.sloosh.ai/",
});
const w = win as unknown as Record<string, unknown>;
const g = globalThis as unknown as Record<string, unknown>;

const names = [
  "window",
  "document",
  "navigator",
  "location",
  "history",
  "localStorage",
  "sessionStorage",
  "Node",
  "NodeFilter",
  "DocumentFragment",
  "MutationObserver",
  "ResizeObserver",
  "IntersectionObserver",
  "getComputedStyle",
  "requestAnimationFrame",
  "cancelAnimationFrame",
  "matchMedia",
  "Image",
  // Every element and event class: happy-dom rejects an event built from
  // Bun's own classes.
  ...Object.getOwnPropertyNames(win).filter((k) =>
    /^(HTML|SVG)?\w*Element$|Event$/.test(k),
  ),
];
for (const k of names) {
  const v = w[k];
  g[k] = typeof v === "function" && !/^[A-Z]/.test(k) ? v.bind(win) : v;
}
g.window = win;
g.document = win.document;

/**
 * happy-dom 20 holds each MutationObserver's callback in a WeakRef and nothing
 * else, so the first GC after `observe()` silently ends every observer in the
 * run. Hold it strongly while the node keeps the listener, as a browser does.
 * Drop this once happy-dom is >= 20.14.5, which holds it itself.
 */
const observe = win.MutationObserver.prototype.observe;
win.MutationObserver.prototype.observe = function (target, options) {
  observe.call(this, target, options);
  const listeners = (target as unknown as Record<symbol, unknown>)[
    PropertySymbol.mutationListeners
  ] as { callback: { deref(): unknown } }[];
  for (const l of listeners) {
    const fn = l.callback instanceof WeakRef ? l.callback.deref() : null;
    if (fn) l.callback = { deref: () => fn };
  }
};

/** Runs `fn` as the server would see it: no window. */
export function withoutWindow<T>(fn: () => T): T {
  const saved = g.window;
  delete g.window;
  try {
    return fn();
  } finally {
    g.window = saved;
  }
}

/**
 * No test reaches the network. A request a test did not stub stays pending
 * (none waits for it); a test that needs a response stubs `fetch` itself.
 */
const realFetch = globalThis.fetch;
const passThrough = /^(data|blob):|^https?:\/\/(localhost|127\.0\.0\.1)[:/]/i;
const offlineFetch = (input: RequestInfo | URL, init?: RequestInit) => {
  const url =
    typeof input === "string"
      ? input
      : input instanceof URL
        ? input.href
        : input.url;
  if (passThrough.test(url)) return realFetch(input, init);
  return new Promise<Response>(() => {});
};
globalThis.fetch = Object.assign(offlineFetch, realFetch) as typeof fetch;
