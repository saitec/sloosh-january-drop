/* What you see while something is made. The states live in run.js; this only draws them. */
import { $, esc, icon, button, credits, dialog, media, calm, toast, log } from './lib.js';
import { runOf } from '../data/plans.js';
import { WAREHOUSE } from '../data/apps.js';
import { agentButton, handOff, refine } from './agent.js';
import { state as sign } from './words.js';
import * as run from './run.js';

let open = null; /* { s, el, recipe } */
export function openRun(s, recipe) {
  const j = run.get(s.k); log('run_ask', { k: s.k }); if (/idle|failed/.test(j.state)) run.ask(s.k, runOf(s));
  const el = dialog(`<button type="button" data-slot="dialog-close" data-act="close" aria-label="Close">${icon('x')}</button><div class="rn"></div>`, { kind: 'run', label: `Run ${s.name} on Sloosh`, onclose: () => { open = null; run.cancel(s.k); } });
  open = { s, el, recipe }; draw();
}
const show = s => `<div class="rn-v" style="--r:${s.r}">${s.film ? `<video src="${media(s.m + (s.one ? '' : '-loop') + '.mp4')}" poster="${media(s.m + '.webp')}" muted loop playsinline aria-hidden="true"></video>` : `<img src="${media(s.m + '.webp')}" alt="">`}</div>`;
function draw() {
  const { s, el, recipe } = open, k = s.k, j = run.get(k), w = j.what || runOf(s), box = $('.rn', el), short = j.cost != null ? j.cost - run.have() : 0; box.dataset.state = j.state;
  if (/queued|making/.test(j.state)) {
    box.innerHTML = `<div class="rn-sign"><div></div></div><div data-slot="progress" role="progressbar" aria-label="Making it" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><div data-slot="progress-indicator"></div></div>
      <p class="t-body">You can close this. It carries on.</p>${run.backend.preview ? note : ''}${button('box', 'Teach it your brand meanwhile', { href: WAREHOUSE, variant: 'outline' })}`; said = ''; return paint(j);
  }
  if (j.state === 'done') {
    box.innerHTML = `${show(s)}<div class="rn-b"><h2 class="t-head">Here it is.</h2>${run.backend.preview ? note : ''}<div class="duo"><div data-refine></div>${button('again', 'Make another', { variant: 'outline', attrs: 'data-again' })}</div></div>`;
    agentButton($('[data-refine]', box), { only: s.drop === '3d' ? 'chatgpt' : '', variant: 'default', word: 'Refine with', go: a => handOff(a, refine(s, recipe), { k, refine: 1 }) });
  } else if (j.state === 'failed') {
    box.innerHTML = `<div class="rn-sign"><div></div></div><h2 class="t-title">It cost you nothing.</h2><div class="duo">${button('again', 'Try again', { attrs: 'data-again' })}</div>`; sign($('.rn-sign div', box), 'broke', 'That broke.');
  } else {
    const say = `${esc(w.model || 'Sloosh')}${w.secs ? `, ${w.secs} seconds` : ', one picture'}${s.drop && s.model && s.model !== w.model ? `. The original used ${esc(s.model)}.` : ''}`;
    box.innerHTML = `${show(s)}<div class="rn-b"><h2 class="t-head">Make this one?</h2><p class="big-n">${credits(j.cost ?? 0)}</p><p class="t-body">About ${j.cost ?? ''} credits. ${say}</p><div class="duo">${!run.member() ? button('next', 'Continue with free credits', { attrs: 'data-new' }) : short > 0 ? `<p class="t-body" role="status"><b>You’re ${short} short.</b></p>${button('eye', 'See plans', { href: '#plans/' + j.cost })}` : button('play', 'Make it', { attrs: 'data-make' })}</div></div>`;
  }
  const v = $('video', box); if (v && !calm.matches) v.play().catch(() => {});
  $('[data-make]', box)?.addEventListener('click', () => { log('run_start', { k }); run.start(k); });
  $('[data-again]', box)?.addEventListener('click', () => { run.ask(k, runOf(s)); });
  $('[data-new]', box)?.addEventListener('click', async () => { run.wait(k); el.close(); log('signup_click', { from: 'run', k }); (await import('./door.js')).open(); });
}
const note = '<p class="t-body quiet">This is a preview. It shows the original and spends nothing.</p>';
let said = '';
/* Looking. Making it. Nearly. */
function paint(j) {
  if (!open) return; const p = j.p || 0, bar = $('[data-slot=progress]', open.el); if (!bar) return; bar.setAttribute('aria-valuenow', Math.round(p * 100)); bar.firstElementChild.style.transform = `translateX(${(p - 1) * 100}%)`;
  const w = p < .22 ? ['looking', 'Looking.'] : p < .8 ? ['making', 'Making it.'] : ['nearly', 'Nearly.']; if (w[0] !== said) { said = w[0]; sign($('.rn-sign div', open.el), ...w); }
}
run.on((now, was) => {
  const here = open?.s.k === now.k; if (now.state === 'done' && was.state !== 'done') { log('run_done', { k: now.k }); if (!here) import('./spaces.js').then(m => toast('It’s ready.', ['See it', () => openRun(m.find(now.k), {})])); }
  if (now.state === 'failed' && !here) toast('That broke. It cost you nothing.');
  if (here) /queued|making/.test(now.state) && /queued|making/.test(was.state) ? paint(now) : draw();
});
