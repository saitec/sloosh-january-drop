// Turns what is on the page into new HTML, keeping the elements that stay.
// Kept elements can glide to their new place, and focus, scroll and typing are never lost.
// data-key names an element so it is found again. data-js marks one that only scripts touch.
export function morph(el, html) {
  const t = document.createElement("template");
  t.innerHTML = html;
  children(el, t.content);
}
const key = (n) => n.dataset?.key;
function children(a, b) {
  const kept = new Map([...a.children].filter(key).map((c) => [key(c), c]));
  let at = a.firstChild;
  for (const n of [...b.childNodes]) {
    const m = key(n) ? kept.get(key(n)) : at && at.nodeName === n.nodeName && !key(at) ? at : null;
    if (!m) { a.insertBefore(n, at); continue; }
    if (m === at) at = at.nextSibling; else a.insertBefore(m, at);
    patch(m, n);
  }
  while (at) { const next = at.nextSibling; at.remove(); at = next; }
}
function patch(m, n) {
  if (n.nodeType !== 1) { if (m.nodeValue !== n.nodeValue) m.nodeValue = n.nodeValue; return; }
  if ("js" in n.dataset) return;
  for (const { name } of [...m.attributes]) if (!n.hasAttribute(name) && name !== "open") m.removeAttribute(name);
  for (const { name, value } of n.attributes) if (m.getAttribute(name) !== value) m.setAttribute(name, value);
  if (n.nodeName === "INPUT") m.checked = n.checked;
  if (/^(INPUT|TEXTAREA)$/.test(n.nodeName)) { if (m.type !== "radio" && m.type !== "checkbox" && m.value !== n.value) m.value = n.value; } else children(m, n);
}

/** Slides each highlight (.glide) under the chosen child of its parent. Call it after every change. */
export function glide(root) {
  for (const g of root.querySelectorAll(".glide")) {
    const on = [...g.parentElement.children].find((c) => c.matches('[aria-current="true"],[aria-pressed="true"]') || c.querySelector(":scope>input:checked"));
    g.style.opacity = on ? 1 : 0;
    if (!on) continue;
    Object.assign(g.style, { width: on.offsetWidth + "px", height: on.offsetHeight + "px", transform: `translate(${on.offsetLeft}px,${on.offsetTop}px)` });
    if (!g.dataset.js) requestAnimationFrame(() => (g.dataset.js = "ready")); // the first time it is just there
  }
}
