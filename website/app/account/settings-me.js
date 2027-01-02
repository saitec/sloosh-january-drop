/* You, your likeness, what we may send, and how this place looks and sounds. */
import { $, $$, esc, icon, button, by, face, say, isEmail, critter, sw } from './bits.js';
import { dialog, toast, google, store, leave } from '../../js/lib.js';
import { chooseFiles, menu, flip, input, field, readFiles } from '../ui.js';
import { AGENTS, mark } from '../../data/agents.js';
import * as look from './look.js';
const said = (el, t, bad) => { const s = $('[data-said]', el); if (!s) return; s.textContent = t; s.toggleAttribute('data-bad', !!bad); };
/* change now, and take it back when saving fails */
const tryit = async (D, el, b, change, back, line = 'Saved.') => { change(); said(el, 'Saving'); if (await D.saving(b, 450)) said(el, line); else { back(); said(el, 'That didn’t save. Try it again.', 1); } };

function profile({ el, draw, S, D }) {
  /* The way they came in is on for good. Google and email are there to add beside it, and to take off again. */
  const used = () => S.flag('as') ? 'email' : S.last()?.way || 'email', more = () => D.get('added', {});
  const way = (k, name, ic) => { const on = k === used(), plus = more()[k]; return `<div><span class="ac-lab"><span class="ac-ic">${ic}</span><span><b>${name}</b>${on || plus ? `<small>${on ? 'Signed in' : 'Added'}</small>` : ''}</span></span>${on ? '' : `<span class="end">${by(plus ? 'x' : 'plus', plus ? 'Remove' : 'Add', 'way', { size: 'default', variant: plus ? 'ghost' : 'secondary', attrs: `data-k="${k}" aria-label="${plus ? 'Remove' : 'Add'} ${name}"` })}</span>`}</div>`; };
  const name = async i => { const v = i.value.trim(), was = S.user().name; if (v === was) return said(el, ''); if (!v) { i.value = was; return said(el, 'You need a name.', 1); } said(el, 'Saving'); if (await D.saving(null, 450)) { S.setUser({ name: v }); said(el, 'Saved.'); } else said(el, 'That didn’t save. Press Enter to try again.', 1); };
  const pic = async l => { if (!l[0]) return; const was = S.user().photo || '', p = await D.shrink(l[0].src, 256); said(el, 'Saving'); if (!await D.saving($('[data-do=photo]', el))) return said(el, 'That didn’t save. Try it again.', 1); S.setUser({ photo: p.src }); draw('[data-do=photo]'); toast('Looking good.', ['Undo', () => { S.setUser({ photo: was }); draw(); }]); };
  function email(then) {
    let to = ''; const d = dialog('<div data-in></div>', { kind: 'a-small', label: 'Change email' }), box = $('[data-in]', d);
    const one = () => { box.innerHTML = `<form class="a-ask" novalidate><h2 class="t-title">Your new email</h2>${field('new', '<span class="vh">New email</span>', input('new', { type: 'email', value: to, hint: 'you@brand.com', attrs: 'autocomplete="email"' }))}<div class="duo"><button data-slot="button" data-size="lg" data-variant="default">${icon('next')}<span>Send a code</span></button></div></form>`; const i = $('#new', d); i.focus(); $('form', d).onsubmit = e => { e.preventDefault(); to = i.value.trim(); const t = !isEmail(to) ? 'Check that email.' : to === S.user().email ? 'That’s the one you have.' : /^(nina|leo|sam)@northwind\.co$/.test(to) ? 'Someone else uses that one.' : ''; if (t) { say(d, 'new', t); return i.focus(); } two(); }; };
    const two = () => { box.innerHTML = `<form class="a-ask" novalidate><h2 class="t-title">Six digits, sent to ${esc(to)}</h2><div class="otp" data-slot="input-otp-group"><input id="code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" aria-label="Six digit code" aria-describedby="code-e">${'<div data-slot="input-otp-slot" aria-hidden="true"></div>'.repeat(6)}</div><p class="ac-said" id="code-e" role="status"></p><div class="duo">${button('back', 'Change it', { variant: 'ghost', attrs: 'data-back' })}</div></form>`; const i = $('#code', d); i.focus(); $('[data-back]', d).onclick = one; $('form', d).onsubmit = e => e.preventDefault();
      i.oninput = () => { i.value = i.value.replace(/\D/g, ''); $$('[data-slot=input-otp-slot]', d).forEach((s, n) => { s.textContent = i.value[n] || ''; s.toggleAttribute('data-active', n === Math.min(5, i.value.length)); }); if (i.value.length < 6) return; if (i.value === '000000') { i.value = ''; i.oninput(); $('#code-e', d).textContent = 'That code did not match.'; return; } const was = S.user().email; S.setUser({ email: to }); d.close(); if (then) return then(); toast('Your email is changed.', ['Undo', () => S.setUser({ email: was })]); draw('[data-do=email]'); }; i.oninput(); };
    one();
  }
  function goodbye() {
    const u = S.user(), crew = D.crew().filter(c => !c.wait), n = S.items().length, own = D.role() === 'owner', heir = own && crew.length, word = u.email || 'delete'; /* Google or a chat gives us no email to type */
    const d = dialog(`<form class="ac-bye"><h2 class="t-head">Delete everything?</h2><p class="t-body">${n} ${n === 1 ? 'thing' : 'things'} you made, ${Math.floor(S.credits())} credits${D.paying() && own ? ', and your plan' : ''}. We can’t bring any of it back.</p>${heir ? `<label data-slot="field"><span data-slot="field-label">Who gets ${esc(u.space)}?</span><span data-slot="native-select-wrapper"><select data-slot="native-select" id="heir"><option value="">Pick someone</option>${crew.map(c => `<option>${esc(c.name)}</option>`).join('')}<option value="-">Nobody. Delete it too.</option></select></span></label>` : ''}${field('sure', `Type <b>${esc(word)}</b>`, input('sure', { attrs: 'autocomplete="off" autocapitalize="off" spellcheck="false"' }))}<div class="duo">${button('back', 'Keep my account', { act: 'close' })}<button data-slot="button" data-variant="destructive" data-size="lg" disabled>${icon('bin')}<span>Delete for good</span></button></div>${button('save', 'Take a list with me', { variant: 'ghost', size: 'default', attrs: 'data-list' })}</form>`, { kind: 'a-small', label: 'Delete your account' }), go = $('[data-variant=destructive]', d), ok = () => { go.disabled = $('#sure', d).value.trim().toLowerCase() !== word.toLowerCase() || heir && !$('#heir', d).value; };
    d.addEventListener('input', ok); $('[data-list]', d).onclick = () => D.keepFile('sloosh-things.csv', ['Name,Kind,Made', ...S.items().map(i => `"${i.title.replace(/"/g, '""')}",${i.kind},${new Date(i.at).toISOString().slice(0, 10)}`)].join('\n'), 'text/csv');
    $('form', d).onsubmit = async e => { e.preventDefault(); if (go.disabled) return; if (!await D.saving(go, 900)) { $('#sure-e', d).textContent = 'That didn’t work. Nothing is deleted.'; return; } d.close(); D.wipe(); store.set('stickers', []); leave('home'); S.signOut({ forget: true }); store.set('last', null); /* so the door greets them as someone new */ toast('All gone. Take care.'); };
  }
  return {
    draw: () => { const u = S.user(), a = AGENTS.find(x => x.k === used()); return `<section class="ac-me"><h1 class="vh" tabindex="-1">You</h1><button type="button" class="ac-big-face" data-do="photo" aria-label="Your photo. Change it">${u.photo ? `<img src="${esc(u.photo)}" alt="">` : `<span>${esc(u.name[0])}</span>`}<i>${icon('pen')}</i></button><div><label class="vh" for="name">Your name</label><input id="name" class="t-shout" value="${esc(u.name)}" maxlength="24" autocomplete="given-name" spellcheck="false" aria-describedby="said"><p class="t-title" id="said" data-said role="status"></p></div></section>
      <div class="a-rows"><div><span><b>Email</b><small>${esc(u.email) || 'None yet'}</small></span><span class="end">${by('pen', u.email ? 'Change' : 'Add', 'email', { size: 'default' })}</span></div>
      ${a ? way(a.k, a.name, mark(a.k)) : ''}${way('google', 'Google', google)}${way('email', 'A code by email', icon('mail'))}
      <div><span><b>Sign out</b><small>On this computer</small></span><span class="end">${by('back', 'Sign out', 'out', { size: 'default' })}</span></div><div><span><b>Delete my account</b><small>For good</small></span><span class="end">${by('bin', 'Delete', 'bye', { size: 'default', variant: 'ghost', attrs: 'data-red' })}</span></div></div>`; },
    after: b => { const i = $('#name', b), fit = () => { i.style.setProperty('--n', Math.max(5, i.value.length)); }; fit(); i.addEventListener('input', fit); i.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); name(i); } if (e.key === 'Escape') { i.value = S.user().name; i.blur(); } }); i.addEventListener('blur', () => i.isConnected && i.value.trim() !== S.user().name && name(i)); },
    press: {
      photo: b => S.user().photo ? menu(b, [['pic', 'Pick another', async () => pic(await chooseFiles({ max: 1 }))], ['x', 'Take it off', () => { const was = S.user().photo; S.setUser({ photo: '' }); draw('[data-do=photo]'); toast('Photo taken off.', ['Undo', () => { S.setUser({ photo: was }); draw(); }]); }]], { label: 'Your photo' }) : chooseFiles({ max: 1 }).then(pic),
      email: () => email(), bye: goodbye, out: () => { leave('home'); S.signOut(); toast('Signed out.'); },
      way: b => { const k = b.dataset.k, on = !more()[k], put = () => { D.set('added', { ...more(), [k]: on }); draw(`[data-k=${k}]`); toast(on ? 'Added.' : 'Removed.'); }; if (on && k === 'email' && !S.user().email) return email(put); put(); }
    }
  };
}

