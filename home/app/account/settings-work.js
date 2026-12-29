/* The workspace, and who is in it. */
import { $, $$, esc, icon, button, by, face, say, isEmail, critter, stop } from './bits.js';
import { dialog, toast } from '../../js/lib.js';
import { chooseFiles, menu, askFor, input, select, field } from '../ui.js';
const said = (el, t, bad) => { const s = $('[data-said]', el); if (!s) return; s.textContent = t; s.toggleAttribute('data-bad', !!bad); };

function workspace({ el, draw, S, D }) {
  const boss = () => D.role() !== 'member', pic = r => r.pic ? `<img src="${esc(r.pic)}" alt="">` : `<span class="ac-face is-sq">${esc(r.name[0])}</span>`;
  const name = async i => { const v = i.value.trim(), was = S.user().space; if (v === was) return; if (!v) { i.value = was; return said(el, 'It needs a name.', 1); } said(el, 'Saving'); if (await D.saving(null, 450)) { S.setUser({ space: v }); said(el, 'Saved.'); draw(); } else said(el, 'That didn’t save. Press Enter to try again.', 1); };
  return {
    draw: () => { const u = S.user(), l = D.rooms(), me = l.find(r => r.on); return `<section class="ac-me is-work" data-theme="yellow"><h1 class="vh" tabindex="-1">Workspace</h1><button type="button" class="ac-big-face" data-do="pic" aria-label="Workspace picture. Change it"${boss() ? '' : ' disabled'}>${me?.pic ? `<img src="${esc(me.pic)}" alt="">` : `<span>${esc(u.space[0])}</span>`}${boss() ? `<i>${icon('pen')}</i>` : ''}</button><div><label class="vh" for="wname">Workspace name</label><input id="wname" class="t-shout" value="${esc(u.space)}" maxlength="28" spellcheck="false"${boss() ? '' : ' readonly'}><p class="t-title" data-said role="status">${boss() ? '' : 'Only the owner can rename it.'}</p></div></section>
      <h2 class="t-title ac-h2">Where you work</h2><div class="a-rows">${l.map(r => `<div>${pic(r)}<span><b>${esc(r.name)}</b><small>${r.on ? 'You’re here' : 'Its own credits, its own library'}</small></span><span class="end">${r.on ? '<span class="ac-eye"></span>' : by('swap', 'Go there', 'go', { size: 'default', attrs: `data-id="${r.id}" aria-label="Go to ${esc(r.name)}"` })}</span></div>`).join('')}</div><div class="ac-end">${by('plus', 'New workspace', 'new')}</div>`; },
    after: b => { const i = $('#wname', b), fit = () => i.style.setProperty('--n', Math.max(5, i.value.length)); fit(); if (i.readOnly) return; i.addEventListener('input', fit); i.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); name(i); } if (e.key === 'Escape') { i.value = S.user().space; i.blur(); } }); i.addEventListener('blur', () => i.isConnected && i.value.trim() !== S.user().space && name(i)); },
    press: {
      pic: async b => { const put = async l => { if (!l[0]) return; const p = await D.shrink(l[0].src, 256), was = S.user().spacePic || ''; if (!await D.saving(b)) return said(el, 'That didn’t save. Try it again.', 1); S.setUser({ spacePic: p.src }); draw('[data-do=pic]'); toast('Nice.', ['Undo', () => { S.setUser({ spacePic: was }); draw(); }]); }; S.user().spacePic ? menu(b, [['pic', 'Pick another', async () => put(await chooseFiles({ max: 1 }))], ['x', 'Take it off', () => { const was = S.user().spacePic; S.setUser({ spacePic: '' }); draw('[data-do=pic]'); toast('Taken off.', ['Undo', () => { S.setUser({ spacePic: was }); draw(); }]); }]], { label: 'Workspace picture' }) : put(await chooseFiles({ max: 1 })); },
      go: b => { const r = D.rooms().find(x => x.id === b.dataset.id); D.moveTo(r.id); draw('h1'); toast(`You’re in ${r.name}.`); },
      new: async () => { const n = await askFor('Name it', { hint: 'Harbor', yes: 'Make it' }); if (!n) return; const r = D.addRoom(n); draw('[data-do=new]'); toast(`${n} is ready.`, ['Go there', () => { D.moveTo(r.id); draw('h1'); }]); }
    }
  };
}

