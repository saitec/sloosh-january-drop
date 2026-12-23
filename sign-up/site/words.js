/* Every word, number and link on these screens. Change it here.
   The server decides who gets the bonus, not this page. */
const MCP = 'https://mcp.sloosh.ai/mcp';
const BONUS = '50% more';
/* Your booking page (Cal.com, Calendly). Empty until someone pastes it here. */
const BOOK = '';
/* Emails that vanish. Just the common ones: the server should check a full, fresh list.
   Leave out private relays (iCloud Hide My Email, Firefox Relay, DuckDuckGo). Those are real people. */
const BURNER = /@(.+\.)?(maildrop|mailinator|guerrillamail|guerrillamailblock|sharklasers|grr|yopmail|10minutemail|10minemail|20minutemail|temp-mail|tempmail|tempmailo|tempr|tmpmail|throwawaymail|trashmail|trash-mail|getnada|nada|dispostable|fakeinbox|mohmal|emailondeck|mailnesia|moakt|mintemail|discard|burnermail|mailcatch|spamgourmet|minutebox|inboxkitten)\.[a-z.]+$/i;
const FIRST = 'Use Sloosh. Look at my website and learn my brand. Then make me one ad, and show me the cost first.';
/* open: a link. copy: a line to paste. how: the only instruction anyone reads. start: opens the agent with FIRST typed in.
   Claude's link is Anthropic's own: claude.com/docs/connectors/building/directory-vs-custom */
const AGENTS = [
  { k: 'claude', name: 'Claude', how: 'Press Add, then Connect.', open: `https://claude.ai/customize/connectors?modal=add-custom-connector&connectorName=Sloosh&connectorUrl=${encodeURIComponent(MCP)}`, start: 'https://claude.ai/new?q=' },
  { k: 'chatgpt', name: 'ChatGPT', how: 'Find Sloosh. Press Connect.', open: 'https://chatgpt.com/apps', start: 'https://chatgpt.com/?prompt=' },
  { k: 'code', name: 'Claude Code', how: 'Copied. Paste it in Claude Code.', copy: '/plugin install sloosh --marketplace Shop-OS/sloosh-plugin' },
  { k: 'codex', name: 'Codex', how: 'Copied. Paste it in Codex.', copy: 'codex plugin marketplace add Shop-OS/sloosh-plugin && codex plugin add sloosh@sloosh && codex mcp login sloosh' },
  { k: 'cursor', name: 'Cursor', how: 'Press Install, then sign in.', open: `cursor://anysphere.cursor-deeplink/mcp/install?name=sloosh&config=${btoa(JSON.stringify({ url: MCP }))}` }
];
/* A phone gets the door and nothing else: no film, and none of its files. */
const PHONE = matchMedia('(max-width:700px),(max-height:500px)');
/* The line typed in the film. */
const JOBS = [{ ask: 'Make an ad for our winter hat' }];
/* Who waits on each screen. The door deals a different one each visit. Press them to meet the next. */
const CAST = {
  door: ['fox-camera', 'octopus-tools', 'cat-paint', 'frog-megaphone', 'hedgehog-swatches', 'mouse-clapper', 'squirrel-blocks', 'rabbit-pencil', 'dog-headphones', 'bird-mic'],
  login: ['owl-wink', 'hamster-heart', 'red-panda'], caught: ['raccoon'], code: ['penguin-envelope'], add: ['mouse-plug']
};
const SPACES = 'https://claude.ai/artifact/S3bADucNmMG4VhhzjG4wZk';

/* Runs in the head, before anything is drawn: how this person came in last time (never their email), and which mascot waits for them. */
const ASK = new URLSearchParams(location.search), last = {
  get: () => ASK.get('last') || (() => { try { return localStorage.getItem('sloosh-last') } catch { return '' } })() || '',
  set: v => { try { localStorage.setItem('sloosh-last', v) } catch {} }
};
const TURN = Object.fromEntries(Object.entries(CAST).map(([k, l]) => [k, ASK.has('still') ? 0 : Math.random() * l.length | 0]));
const mascot = k => `mascots/${CAST[k][TURN[k] % CAST[k].length]}.webp`;
{ const s = location.hash.slice(1).split('-')[0] || 'door', k = s === 'door' && last.get() ? 'login' : s;
  if (k !== 'door') document.documentElement.classList.add('hold');
  if (CAST[k]) document.head.append(Object.assign(document.createElement('link'), { rel: 'preload', as: 'image', href: mascot(k), fetchPriority: 'high' })); }