function likeness({ el, draw, S, D }) {
  const now = () => D.get('face'), put = async l => { if (!l[0]) return; const p = await D.shrink(l[0].src); const d = dialog(`<div class="ac-is-me"><img src="${p.src}" alt="The photo you picked"><div><h2 class="t-title">Is this you?</h2><p class="t-body">Only use your own face.</p><div class="duo">${button('check', 'Yes, that’s me', { attrs: 'data-yes' })}${button('x', 'No, pick another', { attrs: 'data-no', variant: 'secondary' })}</div><p class="ac-said" role="status"></p></div></div>`, { kind: 'a-small', label: 'Is this you?' });
    $('[data-no]', d).onclick = async () => { d.close(); put(await chooseFiles({ max: 1 })); }; $('[data-yes]', d).onclick = async e => { if (!await D.saving(e.currentTarget, 900)) { $('.ac-said', d).textContent = 'That didn’t save. Press it again.'; return; } D.set('face', { src: p.src, on: true }); d.close(); draw('h1'); toast('Hello, you.'); }; };
  return {
    draw: () => { const f = now(); return f ? `<h1 class="t-head" tabindex="-1">Your likeness</h1><div class="ac-like"><img src="${esc(f.src)}" alt="You"><div>${sw('face-on', 'Free pictures of me', f.on, 'on')}<p class="t-body quiet">${f.on ? 'Only you can use it. Never your team.' : 'Off. Nothing uses your face.'}</p><div class="duo">${f.on ? button('wand', 'Make one of me', { href: `#studio/image?text=${encodeURIComponent('Me, on a red carpet, in the rain.')}` }) : ''}${by('swap', 'Swap the photo', 'pick')}${by('bin', 'Take my face out', 'drop', { variant: 'ghost' })}</div></div></div>`
      : `<section class="ac-drop" data-drop><div><h1 class="t-shout" tabindex="-1">Star in it.</h1><p class="t-title">One photo of you. Free pictures of you.</p><div class="duo">${by('pic', 'Pick a photo', 'pick', { variant: 'default' })}</div></div>${critter('bird-turn')}</section>`; },
    after: b => { const z = $('[data-drop]', b); if (!z) return; for (const n of ['dragover', 'dragleave', 'drop']) z.addEventListener(n, async e => { e.preventDefault(); z.toggleAttribute('data-over', n === 'dragover'); if (n === 'drop') put(await readFiles(e.dataTransfer.files, { max: 1 })); }); },
    press: { pick: async () => put(await chooseFiles({ max: 1 })), on: b => { const v = flip(b); D.set('face', { ...now(), on: v }); draw('#face-on'); }, drop: () => { const was = now(); D.set('face', null); draw('h1'); toast('Your face is out.', ['Undo', () => { D.set('face', was); draw(); }]); } }
  };
}

