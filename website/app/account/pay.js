/* Paying, pretended. The card is a printed demo card nobody can type into. #pay/pro?seats=3&yearly=1&code=HELLO10, #pay/topup/250, #pay/seats/1 */
import { $, $$, esc, icon, button, by, listen, step, stop, signIn, critter, loading, onward, goOn, remember, swap } from './bits.js';
import { credits, toast } from '../../js/lib.js';
import { select } from '../ui.js';
import * as D from './desk.js';
const { S, PLANS, planOf, onSale } = D;
const LANDS = [['US', 'United States', 0], ['GB', 'United Kingdom', .2], ['DE', 'Germany', .19], ['FR', 'France', .2], ['CA', 'Canada', .05], ['AU', 'Australia', .1]];
const CODES = { HELLO10: { off: .1, say: '10% off this payment.' }, AUTUMN: { say: 'That one ended in autumn.' } };
/* which step of the history this is, where the browser can tell. next: the step they went to from a thank you */
const here = () => window.navigation?.currentEntry?.index ?? -1; let next = -1;
export const plastic = (c = D.card(), name = S.user()?.name || 'Jules') => `<div class="ac-card" data-theme="light" role="img" aria-label="Demo card ending ${c[0]}, expires ${c[1]}"><b>Demo card</b><span>•••• •••• •••• ${c[0]}</span><small><i>${esc(name)}</i><i>${c[1]}</i></small></div>`;
export function render(el, arg) {
  const [k, more] = arg.split('/'), top = k === 'topup', add = k === 'seats', p = top ? null : planOf(add ? S.plan() : k); let gone = false, stage = 'order';
  if (!top && !p) { el.innerHTML = stop('dog-turn', 'Which plan?', button('eye', 'See the plans', { href: '#pricing' })); return; }
  const o = { yearly: !!S.flag('yearly') || add && D.bill().yearly, seats: Math.min(10, Math.max(1, +S.flag('seats') || (add ? +more || 1 : D.bill().plan === k && D.paying() ? D.bill().seats : 1))), amount: Math.min(5000, Math.max(50, Math.round((+more || 250) / 10) * 10)), code: '', said: '', land: 'US' };
  if (!top && !p.year) o.yearly = false; if (!top && p.seats < 2) o.seats = 1;
  const was = S.plan(), rank = x => PLANS.plans.findIndex(q => q.k === x), b0 = D.bill(), same = !top && !add && D.paying() && was === k, down = !top && !add && D.paying() && rank(k) < rank(was), up = !top && !add && D.paying() && rank(k) > rank(was), later = down || same && b0.yearly; if (same && !b0.yearly) o.yearly = !!p.year;
  const sums = () => { const q = top ? { sum: o.amount / PLANS.topUp } : add ? { full: D.price(p.k, o).full, sum: D.price(p.k, o).full * o.seats } : D.price(k, { ...o, first: !same }), off = Math.round(q.sum * (CODES[o.code]?.off || 0) * 100) / 100, net = q.sum - off, tax = Math.round(net * LANDS.find(l => l[0] === o.land)[2] * 100) / 100; return { ...q, off, tax, total: Math.round((net + tax) * 100) / 100 }; };
  const code = c => { c = c.trim().toUpperCase(); o.code = CODES[c]?.off ? c : ''; o.said = !c ? '' : CODES[c]?.say || 'We don’t know that one.'; o.typed = c; };
  if (S.flag('code')) code(S.flag('code'));
  const owes = () => { const q = sums(), when = o.yearly ? 'year' : 'month'; return down ? '' : `<dl class="ac-sum">${top ? `<div><dt>${credits(o.amount)}</dt><dd>${D.usd(q.sum)}</dd></div>` : add ? `<div><dt>${o.seats} more ${o.seats > 1 ? 'seats' : 'seat'}</dt><dd>${D.usd(q.sum)}</dd></div>` : `<div><dt>${p.name}, first ${when}</dt><dd>${q.one < q.full ? `<s>${D.usd(q.full)}</s> ` : ''}${D.usd(q.one)}</dd></div>${o.seats > 1 ? `<div><dt>${o.seats - 1} more ${o.seats > 2 ? 'seats' : 'seat'}</dt><dd>${D.usd(q.rest)}</dd></div>` : ''}`}${q.off ? `<div><dt>${o.code}</dt><dd>${D.usd(-q.off)}</dd></div>` : ''}<div><dt>Tax</dt><dd>${q.tax ? D.usd(q.tax) : 'None'}</dd></div></dl>`; };
  /* what happens to credits, in one line */
  const credit = () => top ? `You’ll have ${credits(Math.floor(S.credits() + o.amount))}. They last 12 months.` : add ? `Each person gets ${credits(p.credits)} a month.` : down ? `You keep ${planOf(was).name} until ${D.day(D.renews(b0), 1)}. Top ups stay.` : same ? 'Same plan, same credits.' : up ? `You have ${credits(Math.floor(S.credits()))} now. You’ll have ${credits(Math.floor(D.after(k)))} today.` : `${credits(p.credits)} ${o.seats > 1 ? 'each, ' : ''}today, and again every month.`;
  /* what changes, side by side */
  const swapped = () => { const a = planOf(was), n = x => x.toLocaleString('en-US'); return `<table class="ac-swapped"><thead><tr><td></td><th scope="col">${a.name}</th><th scope="col">${p.name}</th></tr></thead><tbody>${[['Credits a month', n(a.credits), n(p.credits)], ['Pictures, if all pictures', n(Math.floor(a.credits / PLANS.rate.picture)), n(Math.floor(p.credits / PLANS.rate.picture))], ['Many at once', a.seats > 1 ? 'Yes' : 'No', p.seats > 1 ? 'Yes' : 'No'], ['People', a.seats > 1 ? `Up to ${a.seats}` : 'Just you', p.seats > 1 ? `Up to ${p.seats}` : 'Just you']].map(([t, x, y]) => `<tr><th scope="row">${t}</th><td>${x}</td><td>${y}</td></tr>`).join('')}</tbody></table>`; };
  const form = () => `<div class="ac-pay"><section class="ac-order"><h1 class="t-head" tabindex="-1">${top ? 'Top up' : add ? 'Make room' : down ? `Down to ${p.name}` : same ? later ? 'Pay by the month' : 'Pay by the year' : p.name}</h1><p class="t-title">${credit()}</p>
    <div class="ac-set">${top ? `<div class="ac-row"><span>Credits</span>${step('amount', 'Credits', o.amount.toLocaleString('en-US'), o.amount <= 50 ? o.amount : 0, 1e9)}</div><div class="ac-quick" role="group" aria-label="Amounts">${[100, 250, 500, 1000].map(n => `<button type="button" data-do="amount" data-v="${n}" aria-pressed="${n === o.amount}">${n.toLocaleString('en-US')}</button>`).join('')}</div>` : `${add || down || same || !p.year ? '' : `<div class="ac-row"><span>Pay</span><div data-slot="toggle-group" role="group" aria-label="Billing">${[['', 'Monthly'], ['1', 'Yearly']].map(([v, n]) => `<button type="button" data-slot="toggle-group-item" data-do="bill" data-v="${v}" aria-pressed="${!!v === o.yearly}" data-state="${!!v === o.yearly ? 'on' : 'off'}">${n}</button>`).join('')}</div></div>`}${p.seats > 1 && !down ? `<div class="ac-row"><span>Seats</span>${step('seat', 'Seats', o.seats, 1, 10)}</div>` : ''}`}
    ${later ? '' : `<label class="ac-row" for="land"><span>Country</span>${select('land', LANDS, o.land)}</label><form class="ac-row" data-form="code"><label for="code">Code</label><span class="ac-code"><input data-slot="input" id="code" value="${esc(o.typed || '')}" autocomplete="off" autocapitalize="characters" aria-describedby="code-s"${o.typed && !o.code ? ' aria-invalid="true"' : ''}><button data-slot="button" data-variant="secondary" data-size="default">${icon('check')}<span>Use it</span></button></span></form><p class="ac-said" id="code-s" role="status"${o.typed && !o.code ? ' data-bad' : ''}>${o.said}</p>`}</div>
    ${up || down ? swapped() : ''}${later ? down && D.crew().length && p.seats < 2 ? `<p class="t-body">${p.name} is for one. ${D.crew().length} people lose their seats that day.</p>` : '' : plastic()}</section>
    <section class="ac-total" aria-live="polite"><div><p class="t-shout ac-sumup">${later ? 'Nothing today' : D.usd(sums().total)}</p></div>${critter(later ? down ? 'cat-settle' : 'cat' : top ? 'squirrel-coin' : { lite: 'mouse', creator: 'cat-turn', pro: 'dog-turn', max: 'hen' }[p.k])}${later ? '' : owes()}<div class="duo">${later ? by('check', `Move on ${D.day(D.renews(b0))}`, 'later', { variant: 'default' }) + button('back', `Stay on ${planOf(was).name}`, { href: '#pricing', variant: 'outline' }) : by('lock', `Pay ${D.usd(sums().total)}`, 'pay', { variant: 'default' })}</div>${later ? '' : `<p class="t-body">${top || add ? 'One payment. No surprises.' : `Then ${D.usd(D.price(k, o).sum)} a ${o.yearly ? 'year' : 'month'}. Stop whenever you like.`}</p>`}</section></div>`;
  const VIEW = {
    order: form,
    paying: () => stop('dog-go', 'Paying.', '', D.usd(sums().total)).replace('ac-stop"', 'ac-stop" aria-busy="true" role="status"'),
    refused: () => stop('cat-shy', 'Your bank said no.', by('card', 'Use the other card', 'other', { variant: 'default' }) + by('again', 'Try this one again', 'pay', { variant: 'outline' }) + by('back', 'Change the order', 'order', { variant: 'ghost' }), 'Nothing was taken.'),
    bank: () => stop('mouse-up', 'Your bank wants a nod.', by('check', 'I said yes', 'nod', { variant: 'default' }) + by('x', 'Don’t pay', 'order', { variant: 'outline' }), `Open your bank app. Say yes to ${D.usd(sums().total)}.`),
    timeout: () => stop('fish-wow', 'Still no answer.', by('again', 'Check again', 'nod', { variant: 'default' }) + by('back', 'Change the order', 'order', { variant: 'outline' }), 'We’ll never charge you twice.'),
    topped: () => stop('squirrel-coin', `${o.amount.toLocaleString('en-US')} more.`, `<span data-on>${onward(want)}</span>` + button('card', 'See your usage', { href: '#settings/usage', variant: 'outline' }), `You have <span data-have>${have()}</span>`),
    already: () => stop('cat', `You’re on ${planOf(S.plan())?.name || 'another plan'}.`, button('gear', 'See your bill', { href: '#settings/billing' }) + button('eye', 'See the plans', { href: '#pricing', variant: 'outline' }), 'It changed in another tab. Nothing was taken here.'),
    seated: () => stop('hen', 'Room made.', button('team', 'Ask someone in', { href: '#settings/team' }), `${D.bill().seats} seats now.`)
  };
  /* Paid is written on this step of the history. Coming back to it shows the thank you again, never a form that could take the money twice */
  const have = () => credits(Math.floor(S.credits())), paid = history.state?.paid; let want = paid?.want || null;
  const thanks = s => { history.replaceState({ ...history.state, paid: { at: s, want } }, ''); show(s); };
  const show = s => { if (gone) return; stage = s; el.innerHTML = VIEW[s](); $('h1', el)?.focus({ preventScroll: true }); };
  const redraw = f => { el.innerHTML = form(); if (f) ($(f, el)?.disabled ? $(f.replace(/less|more/, m => m === 'less' ? 'more' : 'less'), el) : $(f, el))?.focus({ preventScroll: true }); };
  /* their plan as it was when this page was drawn. Paid for in another tab since: this one may not take the money again */
  const plan = () => [S.plan(), !!D.get('bill')?.yearly].join(), had = plan(), stale = () => !top && !add && !mine && plan() !== had; let mine = false;
  const off = () => { if (navigator.onLine) return false; if (stage === 'paying') show('order'); toast('You’re offline. Nothing was taken.'); return true; };
  let tried = 0;
  async function pay(sure) {
    if (off()) return; show('paying'); await D.wait(1500); if (gone || off()) return; if (stale()) return show('already'); const s = S.sim();
    if (s === 'failed' && !tried) { tried = 1; return show('refused'); } if (s === 'bank' && !sure) return show('bank'); if (s === 'timeout' && !tried) { tried = 1; return show('timeout'); }
    const q = sums(); D.addInvoice({ what: top ? `${o.amount} credits` : add ? `${o.seats} more ${o.seats > 1 ? 'seats' : 'seat'}` : `${p.name}, one ${o.yearly ? 'year' : 'month'}${o.seats > 1 ? `, ${o.seats} seats` : ''}`, sum: q.total, tax: q.tax });
    want = remember();
    if (top) { S.topUp(o.amount); S.push({ text: `${o.amount} credits added.`, go: '#settings/usage', read: 1 }); return thanks('topped'); }
    if (add) { D.setBill({ seats: D.bill().seats + o.seats }); return thanks('seated'); }
    mine = true; done(k, { yearly: o.yearly, seats: Math.max(o.seats, same ? b0.seats : 1) }); location.replace('#hello'); /* in place of this page, so Back never finds it */
  }
  const done = (plan, more) => { if (!same) S.setPlan(plan); D.setBill({ since: Date.now(), ends: 0, next: null, due: 0, ...more }); };
  listen(el, {
    press: { onward: () => goOn(want),
      keep: () => { D.setBill({ ends: 0 }); toast('Good. Nothing changes.'); location.hash = 'settings/billing'; }, pay: () => pay(), nod: () => pay(true), order: () => show('order'), other: () => { D.set('card', 1); pay(); }, bill: b => { o.yearly = !!b.dataset.v; redraw(`[data-do=bill][data-v="${b.dataset.v}"]`); },
      'seat-less': () => { o.seats--; redraw('[data-do=seat-less]'); }, 'seat-more': () => { o.seats++; redraw('[data-do=seat-more]'); }, 'amount-less': () => { o.amount = Math.max(50, o.amount - 50); redraw('[data-do=amount-less]'); }, 'amount-more': () => { o.amount = Math.min(5000, o.amount + 50); redraw('[data-do=amount-more]'); }, amount: b => { o.amount = +b.dataset.v; redraw(`[data-do=amount][data-v="${o.amount}"]`); },
      later: () => { D.setBill({ next: { k, yearly: false }, ends: 0 }); toast(`Done. You move on ${D.day(D.renews(), 1)}.`); location.hash = 'settings/billing'; }
    },
    type: { 'change:land': i => { o.land = i.value; redraw('#land'); } }, send: { code: f => { code($('#code', f).value); redraw('#code'); } }
  });
  const start = () => { if (same && (b0.ends || !p.year)) { el.innerHTML = stop('cat', `You’re on ${p.name}.`, b0.ends ? by('undo', `Keep ${p.name}`, 'keep', { variant: 'default' }) : button('gear', 'See your bill', { href: '#settings/billing' }), b0.ends ? `It stops on ${D.day(b0.ends, 1)}.` : ''); return; } if (!S.signedIn()) el.innerHTML = signIn('Sign in first. Then pay.'); else if (S.sim() === 'loading') el.innerHTML = `<div class="a-page">${loading(3)}</div>`; else if (D.role() === 'member') el.innerHTML = stop('dog-shy', 'Not your wallet.', by('copy', 'Copy a note for them', 'note', { variant: 'default' }), 'Ask the owner or an admin.'); else show(paid?.at || { refused: 'refused', nod: 'bank' }[S.sim()] || 'order'); };
  el.addEventListener('click', e => { if (e.target.closest('[data-do=note]')) import('../../js/lib.js').then(l => l.copy(`Hi, could you ${top ? `top us up with ${o.amount} credits` : `move us to ${p.name}`} on Sloosh? ${location.href.split('?')[0].split('#')[0]}#${`pay/${arg}`}`)); });
  start(); if (paid && window.navigation?.canGoBack && next > here()) history.back(); /* Back from what came after paying goes on to where they were before it */
  const news = () => { if (stage === 'order' && $('.ac-pay', el) && stale()) return show('already'); if (stage === 'topped') { swap($('[data-on]', el), onward(want)); swap($('[data-have]', el), have()); } };
  const offs = [S.on('user', () => { if (S.signedIn() && $('[data-act=door]', el)) start(); }), S.on('jobs', news), S.on('credits', news), S.on('plan', news)];
  return () => { gone = true; offs.forEach(f => f()); next = here(); };
}
