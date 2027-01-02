/* Say what you will make, one plan answers. Then everything else, for people who read it all. Every number comes from data/plans.js. */
import { $, $$, esc, icon, button, by, listen, faq, faqPress, loading, step, stop } from './bits.js';
import { credits, need, log, toast, media } from '../../js/lib.js';
import { find, title as nameOf } from '../../js/spaces.js';
import * as D from './desk.js';
const { S, PLANS, planOf, money, onSale } = D, FILM = 5 * PLANS.rate.kling, plain = n => credits(n).replace('class="vh"', '');
const WHO = { lite: 'mouse', creator: 'cat', pro: 'dog-up', max: 'hen' };
const MAKES = [['Pictures', 'Nano Banana 3', 'picture', n => n.toLocaleString('en-US')], ['Film', 'Kling 4.5', 'kling', secs], ['Film', 'Seedance 2.5', 'second', secs]];
function secs(n) { return n < 60 ? `${n} sec` : `${Math.floor(n / 60)} min${n % 60 ? ` ${n % 60} sec` : ''}`; }
const yes = '<span class="ac-eye"><span class="vh">Yes</span></span>', no = '<span class="ac-shut"><span class="vh">No</span></span>';
export const QUESTIONS = [
  ['What is a credit?', 'What making something costs. You see the number before you press.'],
  ['Do credits roll over?', 'Monthly ones don’t. Ones you top up last 12 months.'],
  ['What if I run out?', 'Top up, or wait for next month. Nothing you made goes away.'],
  ['What if something fails?', 'The credits come straight back.'],
  ['Can I leave whenever I like?', 'Yes, in two presses. Your plan runs to the end of what you paid.'],
  ['What happens if I move up?', 'It starts today. You get the bigger month and keep your top ups.'],
  ['And if I move down?', 'It waits until your next payment, so you lose nothing you paid for.'],
  ['How do seats work?', 'One person each, with their own credits every month.'],
  ['Does it work in my chat?', 'Yes, on every plan. It spends the same credits, and you set the limit.']
];
export function render(el, arg) {
  const short = +arg || 0, want = { films: Math.max(6, Math.ceil(short / FILM)), pics: 40 }; let yearly = false, picked = '', pile = null, gone = false, usd = 25, seats = 3, team = 'pro', col = 'creator';
  log('plans_open', { need: short });
  if (S.sim() === 'loading') { el.innerHTML = `<div class="a-page">${loading(4)}</div>`; return; }
  if (S.sim() === 'broken') { el.innerHTML = stop('mouse-wow', 'Prices didn’t load.', button('again', 'Try again', { href: '#pricing' })); return; }
  const slider = (id, name, max, st, v) => `<label class="sl" for="${id}"><span>${name}</span><output for="${id}" data-out="${id}"></output><span data-slot="slider"><span data-slot="slider-track"><span data-slot="slider-range"></span></span><span data-slot="slider-thumb"></span><input type="range" class="range" id="${id}" min="${id === 'usd' ? 5 : 0}" max="${max}" step="${st}" value="${v}"></span></label>`;
  /* #pricing?for=x-702153: the idea they came from, and the way back to it */
  const one = find(S.flag('for') || ''), cost = one && S.costOf(one);
  el.innerHTML = `${one ? `<a class="ac-for" href="#space/${one.k}"><img src="${media(one.m + '.webp')}" alt=""><span><b>${esc(nameOf(one))}</b><small>${S.isFree(one) ? 'Free' : `${cost} credits`}</small></span></a>` : ''}<div data-now></div>
  <div class="plan"><section class="plan-a"><h1 class="t-head" tabindex="-1">What will you make?</h1>${slider('films', 'Films a month', 50, 1, want.films)}${slider('pics', 'Pictures a month', 400, 5, want.pics)}<div class="pile" aria-hidden="true"></div><p class="t-title need"><b data-need></b></p></section><section class="plan-b" aria-live="polite"></section></div>
  <section class="ac-all"><div class="all-h"><h2 class="t-head">Side by side</h2><div data-slot="toggle-group" role="group" aria-label="Billing">${[['', 'Monthly'], ['1', 'Yearly']].map(([v, n]) => `<button type="button" data-slot="toggle-group-item" data-do="bill" data-v="${v}">${n}</button>`).join('')}</div></div>
    <div class="ac-cols" data-slot="toggle-group" role="group" aria-label="Plan">${PLANS.plans.map(p => `<button type="button" data-slot="toggle-group-item" data-do="col" data-v="${p.k}">${p.name}</button>`).join('')}</div>
    <div data-table></div>${onSale() ? `<p class="t-body quiet">New Year sale until ${new Date(PLANS.saleEnds + 'T12:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })}. First seat only.</p>` : ''}</section>
  <div class="ac-half"><section><h2 class="t-head">Just need a few more?</h2>${slider('usd', 'Top up', 500, 5, usd)}<p class="ac-huge" data-top></p><p class="t-body quiet">No plan needed. Good for 12 months.</p><div data-topb></div></section>
  <section><h2 class="t-head">Bringing people?</h2><div data-seats></div></section></div>
  <section class="ac-ask"><h2 class="t-head">Fair questions</h2>${faq(QUESTIONS)}</section>`;
  const draw = () => {
    const c = Math.ceil(want.films * FILM + want.pics * PLANS.rate.picture), fit = PLANS.plans.find(p => p.credits >= c) || PLANS.plans.at(-1), p = planOf(picked) || fit, m = money(p, yearly), over = c - p.credits, b = D.bill(), mine = S.plan(), own = mine === p.k, down = D.paying() && PLANS.plans.indexOf(p) < PLANS.plans.findIndex(x => x.k === mine);
    for (const k of ['films', 'pics']) $(`[data-out=${k}]`, el).textContent = want[k]; $('[data-need]', el).innerHTML = `${plain(c)} a month`;
    for (const i of $$('.range', el)) i.parentElement.style.setProperty('--v', (i.value - i.min) / (i.max - i.min)); heap(c);
    $('.plan-b', el).innerHTML = `<div><h2 class="t-shout">${p.name}</h2><p class="t-title">${plain(p.credits)} a month${p.seats > 1 ? ', per seat' : ''}</p></div><img class="critter" src="kit/critters/${over > 0 ? 'mouse-wow' : WHO[p.k]}.webp" alt=""><div>${own && !b.ends && b.yearly === yearly ? `<p class="t-title">You’re already here.</p>${button('gear', 'See your bill', { href: '#settings/billing' })}` : `<p class="cost"><b>${m.big}</b> ${m.per}</p><p class="t-body">${m.sub}${over > 0 ? `. Plus about $${Math.ceil(over / PLANS.topUp)} to top up` : ''}.</p>${own && b.ends ? by('undo', `Keep ${p.name}`, 'keep', { variant: 'default' }) : button('next', `${down ? 'Move to' : 'Get'} ${p.name}`, { href: `#pay/${p.k}${yearly && p.year ? '?yearly=1' : ''}` })}`}</div>`;
    $$('[data-do=bill]', el).forEach(x => { const on = !!x.dataset.v === yearly; x.setAttribute('aria-pressed', on); x.dataset.state = on ? 'on' : 'off'; });
    now(); table(p); tops(); room();
  };
  const now = () => { const b = D.bill(), p = planOf(S.plan()), box = $('[data-now]', el); box.innerHTML = !D.paying() ? '' : `<p class="ac-now${b.due ? ' is-bad' : ''}" role="status">${b.due ? `<span>Your card was refused on ${D.day(b.due)}.</span>${button('card', 'Fix it', { href: '#settings/billing', size: 'sm' })}` : b.ends ? `<span>${p.name} stops on ${D.day(b.ends, 1)}.</span>${by('undo', 'Keep it', 'keep', { size: 'sm' })}` : b.next ? `<span>You move to ${planOf(b.next.k).name} on ${D.day(D.renews(b), 1)}.</span>${by('undo', `Stay on ${p.name}`, 'stay', { size: 'sm' })}` : `<span>You’re on ${p.name}, with ${plain(Math.floor(S.credits()))} left.</span>`}</p>`; };
  const table = p => {
    const mine = S.plan(), cells = f => PLANS.plans.map(q => `<td data-slot="table-cell" data-col="${q.k}"${q === p ? ' data-pick' : ''}>${f(q)}</td>`).join(''), row = (n, f, more = '') => `<tr data-slot="table-row"><th scope="row">${n}${more ? `<small>${more}</small>` : ''}</th>${cells(f)}</tr>`;
    $('[data-table]', el).innerHTML = `<table class="ac-table" data-show="${col}"><thead><tr><td></td>${PLANS.plans.map(q => { const m = money(q, yearly); return `<th scope="col" data-col="${q.k}"${q === p ? ' data-pick' : ''}><button type="button" data-do="pick" data-v="${q.k}" aria-pressed="${q === p}"><b>${q.name}</b><span class="cost"><b>${m.big}</b></span><small>${m.per}<br>${m.sub}</small></button></th>`; }).join('')}</tr></thead><tbody>
      ${row('Credits a month', q => `<b>${credits(q.credits)}</b>`, 'On Pro and Max, for each person')}${MAKES.map(([n, model, r, say]) => row(n, q => say(Math.floor(q.credits / PLANS.rate[r])), `If it’s all ${model}`)).join('')}
      ${row('Every model, up to 4K', () => yes)}${row('Works in your chat', () => yes)}${row('Top ups', () => yes)}${row('Many at once', q => q.seats > 1 ? yes : no, 'One Space, a whole list')}${row('People', q => q.seats > 1 ? `Up to ${q.seats}` : 'Just you')}
      <tr class="ac-get"><td></td>${cells(q => q.k === mine && !D.bill().ends ? '<b>Your plan</b>' : button('next', q.name, { href: `#pay/${q.k}${yearly && q.year ? '?yearly=1' : ''}`, variant: 'secondary', size: 'default', attrs: `aria-label="Get ${q.name}"` }))}</tr></tbody></table>`;
    $$('[data-do=col]', el).forEach(x => { const on = x.dataset.v === col; x.setAttribute('aria-pressed', on); x.dataset.state = on ? 'on' : 'off'; });
  };
  const tops = () => { $('[data-out=usd]', el).textContent = `$${usd}`; $('[data-top]', el).innerHTML = credits(usd * PLANS.topUp); $('[data-topb]', el).innerHTML = button('plus', 'Top up', { href: `#pay/topup/${usd * PLANS.topUp}`, variant: 'secondary' }); };
  const room = () => { const big = seats > 10, q = D.price(team, { yearly, seats, first: S.plan() !== team }), p = planOf(team); $('[data-seats]', el).innerHTML = `<div class="ac-row"><span>People</span>${step('seat', 'People', seats, 2, 11)}</div><div class="ac-row"><span>Plan</span><div data-slot="toggle-group" role="group" aria-label="Team plan">${['pro', 'max'].map(k => `<button type="button" data-slot="toggle-group-item" data-do="team" data-v="${k}" aria-pressed="${k === team}" data-state="${k === team ? 'on' : 'off'}">${planOf(k).name}</button>`).join('')}</div></div>${big ? '<p class="ac-huge">Let’s talk.</p><p class="t-body quiet">Past ten people, we work it out together.</p>' + button('mail', 'Talk to us', { href: '#contact', variant: 'secondary' }) : `<p class="ac-huge">${D.usd(q.sum)}</p><p class="t-body quiet">${yearly ? 'For the first year' : 'For the first month'}. ${credits(p.credits)} each, every month.</p>${button('team', `Get ${seats} seats`, { href: `#pay/${team}?seats=${seats}${yearly ? '&yearly=1' : ''}`, variant: 'secondary' })}`}`; };
  const TOP = 50 * FILM + 400 * PLANS.rate.picture, box = $('.pile', el);
  const heap = c => { const part = c / TOP; if (pile) return pile.set(Math.max(1, Math.round(part * pile.max))); box.innerHTML = credits('').repeat(Math.max(1, Math.round(part * 60))); };
  if (document.documentElement.dataset.coin) need('../coin/coin.js').then(ok => { if (gone || !ok) return; box.innerHTML = '<canvas></canvas>'; try { pile = window.Coin.pile(box.firstChild); } catch { box.innerHTML = ''; } draw(); });
  const slide = k => i => { want[k] = +i.value; picked = ''; draw(); };
  listen(el, {
    type: { films: slide('films'), pics: slide('pics'), usd: i => { usd = +i.value; i.parentElement.style.setProperty('--v', (usd - 5) / 495); tops(); } },
    press: {
      faq: faqPress, bill: b => { yearly = !!b.dataset.v; draw(); }, col: b => { col = b.dataset.v; draw(); $(`[data-do=col][data-v=${col}]`, el).focus(); }, pick: b => { picked = b.dataset.v; log('plan_pick', { k: picked }); draw(); $(`[data-do=pick][data-v=${picked}]`, el).focus({ preventScroll: true }); },
      team: b => { team = b.dataset.v; room(); }, 'seat-less': () => { seats--; room(); $('[data-do=seat-less]', el)?.focus(); }, 'seat-more': () => { seats++; room(); $('[data-do=seat-more]', el)?.focus(); },
      keep: () => { D.setBill({ ends: 0 }); draw(); toast('Good. Nothing changes.'); }, stay: () => { D.setBill({ next: null }); draw(); toast('Good. Nothing changes.'); }
    }
  });
  if (D.paying() && !short) { picked = S.plan(); col = picked; } draw(); const off = S.on('user', () => { picked = D.paying() ? S.plan() : ''; draw(); });
  return () => { gone = true; off(); };
}