const NEWS = [['done', 'It’s ready', 'When something you made is done', 1, 1], ['low', 'Running low', 'Before your credits are gone', 1, 1], ['remix', 'Someone remixed you', 'And you earned a coin', 1, 0], ['team', 'Your team', 'Who joined, who asked', 1, 1], ['drop', 'New things', 'One note for each drop', 1, 1], ['contest', 'Contests', 'When one opens, when it ends', 1, 0]];
function news({ el, draw, D }) {
  const now = () => D.get('news', Object.fromEntries(NEWS.map(([k, , , a, b]) => [k, [a, b]]))), sw = (k, i, on, label) => `<td><button type="button" role="switch" data-slot="switch" aria-checked="${!!on}" data-state="${on ? 'checked' : 'unchecked'}" aria-label="${label}" data-do="sw" data-k="${k}" data-i="${i}"><span data-slot="switch-thumb" data-state="${on ? 'checked' : 'unchecked'}"></span></button></td>`;
  return {
    draw: () => { const n = now(), quiet = !Object.values(n).flat().some(Boolean); return `<h1 class="t-head" tabindex="-1">What may we send?</h1><table class="ac-news"><thead><tr><td></td><th scope="col">Here</th><th scope="col">Email</th></tr></thead><tbody>${NEWS.map(([k, t, line]) => `<tr><th scope="row">${t}<small>${line}</small></th>${sw(k, 0, n[k][0], `${t}, here`)}${sw(k, 1, n[k][1], `${t}, by email`)}</tr>`).join('')}</tbody></table><p class="t-body quiet">Bills and sign-in codes always come.</p><div class="ac-end">${by(quiet ? 'bell' : 'mute', quiet ? 'Turn it back on' : 'Turn it all off', 'all')}<p class="ac-said" data-said role="status"></p></div>`; },
    press: {
      sw: b => { const n = structuredClone(now()), { k, i } = b.dataset, v = flip(b) ? 1 : 0; n[k][i] = v; tryit(D, el, null, () => D.set('news', n), () => { n[k][i] = 1 - v; D.set('news', n); flip(b); }); },
      all: () => { const was = structuredClone(now()), on = !Object.values(was).flat().some(Boolean); D.set('news', on ? undefined : Object.fromEntries(NEWS.map(x => [x[0], [0, 0]]))); draw('[data-do=all]'); toast(on ? 'You’ll hear from us.' : 'Not a peep.', ['Undo', () => { D.set('news', was); draw(); }]); }
    }
  };
}

function looks({ draw }) {
  return {
    draw: () => { const l = look.look(); return `<h1 class="t-head" tabindex="-1">Look and sound</h1><div class="ac-looks" role="radiogroup" aria-label="Light or dark">${[['auto', 'Like my computer'], ['light', 'Lights on'], ['dark', 'Lights off']].map(([k, n]) => `<button type="button" role="radio" ${k === 'auto' ? '' : `data-theme="${k}" `}data-do="theme" data-v="${k}" aria-checked="${l.theme === k}"><b>${n}</b></button>`).join('')}</div>
      <div class="a-rows"><div>${sw('snd', 'Clicks you can hear', l.sound, 'sound')}</div><div>${sw('mov', 'Things that move', l.move, 'move')}</div></div>`; },
    press: { theme: b => { look.setLook({ theme: b.dataset.v }); draw(`[data-do=theme][data-v=${b.dataset.v}]`); }, sound: b => { look.setLook({ sound: flip(b) }); if (look.look().sound) look.play('on'); }, move: b => look.setLook({ move: flip(b) }) }
  };
}
export default { profile, likeness, news, look: looks };
