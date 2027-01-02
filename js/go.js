/* The only way to start an idea. Make it for me calls go(), wherever it is pressed. It decides: the door, the website question,
   credits, the person's chat, or made here. Nothing here waits, so the press itself can still open a tab. */
import { store, toast, leave, log } from './lib.js';
import { find, title, canMake, example } from './spaces.js';
import { runOf } from '../data/plans.js';
import { agentBy, handOff, request } from './agent.js';
import * as S from '../app/state.js';
/* these import this file too, so they are only ever used inside functions */
import * as door from './door.js';
import * as frame from '../app/frame.js';
/* loaded beside, not before: every page needs this file, and only two need the drawn idea */
let idea = null; import('./idea.js').then(m => { idea = m; }, () => {});

/* What someone wanted when they could not start yet. One at a time, for a day. It never starts by itself. */
export const keep = ({ k, how = '', agent = '' }) => store.set('want', { k, how, agent, at: Date.now() });
export const drop = () => store.set('want', null);
export function held() { const w = store.get('want', null); return w && Date.now() - w.at < 864e5 && find(w.k) ? w : null; }

const offline = () => !navigator.onLine || document.documentElement.hasAttribute('data-offline');
const show = k => { if (!idea?.mounted(k)) leave('space/' + k); };
/* true: the tab is open, or the words are copied. false: the browser stopped it */
export const openChat = (agent, text) => handOff(agentBy(agent), text);

/* A sent idea starts by itself once the chat says yes. From then on it is not waiting for anyone, so it must not be offered again. */
S.on('jobs', () => { const w = store.get('want', null), j = w && S.jobOf(w.k); if (j && (/^(waiting|making)$/.test(j.state) || j.state === 'done' && j.ended > w.at)) drop(); });

/* go({ k, how, agent }) -> 'started' | 'sent' | 'live' | 'page' | 'door' | 'short' | 'no'.  how: 'here', 'chat', or '' for wherever they make things.
   late: the press came before the site was ready, so no tab is opened for it. The send screen asks instead */
export function go({ k, how = '', agent = '', late = false }) {
  const s = find(k); if (!s) { toast('That one isn’t here.'); return 'no'; }
  if (s.form) { leave('spaces/open/' + k); return 'page'; }
  if (!canMake(s)) { leave('space/' + k); return 'page'; }
  log('make', { k });
  const j = S.jobOf(k), sent = j?.state === 'sent';
  if (S.isLive(j) && !(sent && how === 'here')) { if (held()?.k === k) drop(); show(k); return 'live'; }
  keep({ k, how, agent });
  if (offline()) { toast('You’re offline. Your idea is saved.'); return 'no'; }
  const place = S.place(), chat = (how || (place === 'here' ? 'here' : 'chat')) === 'chat'; agent ||= place !== 'here' ? place : S.agent();
  if (!S.signedIn()) { door.openDoor({ idea: s, at: how === 'chat' && !S.knows(agent) ? 'add' : 'door', how, agent }); return 'door'; }
  if (!S.siteAsked()) { door.openDoor({ idea: s, at: 'site', how, agent }); return 'door'; }
  const cost = S.costOf(s), short = () => { frame.shortOf(cost, { idea: s }); return 'short'; };
  if (cost > S.credits()) return short();
  if (sent) { S.heard(j.id, 'here'); drop(); show(k); return 'started'; }
  if (chat && !S.plugged(agent)) { door.openDoor({ idea: s, at: 'add', how: 'chat', agent }); return 'door'; }
  if (chat && (late || !openChat(agent, request(s)))) { door.openDoor({ idea: s, at: 'send', how: 'chat', agent, blocked: late ? 0 : 1 }); return 'door'; }
  const made = S.start({ key: k, route: chat ? 'chat' : 'here', agent: chat ? agent : '', state: chat ? 'sent' : 'waiting', where: 'space/' + k, title: title(s), cost, free: S.isFree(s), secs: runOf(s).secs ? 12 : 7, make: example(s) });
  if (!made) return short(); /* another tab spent them a moment ago */
  drop(); show(k); return chat ? 'sent' : 'started';
}

/* What each button from S.say(job).acts does. */
const ACT = {
  stop: j => { const free = j.free, was = S.job(j.id)?.state; S.stop(j.id); if (was === 'waiting' || was === 'making') toast(free ? 'Stopped.' : 'Stopped. Your credits are back.'); },
  here: j => go({ k: j.key, how: 'here' }),
  never: j => S.heard(j.id, 'no'),
  /* kept, so the page after paying can go straight on with it */
  credits: j => { keep({ k: j.key, how: 'here' }); frame.shortOf(S.costOf(find(j.key)), { idea: find(j.key) }); },
  again: j => go({ k: j.key, how: j.route, agent: j.agent }),
  another: j => go({ k: j.key }),
  open: j => leave('library?open=' + j.made[0])
};
export const act = (name, job) => ACT[name]?.(job);
