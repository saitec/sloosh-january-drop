// Draws a flow from core/machine.js. Right angles only, labels off the line.
const W = 140, H = 52, CX = 270, RY = 124, PX = 24, PY = 62, R = 8;
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/'/g, "&#39;");
export function drawMap(f, on, label = f.name) {
  const S = Object.fromEntries(f.states.map((s) => [s[0], { id: s[0], name: s[1], look: s[2], c: s[4], r: s[5], x: PX + s[4] * CX, y: PY + s[5] * RY }]));
  const at = (c, r) => Object.values(S).find((s) => s.c === c && s.r === r);
  const cols = Math.max(...f.states.map((s) => s[4])), rows = Math.max(...f.states.map((s) => s[5]));
  const w = PX * 2 + cols * CX + W, h = PY + rows * RY + H + (f.note ? 46 : 22);
  const has = (a, b) => f.moves.some((m) => m[0] === a && m[1] === b);
  const lanes = {}, lines = [], tags = [];
  const path = (pts) => pts.map(([x, y], i) => {
    if (!i) return `M${x} ${y}`; if (i === pts.length - 1) return `L${x} ${y}`;
    const [px, py] = pts[i - 1], [nx, ny] = pts[i + 1], a = [Math.sign(px - x), Math.sign(py - y)], b = [Math.sign(nx - x), Math.sign(ny - y)];
    return `L${x + a[0] * R} ${y + a[1] * R}Q${x} ${y} ${x + b[0] * R} ${y + b[1] * R}`;
  }).join("");
  for (const [from, to, text, who, route] of f.moves) {
    const a = S[from], b = S[to], both = has(to, from), dc = b.c - a.c, dr = b.r - a.r;
    const ay = a.y + H / 2, by = b.y + H / 2, ax = a.x + W / 2, bx = b.x + W / 2;
    let pts, tx, ty, anchor = "middle";
    if (route === "over") { const y = a.y - 30, x1 = ax + (dc > 0 ? 34 : -34), x2 = bx + (dc > 0 ? -34 : 34); pts = [[x1, a.y], [x1, y], [x2, y], [x2, b.y - 3]]; tx = (x1 + x2) / 2; ty = y - 8; }
    else if (dr === 0) { const o = both ? (dc > 0 ? -11 : 11) : 0; pts = [[dc > 0 ? a.x + W : a.x, ay + o], [dc > 0 ? b.x - 3 : b.x + W + 3, by + o]]; tx = (pts[0][0] + pts[1][0]) / 2; ty = ay + o + (o > 0 ? 17 : -8); }
    else if (dc === 0) { const o = both ? (dr > 0 ? -14 : 14) : 0; pts = [[ax + o, dr > 0 ? a.y + H : a.y], [bx + o, dr > 0 ? b.y - 3 : b.y + H + 3]]; const left = both ? o < 0 : false; tx = ax + o + (left ? -9 : 9); ty = (pts[0][1] + pts[1][1]) / 2 + 3; anchor = left ? "end" : "start"; }
    else if (!at(b.c, a.r)) { pts = [[dc > 0 ? a.x + W : a.x, ay], [bx, ay], [bx, dr > 0 ? b.y - 3 : b.y + H + 3]]; tx = (pts[0][0] + bx) / 2; ty = ay - 8; }
    else { const k = `${a.c}`, n = (lanes[k] = (lanes[k] ?? 0) + 1), x = a.x + W + 14 * (3 - n); pts = [[a.x + W, ay + 9 * n], [x, ay + 9 * n], [x, by], [b.x - 3, by]]; tx = (x + b.x) / 2 + 2; ty = by - 8; }
    lines.push(`<path class="m-line is-${who}" d="${path(pts)}" marker-end="url(#ar-${f.id}-${who === "you" ? "you" : "x"})"/>`);
    tags.push(`<text class="m-tag is-${who}" x="${tx}" y="${ty}" text-anchor="${anchor}">${esc(text)}</text>`);
  }
  const s0 = S[f.start], sx = s0.x + 22;
  const nodes = Object.values(S).map((s) => {
    const end = !f.moves.some((m) => m[0] === s.id);
    return `<g class="m-node is-${s.look}" data-state="${s.id}" role="button" tabindex="0" aria-pressed="${s.id === on}"><rect x="${s.x}" y="${s.y}" width="${W}" height="${H}" rx="10"/>${end ? `<rect class="m-end" x="${s.x + 4}" y="${s.y + 4}" width="${W - 8}" height="${H - 8}" rx="7"/>` : ""}<circle cx="${s.x + 19}" cy="${s.y + H / 2}" r="5"/><text x="${s.x + 32}" y="${s.y + H / 2 + 4.5}">${esc(s.name)}</text></g>`;
  }).join("");
  const mk = (n, c) => `<marker id="ar-${f.id}-${n}" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="8" markerHeight="8" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 .5 7 4 0 7.5z" fill="${c}"/></marker>`;
  return `<svg class="map" viewBox="0 0 ${w} ${h}" style="min-width:${Math.round(w * 0.74)}px;max-width:${w * 1.1}px" role="group" aria-label="${esc(label)} state map"><title>${esc(label)}: ${esc(f.line)}</title><defs>${mk("you", "#0A0A0A")}${mk("x", "#77736A")}</defs>
<circle cx="${sx}" cy="${s0.y - 34}" r="6" fill="#0A0A0A"/><path class="m-line is-you" d="M${sx} ${s0.y - 28}V${s0.y - 3}" marker-end="url(#ar-${f.id}-you)"/>
${lines.join("")}${tags.join("")}${nodes}${f.note ? `<text class="m-note" x="${PX}" y="${h - 12}">${esc(f.note)}</text>` : ""}</svg>`;
}