function team({ el, draw, S, D }) {
  let as = 'member', mail = '', err = '';
  const boss = () => D.role() !== 'member', me = () => { const r = D.role(); return { id: 'me', name: S.user().name, email: S.user().email, photo: S.user().photo, role: r === 'member' ? 'member' : r }; };
  const all = () => { const l = D.crew(); return D.role() === 'member' ? [{ ...l[0], role: 'owner' }, me(), ...l.slice(1)] : [me(), ...l]; }, seats = () => D.bill().seats, free = () => seats() - all().length;
  const roles = 'Admins look after people and money. Members make things.';
  return {
    draw: () => {
      if (!D.teamed()) return `<section class="ac-drop" data-theme="yellow"><div><h1 class="t-shout" tabindex="-1">Bring them in.</h1><p class="t-title">One library, one brand, credits for each. On Pro and Max.</p><div class="duo">${button('team', 'Get Pro', { href: '#pay/pro?seats=3' })}${button('eye', 'See the plans', { href: '#pricing', variant: 'outline' })}</div></div>${critter('hen')}</section>`;
      const l = all(), left = Math.max(0, free()), wide = l.length + left;
      return `<h1 class="t-head" tabindex="-1">${l.length} of ${seats()} seats</h1><div class="ac-seats${wide > 6 ? ' is-many' : ''}">${l.map(p => `<span class="${p.wait ? 'is-wait' : ''}">${face(p)}<b>${esc(p.id === 'me' ? 'You' : p.name || p.email.split('@')[0])}</b></span>`).join('')}${boss() ? `<button type="button" data-do="aim"><span class="ac-face is-free">${icon('plus')}</span><b>${left ? 'Free' : 'Add seat'}</b></button>`.repeat(left || 1) : ''}</div>
      ${boss() ? left ? `<form class="ac-invite" data-form="ask" novalidate><label class="vh" for="mail">Their email</label><input data-slot="input" id="mail" type="email" placeholder="nina@brand.com" value="${esc(mail)}" autocomplete="off" aria-describedby="mail-e">${select('as', [['member', 'Member'], ['admin', 'Admin']], as, 'aria-label="Role"')}<button data-slot="button" data-variant="default" data-size="lg">${icon('mail')}<span>Ask them in</span></button><p class="ac-said" id="mail-e" role="status"${err ? ' data-bad' : ''}>${err || roles}</p></form>` : `<div class="ac-full"><p class="t-title">Every seat is taken.</p>${button('plus', 'Add a seat', { href: '#pay/seats/1' })}</div>` : '<p class="t-body quiet">Only the owner and admins can change this.</p>'}
      <div class="a-rows">${l.map(p => `<div>${face(p, 'is-s')}<span><b>${esc(p.name || p.email)}${p.id === 'me' ? ', you' : ''}</b><small>${p.wait ? 'Asked in, not here yet' : esc(p.email)}</small></span><span class="end">${boss() && p.id !== 'me' && p.role !== 'owner' ? `${select(`role-${p.id}`, [['member', 'Member'], ['admin', 'Admin']], p.role, `aria-label="Role of ${esc(p.name || p.email)}" data-on="role" data-id="${p.id}"`)}<button type="button" data-slot="button" data-variant="ghost" data-size="icon" data-do="more-p" data-id="${p.id}" aria-label="More for ${esc(p.name || p.email)}">${icon('more')}</button>` : `<b>${D.ROLES[p.role]}</b>`}</span></div>`).join('')}</div>${l.length === 1 ? '<p class="t-body quiet">Quiet in here.</p>' : ''}`;
    },
    press: {
      aim: () => { const i = $('#mail', el); i ? i.focus() : location.hash = 'pay/seats/1'; },
      'more-p': b => { const p = D.crew().find(x => x.id === b.dataset.id), who = p.name || p.email; menu(b, [p.wait && ['again', 'Ask again', () => toast(`Asked ${who} again.`)], p.wait && ['link', 'Copy the link', () => import('../../js/lib.js').then(l => l.copy(`${location.origin}${location.pathname}#door`))], p.wait ? ['x', 'Take it back', () => drop(p, `${who} isn’t asked any more.`)] : ['x', 'Take them out', () => drop(p, `${who} is out. Their work stays.`), 'bad']].filter(Boolean), { label: `More for ${who}` }); }
    },
    type: { mail: i => { mail = i.value; if (err) { err = ''; say(el, 'mail', roles, false); $('#mail-e', el).removeAttribute('data-bad'); } }, 'change:as': i => { as = i.value; }, 'change:role': async i => { const l = D.crew(), p = l.find(x => x.id === i.dataset.id), was = p.role, who = p.name || p.email, set = r => D.setCrew(D.crew().map(x => x.id === p.id ? { ...x, role: r } : x)); set(i.value); if (!await D.saving(null, 400)) { set(was); draw(); return toast('That didn’t save. Try it again.'); } toast(`${who} is ${i.value === 'admin' ? 'an admin' : 'a member'} now.`, ['Undo', () => { set(was); draw(); }]); } },
    send: { ask: async f => {
      mail = $('#mail', f).value.trim(); as = $('#as', f).value; err = !isEmail(mail) ? 'Check that email.' : all().some(p => p.email.toLowerCase() === mail.toLowerCase()) ? 'They’re already on the list.' : ''; if (err) return draw('#mail');
      if (!await D.saving($('[data-variant=default]', f))) { err = 'That didn’t send. Press it again.'; return draw('#mail'); } const to = mail; D.setCrew([...D.crew(), { id: S.uid('c-'), email: to, role: as, wait: 1 }]); mail = ''; draw(free() ? '#mail' : 'h1'); toast(`Asked ${to} in.`);
    } }
  };
  function drop(p, line) { const was = D.crew(); D.setCrew(was.filter(x => x.id !== p.id)); draw('h1'); toast(line, ['Undo', () => { D.setCrew(was); draw(); }]); }
}
export default { workspace, team };
