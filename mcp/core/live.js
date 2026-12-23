// What moves inside a card once it is on screen. The page and the server's card share it.
export function wire(root) {
  const hover = (box, i) => {
    const d = JSON.parse(box.dataset.chart), h = box.querySelector(".hair"), N = d.p.length - 1;
    i = Math.max(0, Math.min(N, i)); box.dataset.at = i; h.hidden = false;
    h.style.left = `${(i / N) * 100}%`; h.style.setProperty("--y", `${100 - (d.p[i] / d.top) * 100}%`);
    h.classList.toggle("is-left", i > N / 2); h.firstElementChild.textContent = `${d.l[i]}: ${d.p[i]}${d.u}`;
  };
  root.addEventListener("pointermove", (e) => { const plot = e.target.closest?.(".plot"); if (!plot) return; const r = plot.getBoundingClientRect(), box = plot.parentElement; hover(box, Math.round(((e.clientX - r.left) / r.width) * (JSON.parse(box.dataset.chart).p.length - 1))); });
  root.addEventListener("pointerout", (e) => { const plot = e.target.closest?.(".plot"); if (plot && !plot.contains(e.relatedTarget)) plot.querySelector(".hair").hidden = true; });
  root.addEventListener("keydown", (e) => { const plot = e.target.closest?.(".plot"), by = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (plot && by) { e.preventDefault(); hover(plot.parentElement, +(plot.parentElement.dataset.at ?? 0) + by); } });
  root.addEventListener("input", (e) => { if (e.target.dataset?.compare != null) e.target.parentElement.style.setProperty("--x", `${e.target.value}%`); });
  root.addEventListener("timeupdate", (e) => { const box = e.target.closest?.(".sc-beats"); if (!box) return; const t = e.target.currentTime; box.querySelectorAll("[data-beat]").forEach((b, i) => { const on = t >= +b.dataset.beat && t < +b.dataset.to; b.classList.toggle("is-on", on); box.querySelectorAll(".line i")[i].classList.toggle("is-on", on); }); }, true);
}
/** Clicks that stay inside the card. True when it was one of these. */
export function inside(el, now, paint) {
  const d = el.dataset;
  if (d.tab != null) { now.tab = +d.tab; paint(`[data-tab="${d.tab}"]`); return true; }
  if (d.pick != null || d.choice != null) { const k = d.pick != null ? "pick" : "choice"; now.on = +d[k]; paint(`[data-${k}="${now.on}"]`); return true; }
  if (d.beat != null) { const v = el.closest(".sc-beats").querySelector("video"); v.currentTime = +d.beat + 0.01; v.play().catch(() => {}); return true; }
  if (d.video) { const v = Object.assign(document.createElement("video"), { src: d.video, controls: true, autoplay: true, playsInline: true }), box = document.createElement("div"); box.className = "sc-cell"; box.append(v); el.replaceWith(box); return true; }
  return false;
}
