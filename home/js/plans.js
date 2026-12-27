/* Say what you'll make, and one plan answers. Every number comes from data/plans.js. #plans/42 arrives needing 42 credits. */
import { $, $$, button, credits, store, log, need } from './lib.js';
import { PLANS, planOf, money, onSale } from '../data/plans.js';
export const title = () => 'Plans';
const FILM = 5 * PLANS.rate.kling;
export function render(el, arg) {
  const short = +arg || 0, want = { films: Math.max(6, Math.ceil(short / FILM)), pics: 40 }; let yearly = false, picked = '', pile = null, gone = false;
  log('plans_open', { need: short });
  const slider = (id, name, max, step, v) => `<label class="sl" for="${id}"><span>${name}</span><output for="${id}" data-${id}></output><span data-slot="slider"><span data-slot="slider-track"><span data-slot="slider-range"></span></span><span data-slot="slider-thumb"></span><input type="range" class="range" id="${id}" min="0" max="${max}" step="${step}" value="${v}"></span></label>`;
  el.innerHTML = `<div class="plan"><section class="plan-a"><h1 class="t-head" tabindex="-1">What will you make?</h1>${slider('films', 'Films a month', 50, 1, want.films)}${slider('pics', 'Pictures a month', 400, 5, want.pics)}<div class="pile" aria-hidden="true"></div><p class="t-title need"><b data-need></b></p></section>
    <section class="plan-b" data-theme="yellow" aria-live="polite"></section></div>
    <section class="all"><div class="all-h"><h2 class="t-title">All four</h2><div data-slot="toggle-group" role="group" aria-label="Billing">${[['', 'Monthly'], [1, 'Yearly']].map(([v, n]) => `<button type="button" data-slot="toggle-group-item" data-bill="${v}">${n}</button>`).join('')}</div></div><div class="four"></div><p class="t-small">${onSale() ? `New Year sale until ${new Date(PLANS.saleEnds + 'T12:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })}. ` : ''}Every plan has every model, works in your agent, and can be topped up.</p></section>`;
  const draw = () => {
    const c = Math.ceil(want.films * FILM + want.pics * PLANS.rate.picture), fit = PLANS.plans.find(p => p.credits >= c) || PLANS.plans.at(-1), p = planOf(picked) || fit, m = money(p, yearly), over = c - p.credits, mine = store.get('plan') === p.k;
    $('[data-films]', el).textContent = want.films; $('[data-pics]', el).textContent = want.pics; $('[data-need]', el).innerHTML = `${credits(c).replace('class="vh"', '')} a month`;
    for (const i of $$('.range', el)) i.parentElement.style.setProperty('--v', i.value / i.max); heap(c);
    $('.plan-b', el).innerHTML = `<div><h2 class="t-shout">${p.name}</h2><p class="t-title">${credits(p.credits).replace('class="vh"', '')} a month${p.seats > 1 ? ', per seat' : ''}</p></div><img class="critter" src="kit/critters/${over > 0 ? 'mouse-wow' : { lite: 'mouse', creator: 'cat', pro: 'dog-up', max: 'hen' }[p.k]}.webp" alt=""><div><p class="cost"><b>${m.big}</b> ${m.per}</p><p class="t-body">${m.sub}${over > 0 ? `. Plus about $${Math.ceil(over / PLANS.topUp)} to top up` : ''}.</p>${mine ? button('check', 'This is your plan', { variant: 'outline' }) : button('next', `Get ${p.name}`, { href: 'https://sloosh.ai/pricing', attrs: `data-get="${p.k}"` })}</div>`;
    $$('[data-bill]', el).forEach(b => { const on = !!b.dataset.bill === yearly; b.setAttribute('aria-pressed', on); b.dataset.state = on ? 'on' : 'off'; });
    $('.four', el).innerHTML = PLANS.plans.map(q => { const n = money(q, yearly); return `<button type="button" data-plan="${q.k}" aria-pressed="${q === p}"><b>${q.name}</b><span class="cost"><b>${n.big}</b> ${n.per}</span><span>${credits(q.credits)}</span><small>${n.sub}</small></button>`; }).join('');
  };
  /* The pile. The real one is ../coin, used once page.mjs has found it (data-coin on html); otherwise rows of flat coins. */
  const TOP = 50 * FILM + 400 * PLANS.rate.picture, box = $('.pile', el);
  const heap = c => { const part = c / TOP; if (pile) return pile.set(Math.max(1, Math.round(part * pile.max))); box.innerHTML = credits('').repeat(Math.max(1, Math.round(part * 60))); };
  if (document.documentElement.dataset.coin) need('../coin/coin.js').then(ok => {
    if (gone || !ok) return; box.innerHTML = '<canvas></canvas>'; try { pile = window.Coin.pile(box.firstChild); } catch { box.innerHTML = ''; } draw();
  });
  el.addEventListener('input', e => { if (e.target.id in want) { want[e.target.id] = +e.target.value; picked = ''; draw(); } });
  el.addEventListener('click', e => {
    const b = e.target.closest('[data-plan],[data-bill],[data-get]'); if (!b) return; const d = b.dataset;
    if (d.plan) { picked = d.plan; log('plan_pick', { k: picked }); draw(); $(`[data-plan=${picked}]`, el).focus(); } else if (d.get) log('checkout_click', { k: d.get }); else { yearly = !!d.bill; draw(); }
  });
  draw(); return () => { gone = true; };
}
