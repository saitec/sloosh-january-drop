/* A real conversation, booked. Four things to say, then a time. Nothing is sent and nobody's calendar is asked. */
import { $, $$, esc, icon, button, by, listen, stop, critter, say, isEmail, isWork } from './bits.js';
import { toast } from '../../js/lib.js';
import { field, input, area } from '../ui.js';
import * as D from './desk.js';
const { S } = D, WANT = [['seats', 'Seats for a big team'], ['made', 'Make it for us'], ['safe', 'Sign-on and invoices'], ['else', 'Something else']], SIZE = [['2', '1 to 10'], ['11', '11 to 50'], ['51', '51 to 200'], ['201', 'More']], TIMES = [10, 11.5, 14, 15, 16.5];
const hour = h => `${h | 0}:${h % 1 ? '30' : '00'}`, iso = d => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
export function render(el) {
  const u = S.user(), o = { want: '', size: '', email: u && isWork(u.email) ? u.email : '', note: '', day: null, time: null }; let stage = 'ask', month = new Date(); month = new Date(month.getFullYear(), month.getMonth(), 1); let gone = false;
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone.replace(/_/g, ' ').split('/').pop(), today = new Date(); today.setHours(0, 0, 0, 0);
  const free = d => { const n = Math.round((d - today) / D.DAY); if (S.sim() === 'full' || n < 1 || n > 28 || [0, 6].includes(d.getDay())) return []; return TIMES.filter((_, i) => (d.getDate() * 7 + i * 5) % 4); };
  const pick = (k, list) => `<div class="ac-pick" role="group" aria-labelledby="q-${k}">${list.map(([v, n]) => `<button type="button" data-do="${k}" data-v="${v}" aria-pressed="${o[k] === v}">${n}</button>`).join('')}</div>`;
  const shell = (word, who, right) => `<div class="ac-talk"><section class="ac-talk-a" data-theme="yellow"><h1 class="t-shout" tabindex="-1">${word}</h1>${critter(who)}</section><section class="ac-talk-b">${right}</section></div>`;
  const VIEW = {
    ask: () => shell('Talk to a person.', 'dog-up', `<form data-form="ask" novalidate><h2 class="t-title" id="q-want">What do you need?</h2>${pick('want', WANT)}<h2 class="t-title" id="q-size">How many of you?</h2>${pick('size', SIZE)}<p class="ac-said" role="status" data-hint>${o.size === '2' && o.want === 'seats' ? 'You can just <a href="#pay/pro?seats=5">get those yourself</a>.' : ''}</p>${field('email', 'Work email', input('email', { type: 'email', value: o.email, hint: 'you@brand.com', attrs: 'autocomplete="email"' }))}${field('note', 'Anything we should know', area('note', { value: o.note, rows: 3, hint: 'Go on' }))}<div class="duo"><button data-slot="button" data-size="lg" data-variant="default">${icon('next')}<span>Pick a time</span></button></div><p class="ac-said" role="status" data-bad data-oops></p></form>`),
    time: () => {
      const first = (month.getDay() + 6) % 7, n = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate(), dates = Array.from({ length: n }, (_, i) => new Date(month.getFullYear(), month.getMonth(), i + 1)), max = new Date(today.getTime() + 28 * D.DAY), slots = o.day ? free(o.day) : [];
      return shell('Fifteen minutes.', 'bird-up', `<div class="ac-when"><div><div class="ac-row"><button type="button" data-slot="button" data-variant="ghost" data-size="icon" data-do="prev" aria-label="Month before"${month <= today ? ' disabled' : ''}>${icon('back')}</button><h2 class="t-title" aria-live="polite">${month.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}</h2><button type="button" data-slot="button" data-variant="ghost" data-size="icon" data-do="next" aria-label="Month after"${new Date(month.getFullYear(), month.getMonth() + 1, 1) > max ? ' disabled' : ''}>${icon('next')}</button></div>
        <div class="ac-cal" data-slot="calendar">${['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(x => `<span aria-hidden="true">${x}</span>`).join('')}${'<i></i>'.repeat(first)}${dates.map(d => `<button type="button" data-do="day" data-v="${+d}"${free(d).length ? '' : ' disabled'} aria-pressed="${o.day && iso(o.day) === iso(d)}" aria-label="${d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}">${d.getDate()}</button>`).join('')}</div></div>
        <div class="ac-slots" aria-live="polite">${S.sim() === 'full' ? `<h2 class="t-title">We’re booked solid.</h2>${by('mail', 'Write to me instead', 'write', { variant: 'default' })}` : o.day ? `<h2 class="t-title">${o.day.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric' })}</h2>${slots.map(h => `<button type="button" data-do="slot" data-v="${h}" aria-pressed="${o.time === h}">${hour(h)}</button>`).join('')}` : '<h2 class="t-title quiet">Pick a day.</h2>'}</div></div>
        <div class="duo">${S.sim() === 'full' ? '' : by('check', o.time ? `Book ${hour(o.time)}` : 'Book it', 'book', { variant: 'default', attrs: o.time ? '' : 'disabled' })}${by('back', 'Go back', 'ask', { variant: 'ghost' })}</div><p class="t-body quiet">${esc(zone)} time</p><p class="ac-said" role="status" data-bad data-oops></p>`);
    },
    sent: () => shell('See you then.', 'cat-up', `<p class="ac-huge">${o.day.toLocaleDateString('en-GB', { weekday: 'long' })}, ${hour(o.time)}</p><p class="t-title">${o.day.toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })}. The link goes to ${esc(o.email)}.</p><div class="duo">${by('save', 'Put it in my calendar', 'ics', { variant: 'default' })}${by('clock', 'Change the time', 'time')}${by('x', 'Call it off', 'off', { variant: 'ghost' })}</div>`),
    wrote: () => shell('Got it.', 'chick-note', `<p class="ac-huge">A person will write.</p><p class="t-title">To ${esc(o.email)}.</p><div class="duo">${button('eye', 'Look around', { href: '#home' })}</div>`)
  };
  const show = (s, focus = 'h1') => { stage = s; el.innerHTML = VIEW[s](); if (focus) $(focus, el)?.focus({ preventScroll: focus !== 'h1' }); if (focus === 'h1') scrollTo({ top: 0, behavior: 'instant' }); };
  const hold = () => { const e = $('#email', el), n = $('#note', el); if (e) o.email = e.value.trim(); if (n) o.note = n.value; };
  const again = (k, v) => { hold(); o[k] = v; const y = scrollY; show(stage, `[data-do="${k}"][data-v="${v}"]`); scrollTo({ top: y, behavior: 'instant' }); };
  const check = () => { hold(); const t = !o.email ? 'We need somewhere to write.' : !isEmail(o.email) ? 'Check that email.' : !isWork(o.email) ? 'Your work one, please.' : ''; say(el, 'email', t); return !t; };
  const oops = t => { $('[data-oops]', el).textContent = t; };
  listen(el, {
    press: {
      want: b => again('want', b.dataset.v), size: b => again('size', b.dataset.v), ask: () => show('ask'), time: () => show('time'), prev: () => { month = new Date(month.getFullYear(), month.getMonth() - 1, 1); show('time', '[data-do=next]'); }, next: () => { month = new Date(month.getFullYear(), month.getMonth() + 1, 1); show('time', '[data-do=prev]'); },
      day: b => { o.day = new Date(+b.dataset.v); o.time = null; show('time', `[data-v="${b.dataset.v}"]`); }, slot: b => { o.time = +b.dataset.v; show('time', `[data-do=slot][data-v="${o.time}"]`); }, write: () => show('wrote'),
      book: async b => { const ok = await D.saving(b, 900); if (gone) return; ok ? show('sent') : oops('That didn’t go through. Press it again.'); },
      ics: () => { const d = new Date(o.day), z = x => x.toISOString().replace(/[-:]|\.\d+/g, ''); d.setHours(o.time | 0, o.time % 1 * 60); D.keepFile('sloosh-call.ics', ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Sloosh//EN', 'BEGIN:VEVENT', `UID:${+d}@sloosh`, `DTSTAMP:${z(new Date())}`, `DTSTART:${z(d)}`, `DTEND:${z(new Date(+d + 9e5))}`, 'SUMMARY:Talk to Sloosh', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n'), 'text/calendar'); toast('Saved. Open it to add it.'); },
      off: () => { const was = [o.day, o.time]; o.day = o.time = null; show('time'); toast('Called off.', ['Undo', () => { [o.day, o.time] = was; show('sent'); }]); }
    },
    type: { email: () => say(el, 'email', ''), 'change:email': check },
    send: { ask: () => { const ok = check(); if (!o.want || !o.size) return oops(!o.want ? 'Tell us what you need first.' : 'How many of you?'); if (!ok) return $('#email', el).focus(); show('time'); } }
  });
  if (['sent', 'full', 'time', 'failed'].includes(S.sim())) { o.email ||= 'jules@northwind.co'; o.want = 'seats'; o.size = '11'; for (let i = 1; i < 9 && !o.day; i++) { const d = new Date(today); d.setDate(d.getDate() + i); if (free(d).length) { o.day = d; o.time = free(d)[0]; month = new Date(d.getFullYear(), d.getMonth(), 1); } } show(S.sim() === 'sent' ? 'sent' : 'time'); } else show('ask');
  return () => { gone = true; };
}
