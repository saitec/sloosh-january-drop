/* Who else can work here: agents, and keys for people who write code. */
import { $, $$, esc, icon, button, by, critter, sw } from './bits.js';
import { dialog, toast, copy } from '../../js/lib.js';
import { flip, sure, input, field } from '../ui.js';
import { mark, AGENTS } from '../../data/agents.js';
function connections({ el, draw, S, D }) {
  let open = ''; const boss = () => D.role() !== 'member', fresh = () => 'sk_demo_' + [...crypto.getRandomValues(new Uint8Array(24))].map(x => 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789'[x % 56]).join('');
  function make() {
    const d = dialog('<div data-in></div>', { kind: 'a-small', theme: 'dark', label: 'New key', onclose: () => draw('[data-do=new]') }), box = $('[data-in]', d);
    box.innerHTML = `<form class="a-ask" novalidate><h2 class="t-title">What’s it for?</h2>${field('kn', '<span class="vh">Name of the key</span>', input('kn', { hint: 'Shop website', attrs: 'maxlength="40" autocomplete="off"' }))}<div class="duo"><button data-slot="button" data-size="lg" data-variant="default">${icon('plus')}<span>Make the key</span></button></div></form>`; $('#kn', d).focus();
    $('form', d).onsubmit = async e => { e.preventDefault(); const n = $('#kn', d).value.trim(); if (!n) { $('#kn-e', d).textContent = 'Give it a name.'; return $('#kn', d).focus(); } if (!await D.saving($('[data-variant=default]', d))) { $('#kn-e', d).textContent = 'That didn’t work. Press it again.'; return; }
      const k = fresh(); let took = false; D.set('keys', [{ id: S.uid('k-'), name: n, end: k.slice(-4), at: Date.now(), used: 0 }, ...D.keys()]);
      box.innerHTML = `<div class="a-ask"><h2 class="t-head" tabindex="-1">Copy it now.</h2><p class="t-body">You won’t see it again.</p><code class="ac-key" tabindex="0">${k}</code><div class="duo">${button('copy', 'Copy the key', { attrs: 'data-cp' })}${button('check', 'I’ve got it', { attrs: 'data-ok', variant: 'secondary' })}</div><p class="ac-said" role="status"></p></div>`; $('h2', d).focus(); $('[data-cp]', d).onclick = () => { took = true; copy(k); };
      $('[data-ok]', d).onclick = () => { if (!took) { took = true; $('.ac-said', d).textContent = 'You haven’t copied it yet. Press again to close.'; return; } d.close(); }; };
  }
  return {
    draw: () => { const l = D.plugged(), ks = D.keys(), cap = D.cap(); return `<h1 class="t-head" tabindex="-1">Who can work here</h1>
      ${l.length ? `<div class="ac-plugs">${l.map(a => `<div class="ac-plug"><button type="button" data-do="open" data-k="${a.k}" aria-expanded="${open === a.k}"><span class="ac-ic">${mark(a.k)}</span><span><b>${a.name}</b><small>${a.may.length ? D.MAY.filter(m => a.may.includes(m[0])).map(m => m[1].toLowerCase()).join(', ').replace(/^./, c => c.toUpperCase()) : 'Nothing, right now'}</small></span><span class="end quiet">${S.since(a.at)}</span></button>${open === a.k ? `<div>${D.MAY.map(([m, n]) => sw(`${a.k}-${m}`, n, a.may.includes(m), 'may', { attrs: `data-k="${a.k}" data-m="${m}"` })).join('')}${by('x', `Unplug ${a.name}`, 'out', { size: 'default', attrs: `data-k="${a.k}"` })}</div>` : ''}</div>`).join('')}</div>` : `<section class="ac-drop is-low" data-theme="yellow"><div><h2 class="t-head">No agents yet.</h2><p class="t-title">Claude, ChatGPT and Cursor can work here.</p></div>${critter('bird-turn')}</section>`}
      <div class="ac-end">${button('plug', l.length ? 'Plug in another' : 'Plug one in', { href: '#connect' })}</div><a class="ac-line" href="#settings/usage">${cap.on ? `Together they can spend ${cap.n} credits a day.` : 'They can spend as much as you have.'} Change it</a>
      <section class="a-sec ac-gap"><div class="all-h"><h2 class="t-title">Keys, for your own code</h2>${boss() ? by('plus', 'New key', 'new', { size: 'default' }) : ''}</div>${ks.length ? `<div class="a-rows">${ks.map(k => `<div><span><b>${esc(k.name)}</b><small>Ends in ${esc(k.end)}. ${k.used ? `Used ${S.since(k.used).toLowerCase()}${/Yest|Now/.test(S.since(k.used)) ? '' : ' ago'}` : 'Never used'}</small></span><span class="end">${boss() ? by('x', 'Switch off', 'kill', { size: 'default', variant: 'ghost', attrs: `data-id="${k.id}" aria-label="Switch off ${esc(k.name)}"` }) : ''}</span></div>`).join('')}</div>` : `<p class="t-body quiet">${boss() ? 'None yet.' : 'Only the owner and admins make keys.'}</p>`}</section>`; },
    press: {
      open: b => { open = open === b.dataset.k ? '' : b.dataset.k; draw(`[data-do=open][data-k=${b.dataset.k}]`); },
      may: b => { const { k, m } = b.dataset, on = flip(b); D.set('agents', D.plugged().map(a => a.k === k ? { ...a, may: on ? [...a.may, m] : a.may.filter(x => x !== m) } : a)); draw(`#${k}-${m}`); },
      out: b => { const was = D.plugged(), a = was.find(x => x.k === b.dataset.k); D.set('agents', was.filter(x => x !== a)); open = ''; draw('h1'); toast(`${a.name} is out.`, ['Undo', () => { D.set('agents', was); draw(); }]); },
      new: make, kill: async b => { const k = D.keys().find(x => x.id === b.dataset.id); if (!await sure('Switch this key off?', { line: `Anything using ${esc(k.name)} stops right away.`, yes: 'Switch it off', no: 'Keep it on' })) return; D.set('keys', D.keys().filter(x => x.id !== k.id)); draw('h1'); toast('Off for good.'); }
    }
  };
}
export default { connections };
