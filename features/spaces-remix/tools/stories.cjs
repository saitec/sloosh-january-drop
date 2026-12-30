/* User stories, each run from a clean start in a real browser by pressing what the person would press.
   EXE=<chrome> PW=<playwright-core> node tools/stories.cjs [baseURL] [part, from 0] [parts] [only stories with these words]
   "Seen" means seen: big enough to read, on the screen, with nothing on top of it. A button that toggles an attribute is not a pass.
   After every story the page must also have no errors, no missing files, nothing spilling sideways and no text squeezed to nothing. */
const { chromium } = require(process.env.PW || 'playwright-core');
const base = process.argv[2] || 'http://localhost:4702/', part = +process.argv[3] || 0, parts = +process.argv[4] || 1, only = process.argv[5];
const w = ms => new Promise(r => setTimeout(r, ms)), L = [];
const S = (who, says, plan, start, run) => L.push({ who, says, plan, start, run, phone: /phone/.test(who) });

/* ---------- 1. someone new, on a laptop ---------- */
const NEW = 'someone new';
S(NEW, 'I see work before words', '', '#home', async h => h.is(await h.e(() => [...document.querySelectorAll('.tile')].filter(t => t.getBoundingClientRect().top < innerHeight).length >= 5)));
S(NEW, 'I am told my first credits are free', '', '#home', h => h.sees('.join', /first\s+credits are free/i));
S(NEW, 'I can continue with Google', '', '#home', async h => h.is(/sloosh\.ai\/sign-up/.test(await h.leaves('.join .g-b'))));
S(NEW, 'I can use my email instead', '', '#home', async h => h.is(/sloosh\.ai\/sign-up/.test(await h.leaves('.join .sl-btn:not(.g-b)'))));
S(NEW, 'I can continue from the top bar', '', '#home', async h => h.is(/sloosh\.ai\/sign-up/.test(await h.leaves('.go-up'))));
S(NEW, 'I am never asked to log in', '', '#home', async h => h.is(!/log ?in|sign ?in/i.test(await h.text('body'))));
S(NEW, 'I am never told how many credits I get', '', '#home', async h => h.is(!/\d+ free credits/i.test(await h.text('body'))));
S(NEW, 'I see one yellow button, not four', '', '#home', async h => h.is(await h.yellow() <= 1, await h.yellow()));
S(NEW, 'I see the offer and when it ends', '', '#home', async h => { await h.sees('.sale', /First month from \$1/); await h.sees('.sale', /days left|Last day/); });
S(NEW, 'the offer takes me to plans', '', '#home', async h => { await h.press('.sale-a'); h.at('#plans'); await h.sees('.pls'); });
S(NEW, 'I can close the offer and it stays closed', '', '#home', async h => { await h.press('[data-act=no-sale]'); await h.gone('.sale'); await h.p.reload(); await w(900); await h.gone('.sale'); });
S(NEW, '3D and Animation come first', '', '#home', async h => h.is(await h.e(() => [...document.querySelectorAll('.chips .chip')].slice(0, 2).map(c => c.innerText.trim()).join()) === '3D,Animation'));
S(NEW, 'I open 3D and see what dropped', '', '#home', async h => { await h.press('.chip[data-v="3D"]'); await h.sees('.lc-3d h2', /Astra/); await h.sees('.lc-p a'); });
S(NEW, 'I open a 3D post and get a way to make it', '', '#drop-3d', async h => { await h.press('.lc-p a'); await h.sees('.rail h1'); await h.sees('[data-go]', /Continue with/); });
S(NEW, 'I open Animation and see three steps', '', '#home', async h => { await h.press('.chip[data-v="Animation"]'); await h.sees('.lc-animation h2', /Kling/); h.is(await h.count('.lc-t li') === 3); });
S(NEW, 'the page keeps going as I scroll', '', '#home', async h => { const a = await h.count('.tile'); await h.scroll(7); h.is(await h.count('.tile') > a + 8, `${a} to ${await h.count('.tile')}`); });
S(NEW, 'I can shuffle what I see', '', '#home', async h => { const f = () => h.e(() => [...document.querySelectorAll('.flow .tile a')].slice(0, 6).map(a => a.hash).join()); const a = await f(); await h.press('[data-act=shuffle]'); h.is(a !== await f()); });
S(NEW, 'I can see the most recreated first', '', '#home', async h => { await h.press('.chip[data-v="Most recreated"]'); await h.sees('.flow .tile a[href="#space-paparazzi"]'); });
S(NEW, 'I can see the newest first', '', '#home', async h => { await h.press('.chip[data-v="Newest"]'); await h.sees('.flow .tile'); h.is(await h.e(() => document.querySelector('.chip[data-v="Newest"]').getAttribute('aria-pressed') === 'true')); });
S(NEW, 'the logo takes me home', '', '#plans', async h => { await h.press('.mark'); h.at(/^(#home)?$/); await h.sees('.tile'); });
S(NEW, 'I can read what a coin is', '', '#home', async h => { await h.press('.menu-b'); await h.press('[data-menu] [data-act=coins]'); await h.sees('dialog h2', /Earn coins/); await h.sees('dialog .how li:nth-child(3)', /You earn coins/); });
S(NEW, 'from coins I can go and share', '', '#home', async h => { await h.press('.menu-b'); await h.press('[data-menu] [data-act=coins]'); await h.press('dialog [data-act=share]'); await h.sees('dialog h2', /Share how you made it/); });
S(NEW, 'I can find the terms and privacy', '', '#home', async h => { await h.press('.menu-b'); await h.sees('.legal a[href*=terms]'); await h.sees('.legal a[href*=privacy]'); });
S(NEW, 'the menu icons are the size of the words', '', '#home', async h => { await h.press('.menu-b'); h.is(await h.e(() => [...document.querySelectorAll('#pop-menu svg')].filter(s => s.getBoundingClientRect().width).every(s => s.getBoundingClientRect().width <= 24)), 'an icon is huge'); });
S(NEW, 'Escape closes the menu', '', '#home', async h => { await h.press('.menu-b'); await h.p.keyboard.press('Escape'); await w(300); await h.gone('#pop-menu'); });
S(NEW, 'I can turn click sounds off, and they stay off', '', '#home', async h => { await h.press('.menu-b'); const a = await h.attr('.sl-mute', 'aria-pressed'); await h.press('.sl-mute'); const b = await h.attr('.sl-mute', 'aria-pressed'); h.is(a !== b); await h.p.reload(); await w(900); h.is(await h.attr('.sl-mute', 'aria-pressed') === b, 'forgotten'); });
S(NEW, 'I can connect my agent from the menu', '', '#home', async h => { await h.press('.menu-b'); h.is(/sloosh\.ai\/mcp/.test(await h.leaves('[data-menu] a[href*=mcp]'))); });
S(NEW, 'I meet the people who make things', '', '#home', async h => { await h.until('.makers'); await h.sees('.makers .mk-c'); });
S(NEW, 'every creator card is full of their work', '', '#home', async h => { await h.until('.makers'); await h.e(() => document.querySelector('.makers').scrollIntoView()); await w(900); h.is(await h.e(() => [...document.querySelectorAll('.mk-p')].every(p => { const a = p.offsetWidth * p.offsetHeight, s = [...p.querySelectorAll('img')].reduce((n, i) => n + i.offsetWidth * i.offsetHeight, 0); return s / a > .95; })), 'a hole in a card'); });
S(NEW, 'I can open the top creator', '', '#home', async h => { await h.until('.makers'); await h.press('.mk-c'); await h.sees('.who-p h1'); await h.sees('.tile'); });
S(NEW, 'I can go back to where I was', '', '#home', async h => { await h.scroll(4); const y = await h.e(() => scrollY); await h.e(() => { location.hash = 'plans'; }); await w(900); await h.p.goBack(); await w(900); h.is(Math.abs(await h.e(() => scrollY) - y) < 80, `${y} then ${await h.e(() => scrollY)}`); });
S(NEW, 'a wrong link says so and helps me out', '', '#nowhere', async h => { await h.sees('.nil', /isn.t here/); await h.sees('.nil .ob svg'); await h.press('.nil .sl-btn'); await h.sees('.tile'); });
S(NEW, 'an old Space link says so and helps me out', '', '#space-gone', async h => { await h.sees('.nil', /isn.t here/); await h.press('.nil .sl-btn'); await h.sees('.tile'); });

/* ---------- 2. someone looking for something ---------- */
const LOOK = 'someone searching';
S(LOOK, 'I press / and start typing', '', '#home', async h => { await h.p.keyboard.press('/'); h.is(await h.e(() => document.activeElement.id === 'q')); });
S(LOOK, 'search opens with ideas and work', '', '#search', async h => { await h.sees('.sr h1', /Search/); await h.sees('.found .chip', /Food/); await h.sees('.tile'); });
for (const word of ['Food', 'Fashion', 'Poster', 'Clay', 'Seedance', 'Portrait']) S(LOOK, `I press the idea "${word}" and get work`, '', '#search', async h => { await h.press(`.found [data-v="${word}"]`); await h.sees('.sr h1', new RegExp(`^\\d+ for ${word}`)); await h.sees('.tile'); });
for (const [word, k] of [['burger', ''], ['hoodie', 'street'], ['ferry', 'ferry'], ['perfume', ''], ['lollipop', 'street'], ['gingerbread', 'ginger'], ['dancer', 'dancer'], ['pixel', 'pixelfood']]) S(LOOK, `I type "${word}" and find it`, '', '#home', async h => { await h.type(word); await h.sees('.sr h1', new RegExp('^\\d+ for')); await h.sees(k ? `.tile a[href="#space-${k}"]` : '.tile'); });
S(LOOK, 'the number at the top is the number I get', '', '#home', async h => { await h.type('food'); const n = parseInt(await h.text('.sr h1'), 10); h.is(n === await h.e(() => new Set([...document.querySelectorAll('[data-feed] .tile a')].map(a => a.hash)).size), `${n} said`); });
S(LOOK, 'capitals and spaces do not matter', '', '#home', async h => { await h.type('  FOOD '); await h.sees('.sr h1', /^\d+ for FOOD/); });
S(LOOK, 'two words narrow it down', '', '#home', async h => { await h.type('food'); const a = parseInt(await h.text('.sr h1'), 10); await h.type('food pixel'); h.is(parseInt(await h.text('.sr h1'), 10) < a); });
S(LOOK, 'I type a creator and find their work', '', '#home', async h => { await h.type('surya'); await h.sees('.tile a[href="#space-rainy"]'); });
S(LOOK, 'I type a model and can open its page', '', '#home', async h => { await h.type('kling'); await h.press('.found a'); await h.sees('.who-p h1', /Kling/); });
S(LOOK, 'few results are followed by more to try', '', '#home', async h => { await h.type('kling'); await h.sees('.also h2', /More to try/); await h.sees('[data-rest] .tile'); });
S(LOOK, 'nothing found tells me and offers ideas', '', '#home', async h => { await h.type('zzqqx'); await h.sees('.sr h1', /No matches/); await h.sees('.nil .ob svg'); await h.sees('.found .chip'); });
S(LOOK, 'I clear a search that found nothing', '', '#home', async h => { await h.type('zzqqx'); await h.press('[data-act=clear]'); await h.sees('.tile'); h.is(await h.e(() => document.querySelector('#q').value === '')); });
S(LOOK, 'an idea rescues a search that found nothing', '', '#home', async h => { await h.type('zzqqx'); await h.press('.found [data-v="Food"]'); await h.sees('.tile'); });
S(LOOK, 'code in the box is only text', '', '#home', async h => { await h.type('<img src=x onerror=alert(1)>'); await h.sees('.sr h1'); h.is(await h.count('.sr img') === 0); });
S(LOOK, 'a very long search does not break the page', '', '#home', async h => { await h.type('a'.repeat(300)); await h.sees('.sr h1', /No matches/); });
S(LOOK, 'Escape empties the box', '', '#home', async h => { await h.type('food'); await h.p.keyboard.press('Escape'); await w(500); h.is(await h.e(() => document.querySelector('#q').value === '')); });
S(LOOK, 'Enter takes me to the first result', '', '#home', async h => { await h.type('food'); await h.p.keyboard.press('Enter'); await w(200); await h.p.keyboard.press('Enter'); await w(1000); await h.sees('.rail h1'); });
S(LOOK, 'I open a result and step to the next one', '', '#home', async h => { await h.type('food'); await h.press('[data-feed] .tile a'); const a = await h.text('.rail h1'); await h.press('[data-act=step][data-v="1"]'); h.is(a !== await h.text('.rail h1')); });

/* ---------- 3. a brand with a kind of work in mind ---------- */
const BRAND = 'a brand';
for (const k of ['Ads', 'Motion', 'Photo', 'Product', 'Fashion', 'Food', 'Handmade']) {
  S(BRAND, `I press ${k} and see that kind`, '', '#home', async h => { await h.press(`.chip[data-v="${k}"]`); await h.sees('.flow .tile'); h.is(await h.attr(`.chip[data-v="${k}"]`, 'aria-pressed') === 'true'); });
}
for (const k of ['food', 'fashion', 'product', 'motion', 'photo', 'handmade']) S(BRAND, `a shared link to ${k} opens on it`, '', '#kind-' + k, async h => { await h.sees('main h1', new RegExp(k, 'i')); await h.sees('.tile'); });
S(BRAND, 'I press Techniques and can put some together', '', '#home', async h => { await h.press('.chip[data-v="Techniques"]'); await h.sees('.flow'); });
S(BRAND, 'I pick a fourth technique and it joins the film', '', '#kind-techniques', async h => { const a = await h.count('.clip'); await h.press('[data-act=mix][data-v=t-wall]'); h.is(await h.count('.clip') === a + 1); });
S(BRAND, 'I take a technique out again', '', '#kind-techniques', async h => { const a = await h.count('.clip'); await h.press('[data-act=mix][data-v=t-dots]'); h.is(await h.count('.clip') === a - 1); });
S(BRAND, 'I open an advert and learn what to bring', '', '#space-ugc-ad', async h => { await h.sees('.kl li', /photos of your product/); await h.sees('.kl .got', /You get/); });
S(BRAND, 'I look at the other examples of an advert', '', '#space-ugc-ad', async h => { const a = await h.attr('[data-film]', 'src'); await h.press('.strip.pics button:nth-child(2)'); h.is(a !== await h.attr('[data-film]', 'src')); h.is(await h.attr('.strip.pics button:nth-child(2)', 'aria-current') === 'true'); });
S(BRAND, 'an advert runs on Sloosh', '', '#space-ugc-ad', async h => h.is(/sloosh\.ai/.test(await h.leaves('[data-runb]'))));
for (const k of ['flash-food', 'retro-video', 'hands-at-the-table', 'flash-night', 'moodboard-shoot']) S(BRAND, `the ready-made Space "${k}" says what I give and get`, '', '#space-' + k, async h => { await h.sees('.rail h1'); await h.sees('.kl .got', /You get/); await h.sees('[data-runb]', /Run/); });

/* ---------- 4. a creator, inside a Space ---------- */
const MAKER = 'a creator';
S(MAKER, 'a tall picture has its neighbours beside it, not empty bars', '', '#space-street', async h => { h.is(await h.count('.nb') === 2); const n = await h.text('.rail h1'); await h.press('.nb-r'); h.is(await h.text('.rail h1') !== n); });
S(MAKER, 'a wide picture sits on its own colour, not on black', '', '#space-toy', async h => h.is(await h.e(() => !['rgb(0, 0, 0)', 'rgba(0, 0, 0, 0)'].includes(getComputedStyle(document.querySelector('.stage')).backgroundColor))));
S(MAKER, 'I see who made it and what they earned', '', '#space-street', async h => { await h.sees('.maker', /Manish/); await h.sees('.maker', /earned/); });
const PIC = require('path').join(__dirname, '../../sign-up/site/img/hat.webp'), dyed = h => h.until('.tint.on');
S(MAKER, 'I turn the blue in a poster red, and the recipe says so', '', '#space-street', async h => { await h.press('[data-to="#E5432D"]'); await dyed(h); const u = decodeURIComponent(await h.e(() => document.querySelector('[data-go]').href)); h.is(/turn the blue .* red/.test(u), 'the recipe does not say it'); });
S(MAKER, 'I change a film while it plays', '', '#space-fisheye', async h => { await h.press('[data-to="#1F9D61"]'); await dyed(h); await h.sees('[data-was]', /Original/); });
S(MAKER, 'I put a colour back', '', '#space-street', async h => { await h.press('[data-to="#E5432D"]'); await dyed(h); await h.press('[data-to="#E5432D"]'); await h.e(() => new Promise(r => setTimeout(r, 900))); h.is(await h.e(() => !document.querySelector('.tint.on') && !document.querySelector('[data-was]')), 'still changed'); });
S(MAKER, 'I add my product and the work takes its colour', '', '#space-street', async h => { await h.p.setInputFiles('.my-a input', PIC); await h.until('.hc img'); await dyed(h); const u = decodeURIComponent(await h.e(() => document.querySelector('[data-go]').href)); h.is(/1 picture/.test(u) && /Change the colours/.test(u), u.slice(0, 200)); });
S(MAKER, 'I take my product off again', '', '#space-street', async h => { await h.p.setInputFiles('.my-a input', PIC); await h.until('.hc img'); await h.press('[data-off]'); h.is(await h.e(() => !document.querySelector('.hc')), 'still there'); });
S(MAKER, 'the suggested change opens in the brief', '', '#space-street', async h => { await h.press('[data-eg]'); await h.until('dialog[open] textarea'); h.is(await h.e(() => /hoodie/.test(document.querySelector('dialog[open] textarea').value)), 'empty brief'); });
S(NEW, 'I see the whole wall in my colour', '', '#home', async h => { await h.press('.pb-b'); await h.press('[data-wall="#1F9D61"]'); await h.until('canvas.wt'); });
S(NEW, 'my logo gives the wall its colour', '', '#home', async h => { await h.press('.pb-b'); await h.p.setInputFiles('[data-wallf]', PIC); await h.until('canvas.wt'); });
S(NEW, 'a piece opens in the colour I picked', '', '#home', async h => { await h.press('.pb-b'); await h.press('[data-wall="#8B5CF6"]'); await h.until('canvas.wt'); await h.press('.tile a[data-piece="rings"]'); await dyed(h); });
S(NEW, 'I take my colour off the wall', '', '#home', async h => { await h.press('.pb-b'); await h.press('[data-wall="#1F9D61"]'); await h.until('canvas.wt'); await h.press('.pb-x'); await h.e(() => new Promise(r => setTimeout(r, 500))); h.is(await h.e(() => !document.querySelector('canvas.wt') && !JSON.parse(localStorage.getItem('sloosh-colour') || '""')), 'still painted'); });
S(MAKER, 'I open the person who made it', '', '#space-street', async h => { await h.press('.maker'); h.at('#by-manish'); await h.sees('.who-p h1', /Manish/); });
S(MAKER, 'I open the model it used', '', '#space-street', async h => { await h.press('.facts a[href^="#model-"]'); await h.sees('main h1', /Seedream/); });
S(MAKER, 'I open the recipe and can really read it', '', '#space-street', async h => { await h.press('[data-act=recipe]'); await h.sees('.rx pre', /\w{4,}/); h.is(await h.e(() => { const r = document.querySelector('.rx pre').getBoundingClientRect(); return r.width > 200 && r.height > 100 && r.height < 700; }), 'the recipe has no room'); });
S(MAKER, 'I close the recipe again', '', '#space-street', async h => { await h.press('[data-act=recipe]'); await h.press('[data-act=recipe]'); h.is(await h.e(() => document.querySelector('.rx-b').offsetHeight < 4)); });
S(MAKER, 'I step to the next Space', '', '#space-street', async h => { const a = await h.text('.rail h1'); await h.press('[data-act=step][data-v="1"]'); h.is(a !== await h.text('.rail h1')); });
S(MAKER, 'I step back to where I began', '', '#space-street', async h => { const a = await h.text('.rail h1'); await h.press('[data-act=step][data-v="1"]'); await h.press('[data-act=step][data-v="-1"]'); h.is(a === await h.text('.rail h1')); });
S(MAKER, 'the arrow keys step too', '', '#space-street', async h => { const a = await h.text('.rail h1'); await h.p.keyboard.press('ArrowRight'); await w(900); h.is(a !== await h.text('.rail h1')); });
S(MAKER, 'the back button takes me to the wall', '', '#home', async h => { await h.press('.flow .tile a'); await h.press('[data-back]'); await h.sees('.tile'); h.at(/^(#home)?$/); });
S(MAKER, 'I play and pause a film', '', '#space-dancer', async h => { const p = () => h.e(() => document.querySelector('[data-film]').paused), a = await p(); await h.press('[data-act=play]'); h.is(a !== await p()); });
S(MAKER, 'I turn a film up', '', '#space-dancer', async h => { await h.press('[data-act=film-sound]'); h.is(await h.e(() => !document.querySelector('[data-film]').muted)); });
S(MAKER, 'I jump to a moment in a film', '', '#space-dancer', async h => { const t = +await h.attr('.kl [data-v="2"]', 'data-t'); await h.press('.kl [data-v="2"]'); await w(500); h.is(await h.e(t => { const x = document.querySelector('[data-film]').currentTime; return x >= t - .1 && x < t + 3; }, t)); });
S(MAKER, 'I drag along the timeline', '', '#space-dancer', async h => { const r = await (await h.p.$('.tl-track')).boundingBox(); await h.p.mouse.move(r.x + 20, r.y + 20); await h.p.mouse.down(); await h.p.mouse.move(r.x + r.width * .7, r.y + 20, { steps: 6 }); await w(500); h.is(await h.e(() => { const v = document.querySelector('[data-film]'); return Math.abs(v.currentTime / v.duration - .7) < .08; })); await h.p.mouse.up(); });
S(MAKER, 'a shared link to one shot opens at that shot', '', '#space-dancer-shot3', async h => { await w(600); h.is(await h.e(() => document.querySelector('[data-film]').currentTime > 1)); });
S(MAKER, 'a wide film fills its stage', '', '#space-t-loud', async h => h.is(await h.e(() => { const s = document.querySelector('.stage').getBoundingClientRect(); return s.height > innerHeight * .6; })));
S(MAKER, 'more like this really is there', '', '#space-street', async h => { await h.sees('.also h2', /More like this/); await h.sees('[data-like] .tile'); });
S(MAKER, 'I open something from more like this', '', '#space-street', async h => { await h.press('[data-like] .tile a'); await h.sees('.rail h1'); h.is(await h.text('.rail h1') !== 'Loud hoodie poster'); });
S(MAKER, 'the buttons never cover the words', '', '#space-ferry', async h => { await h.e(() => scrollTo(0, 0)); h.is(await h.e(() => { const d = document.querySelector('.dock').getBoundingClientRect(); return [...document.querySelectorAll('.rail h1,.rail h1+p,.facts')].every(e => e.getBoundingClientRect().bottom <= d.top); })); });
S(MAKER, 'the two buttons are the same height', '', '#space-street', async h => h.is(await h.e(() => document.querySelector('.dock-r').offsetHeight === document.querySelector('[data-go]').offsetHeight)));
S(MAKER, 'only Run is yellow', '', '#space-street', async h => h.is(await h.yellow() === 1, await h.yellow()));
for (const k of ['sax', 'rings', 'coupe', 'popup', 'horse', 'chalk', 'paparazzi', 'toy', 'orbit', 'octopus', 'clay', 'ribbon', 'fisheye', 'anime', 'alpine', 'park', 'freeze', 'stairs', 'moto', 'balm', 'ginger', 'rainy', 'library', 'donuts', 'sequin', 'vlog', 'staff', 'kurta', 'family', 'serum', 'actor', 'teal', 'dish', 'pixelfood'])
  S(MAKER, `I open "${k}", see it and can make it`, '', '#space-' + k, async h => { await h.sees('.media img,.media video'); h.is(await h.e(() => { const m = document.querySelector('.media img,.media video'); return m.tagName === 'IMG' ? m.naturalWidth > 0 : m.readyState > 0 || !!m.poster; }), 'no picture'); await h.sees('.rail h1'); await h.sees('[data-go]', /Continue with/); await h.sees('[data-runb]', /Run/); });

/* ---------- 5. someone who works in an agent ---------- */
const AGENT = 'someone with an agent';
S(AGENT, 'I start with Claude', '', '#space-street', h => h.sees('[data-go]', /Continue with Claude/));
S(AGENT, 'I say what it is for and it travels with me', '', '#space-street', async h => { await h.press('[data-go]'); await h.p.fill('#bf-w', 'A tea brand, slow'); const u = decodeURIComponent(await h.leaves('[data-go2]')); h.is(u.startsWith('https://claude.ai/') && u.includes('A tea brand, slow'), u.slice(0, 80)); });
S(AGENT, 'I can press an idea instead of typing', '', '#space-street', async h => { await h.press('[data-go]'); await h.press('.eg button'); h.is(await h.e(() => document.querySelector('#bf-w').value.length > 5)); });
S(AGENT, 'I can add a link as a reference', '', '#space-street', async h => { await h.press('[data-go]'); await h.p.fill('#bf-l', 'https://example.com/look'); h.is(decodeURIComponent(await h.leaves('[data-go2]')).includes('example.com/look')); });
S(AGENT, 'I can add a picture and take it off', '', '#space-street', async h => { await h.press('[data-go]'); await h.p.setInputFiles('.bf input[type=file]', h.png); await w(500); await h.sees('.bf-t button'); await h.press('.bf-t button'); h.is(await h.count('.bf-t button') === 0); });
S(AGENT, 'I can leave the brief empty', '', '#space-street', async h => { await h.press('[data-go]'); h.is(/^https:\/\/claude\.ai/.test(await h.leaves('[data-go2]'))); });
S(AGENT, 'Escape closes the brief', '', '#space-street', async h => { await h.press('[data-go]'); await h.p.keyboard.press('Escape'); await w(400); await h.gone('dialog'); });
for (const [k, name] of [['chatgpt', 'ChatGPT'], ['cursor', 'Cursor'], ['code', 'Claude Code'], ['codex', 'Codex'], ['any', 'another agent']]) S(AGENT, `I switch to ${name}`, '', '#space-street', async h => { await h.press('.dock-up'); await h.sees('#pop-agent'); await h.press(`[data-agents] [data-v=${k}]`); await h.sees('[data-go]', new RegExp(name)); });
S(AGENT, 'my agent is remembered on the next Space', '', '#space-street', async h => { await h.press('.dock-up'); await h.press('[data-agents] [data-v=chatgpt]'); await h.to('#space-toy'); await h.sees('[data-go]', /ChatGPT/); });
S(AGENT, 'my agent is remembered tomorrow', '', '#space-street', async h => { await h.press('.dock-up'); await h.press('[data-agents] [data-v=cursor]'); await h.p.reload(); await w(1200); await h.sees('[data-go]', /Cursor/); });
S(AGENT, 'an agent with no web page gets a copy', '', '#space-street', async h => { await h.press('.dock-up'); await h.press('[data-agents] [data-v=codex]'); await h.press('[data-go]'); await h.press('[data-go2]'); h.is(/Sloosh/.test(await h.e(() => navigator.clipboard.readText()))); await h.sees('.sl-toast', /Copied/); });
S(AGENT, 'I can move through the agents with the arrow keys', '', '#space-street', async h => { await h.p.focus('.dock-up'); await h.p.keyboard.press('Enter'); await w(300); const a = await h.e(() => document.activeElement.dataset.v); await h.p.keyboard.press('ArrowDown'); h.is(a !== await h.e(() => document.activeElement.dataset.v)); });
S(AGENT, 'I can connect Sloosh to it', '', '#space-street', async h => { await h.press('.dock-up'); h.is(/\/mcp/.test(await h.leaves('#pop-agent a[href*=mcp]'))); });
S(AGENT, 'I copy straight from the wall', '', '#home', async h => { await h.p.hover('.flow .tile:has([data-act=copy])'); await w(300); await h.press('.flow .tile:has([data-act=copy]) [data-act=copy]'); h.is(/Sloosh/.test(await h.e(() => navigator.clipboard.readText()))); });

/* ---------- 6. running it on Sloosh ---------- */
const RUNNER = 'someone making it here';
S(RUNNER, 'new, I see the price before I join', '', '#space-street', async h => { await h.press('[data-runb]'); await h.sees('dialog h2', /Make this in one click/); await h.sees('.rn-c', /^1\s+credit$/); await h.sees('dialog .sl-btn--primary', /Continue with free credits/); });
S(RUNNER, 'after I join, the thing I wanted is waiting', '', '#space-street', async h => { await h.press('[data-runb]'); await h.leaves('dialog [data-act=signup]'); await h.p.keyboard.press('Escape'); await w(300); await h.press('.menu-b'); await h.press('[data-act=plan][data-v=free]'); await w(500); await h.sees('dialog h2', /Make this/); });
S(RUNNER, 'I see the price on the button', 'pro', '#space-ferry', h => h.sees('.dock-r .cost', /^\d+( credits)?$/));
S(RUNNER, 'the price on the button is the price I am asked', 'pro', '#space-ferry', async h => { const a = await h.text('.dock-r .cost'); await h.press('[data-runb]'); h.is(parseInt(a, 10) === parseInt(await h.text('.rn-c b'), 10), a); });
S(RUNNER, 'I press make and watch it move', 'pro', '#space-street', async h => { await h.press('[data-runb]'); await h.press('[data-act=make]'); await w(2200); await h.sees('dialog h2', /Making it/); const a = parseInt(await h.text('.rn-c b'), 10); await w(900); h.is(parseInt(await h.text('.rn-c b'), 10) > a); });
S(RUNNER, 'I close it and it carries on', 'pro', '#space-street', async h => { await h.press('[data-runb]'); await h.press('[data-act=make]'); await w(1200); await h.p.keyboard.press('Escape'); await w(500); await h.sees('.dock-r', /Making it/); });
S(RUNNER, 'I am told when it is ready, wherever I am', 'pro', '#space-street', async h => { await h.e(() => RUN.use({ watch: async (id, on) => { on({ state: 'making', p: .5 }); await new Promise(r => setTimeout(r, 2600)); on({ state: 'done' }); } })); await h.press('[data-runb]'); await h.press('[data-act=make]'); await h.p.keyboard.press('Escape'); await h.to('#home'); await w(1500); await h.sees('.sl-toast', /ready/); });
S(RUNNER, 'I see what I made', 'pro', '#space-street', async h => { await h.fast(); await h.press('[data-runb]'); await h.press('[data-act=make]'); await w(1600); await h.sees('dialog h2', /Here it is/); await h.sees('.rn-v img'); });
S(RUNNER, 'I refine it with my agent', 'pro', '#space-street', async h => { await h.fast(); await h.press('[data-runb]'); await h.press('[data-act=make]'); await w(1600); h.is(/claude\.ai/.test(await h.leaves('[data-act=refine]'))); });
S(RUNNER, 'I make another', 'pro', '#space-street', async h => { await h.fast(); await h.press('[data-runb]'); await h.press('[data-act=make]'); await w(1600); await h.press('[data-act=again]'); await h.sees('dialog h2', /Make this/); });
S(RUNNER, 'if it breaks, I am told it cost nothing', 'pro', '#space-street', async h => { await h.breaks(); await h.press('[data-runb]'); await h.press('[data-act=make]'); await w(600); await h.sees('dialog', /cost you nothing/); await h.sees('dialog .ob svg'); });
S(RUNNER, 'after it breaks I can try again', 'pro', '#space-street', async h => { await h.breaks(); await h.press('[data-runb]'); await h.press('[data-act=make]'); await w(600); await h.press('[data-act=again]'); await h.sees('dialog h2', /Make this/); });
S(RUNNER, 'pressing make twice pays once', 'pro', '#space-street', async h => { await h.press('[data-runb]'); await h.p.dblclick('[data-act=make]').catch(() => {}); await w(600); h.is(await h.e(() => RUN.busy().length === 1)); });
S(RUNNER, 'short of credits, I am offered a shorter one', 'free', '#space-ferry', async h => { await h.press('[data-runb]'); await h.sees('[data-act=shorter]', /5 second/); await h.press('[data-act=shorter]'); await w(1200); await h.sees('dialog h2', /Making it/); });
S(RUNNER, 'short of credits, I can see plans', 'free', '#space-ferry', async h => { await h.press('[data-runb]'); await h.press('dialog a[href="#plans"]'); h.at('#plans'); await h.gone('dialog'); });
S(RUNNER, 'changing my mind starts nothing', 'pro', '#space-street', async h => { await h.press('[data-runb]'); await h.press('dialog [data-act=close]'); await w(300); h.is(await h.e(() => RUN.busy().length === 0)); await h.sees('.dock-r', /Run/); });
S(RUNNER, 'pressing outside closes the box', 'pro', '#space-street', async h => { await h.press('[data-runb]'); await h.p.mouse.click(10, 400); await w(400); await h.gone('dialog'); });

/* ---------- 7. Discover ---------- */
const DISC = 'someone in Discover';
S(DISC, 'I see the newest model playing', '', '#discover', async h => { await h.sees('[data-ln] h1,[data-ln] h2'); h.is(await h.e(() => !!document.querySelector('[data-ln] video'))); });
for (const [i, name] of [[1, 'Kling'], [2, 'Astra'], [3, 'HappyWan']]) S(DISC, `I pick ${name} from the four`, '', '#discover', async h => { await h.press(`[data-ln-i="${i}"]`); await w(500); h.is(await h.e(i => [...document.querySelectorAll('[data-ln-i]')][i].matches('[aria-pressed=true],[aria-current=true],[aria-selected=true],.on'), i)); });
S(DISC, 'Make one takes me to something to make', '', '#discover', async h => { await h.press('[data-ln] .sl-btn--primary'); await w(900); h.is(await h.e(() => scrollY > 200 || /^#space|^#drop/.test(location.hash) || !!document.querySelector('dialog[open]'))); });
S(DISC, 'I see all the templates', '', '#discover', async h => { await h.press('.tps .sec .sl-btn'); h.at('#templates'); h.is(await h.count('.tp') === 44, await h.count('.tp')); });
for (const k of ['stories', 'explain', 'series', 'ads', 'launch', 'effects']) S(DISC, `I filter templates to ${k}`, '', '#templates', async h => { await h.press(`.chip[href="#templates-${k}"]`); await h.sees('h1', new RegExp(k, 'i')); await h.sees('.tp'); h.is(await h.count('.tp') < 44); });
S(DISC, 'I open a template and see steps, then what I get', '', '#templates', async h => { await h.press('.tpg a'); await h.sees('.kl li'); await h.sees('.kl .got', /You get/); });
S(DISC, 'I see where a template worked', '', '#templates', async h => { await h.press('.tpg canvas'); await h.sees('.wild a', /views/); });
S(DISC, 'a template goes back to its kind', '', '#templates', async h => { await h.press('.tpg a'); await h.press('a.maker'); h.at(/^#templates-/); await h.sees('.tp'); });
S(DISC, 'I pick a film to watch', '', '#discover', async h => { await h.press('.pt-l button:nth-child(3)'); await h.sees('.pt-r h3'); h.is(await h.text('.pt-r h3') !== 'City-wide race'); });
S(DISC, 'a longer film costs more', '', '#discover', async h => { const c = () => h.e(() => parseInt(document.querySelector('.pt [data-mm-run] .cost').innerText, 10)), a = await c(); await h.e(() => [...document.querySelectorAll('.pt-r .chip')].at(-1).click()); await w(300); h.is(await c() > a, `${a} then ${await c()}`); });
S(DISC, 'I can read the price on Run', '', '#discover', async h => { await h.show('.pt'); h.is(await h.e(() => { const c = getComputedStyle(document.querySelector('.pt [data-mm-run] .cost')); return c.backgroundColor !== c.color && !/0\.\d+\)$/.test(c.backgroundColor); })); });
S(DISC, 'I continue with my agent from the player', '', '#discover', async h => { await h.show('.pt'); await h.press('[data-mm-go]'); await w(400); h.is(await h.e(() => !!document.querySelector('dialog[open]')) || h.opened.length > 0); });
S(DISC, 'I watch the most remixed, full screen', '', '#discover', async h => { await h.press('.hv .sec .sl-btn'); h.at(/^#feed/); await h.sees('.fd article h2'); });
S(DISC, 'I go down the feed with the arrow keys', '', '#feed', async h => { const y = () => h.e(() => document.querySelector('.fd').scrollTop), a = await y(); await h.p.keyboard.press('ArrowDown'); await w(900); h.is(await y() > a); });
S(DISC, 'I compare models by sharpness', '', '#discover', async h => { await h.show('.mt'); await h.e(() => [...document.querySelectorAll('.mt button')].find(b => /Sharpest/.test(b.innerText)).click()); await w(400); await h.sees('.mt-r', /4K/); });
S(DISC, 'I switch to picture models', '', '#discover', async h => { await h.show('.mt'); await h.e(() => [...document.querySelectorAll('.mt button')].find(b => /Pictures/.test(b.innerText)).click()); await w(400); await h.sees('.mt-r', /Banana|Seedream|Imag/); });
S(DISC, 'I open a model from the table', '', '#discover', async h => { await h.press('.mt-r'); h.at(/^#model-/); await h.sees('.who-p h1'); });
S(DISC, 'a model page says what it can do', '', '#model-seedance-2-5', async h => { await h.sees('.stats', /longest/); await h.sees('.stats', /sharpest/); await h.sees('.tile'); });
S(DISC, 'a model with no films offers a way to try it', '', '#discover', async h => { const k = await h.e(async () => { for (const a of [...document.querySelectorAll('.mt-r')]) { location.hash = a.hash; await new Promise(r => setTimeout(r, 250)); if (!document.querySelector('main .tile')) return a.hash; } return ''; }); if (k) await h.sees('.nil .sl-btn', /Try it/); });

/* ---------- 8. Apps and prompt sheets ---------- */
const APPS = 'someone in Apps';
S(APPS, 'I rest on Apps and the drawer opens', '', '#home', async h => { await h.p.hover('[data-apps]'); await w(900); await h.sees('#pop-apps'); });
S(APPS, 'every app in the drawer is a full, tall card', '', '#home', async h => { await h.p.hover('[data-apps]'); await w(1100); h.is(await h.e(() => { const g = document.querySelector('.ad-g').getBoundingClientRect(), c = [...document.querySelectorAll('.ad')].map(a => a.getBoundingClientRect()); return c.length === 7 && c.every(r => Math.abs(r.height - g.height) < 3) && Math.abs(c.at(-1).right - g.right) < 3; }), 'the drawer has a hole'); });
S(APPS, 'no name in the drawer is cut off', '', '#home', async h => { await h.p.hover('[data-apps]'); await w(1100); h.is(await h.e(() => [...document.querySelectorAll('.ad')].every(a => a.querySelector('b').getBoundingClientRect().right <= a.getBoundingClientRect().right + 1))); });
S(APPS, 'I leave and the drawer closes', '', '#home', async h => { await h.p.hover('[data-apps]'); await w(700); await h.p.mouse.move(700, 880); await w(900); await h.gone('#pop-apps'); });
S(APPS, 'I press Apps and get the page', '', '#home', async h => { await h.p.click('[data-apps]'); await w(900); h.at('#apps'); await h.sees('h1', /Apps/); });
S(APPS, 'I open the drawer with the keyboard', '', '#home', async h => { await h.p.focus('[data-apps]'); await h.p.keyboard.press('Enter'); await w(700); await h.sees('#pop-apps'); });
S(APPS, 'I set up my Warehouse', '', '#apps', async h => h.is(/memory\.sloosh\.ai/.test(await h.leaves('.st-warehouse .sl-btn'))));
S(APPS, 'I connect an agent', '', '#apps', async h => h.is(/sloosh\.ai\/mcp/.test(await h.leaves('.st-agent .sl-btn'))));
for (const [k, u] of [['microdrama', 'microdrama'], ['retake', 'retake'], ['calypso', 'calypso'], ['explainer', 'explainer'], ['avatar', 'ai-avatar'], ['spacelab', 'spacelab']]) S(APPS, `I open ${k}`, '', '#apps', async h => h.is((await h.leaves(`.apc[href*="${u}"]`)).includes(u)));
for (const u of ['shadow-clone', 'background-remover', 'image-upscaler', 'white-background', 'change-background', 'relight', 'virtual-try-on', 'product-in-hand', 'headshot']) S(APPS, `I do one quick job: ${u}`, '', '#apps', async h => h.is((await h.leaves(`.tls a[href*="${u}"]`)).includes(u)));
S(APPS, 'I open the prompt sheets', '', '#learn', async h => { await h.sees('main a[href^="#lesson-"]'); h.is(await h.count('main a[href^="#lesson-"]') >= 8); });
for (const k of ['rules-first', 'moving-cuts', 'flash', 'by-numbers', 'touched-by-hand', 'ribbon', 'exact-product', 'pixel-grid']) S(APPS, `I read the sheet "${k}" and open its Space`, '', '#lesson-' + k, async h => { await h.sees('.rail h1'); await h.sees('.steps li div:not([hidden])'); await h.press('.rail .sl-btn--primary'); h.at(/^#space-/); });
S(APPS, 'I open the second step of a sheet', '', '#lesson-flash', async h => { await h.press('[data-act=lesson-step][data-v="1"]'); h.is(await h.attr('[data-act=lesson-step][data-v="1"]', 'aria-expanded') === 'true'); await h.sees('.steps li:nth-child(2) p'); });

/* ---------- 9. choosing a plan ---------- */
const BUY = 'someone choosing a plan';
S(BUY, 'I see the offer with real work in it', '', '#plans', async h => { await h.sees('.po h2', /First month from \$1/); h.is(await h.e(() => [...document.querySelectorAll('.po-v img')].length === 5 && [...document.querySelectorAll('.po-v img')].every(i => i.naturalWidth))); });
S(BUY, 'I watch the time run down', '', '#plans', async h => { const t = () => h.text('.po-c'), a = await t(); await w(1300); h.is(a !== await t()); await h.sees('.po-c', /days/); });
S(BUY, 'the four plans line up', '', '#plans', async h => h.is(await h.e(() => { const b = [...document.querySelectorAll('.pls .pc-t .sl-btn')].map(x => Math.round(x.getBoundingClientRect().top)); return b.length === 4 && Math.max(...b) - Math.min(...b) <= 2; })));
S(BUY, 'yearly, the four plans still line up', '', '#plans', async h => { await h.press('.pr-c [data-act=bill]'); h.is(await h.e(() => { const b = [...document.querySelectorAll('.pls .pc-t .sl-btn')].map(x => Math.round(x.getBoundingClientRect().top)); return b.length === 4 && Math.max(...b) - Math.min(...b) <= 2; })); });
S(BUY, 'one plan is marked as the pick', '', '#plans', async h => { await h.sees('.pc-pro h3', /Our pick/); h.is(await h.count('.pls h3 em') === 1); });
S(BUY, 'only the pick has a yellow button', '', '#plans', async h => { await h.show('.pls'); h.is(await h.yellow() === 1, await h.yellow()); });
for (const k of ['lite', 'creator', 'pro', 'max']) S(BUY, `I choose ${k} and go to pay`, '', '#plans', async h => h.is(/sloosh\.ai\/pricing/.test(await h.leaves(`.pls [data-act=checkout][data-k=${k}]`))));
S(BUY, 'I switch to yearly and every price changes', '', '#plans', async h => { const f = () => h.e(() => [...document.querySelectorAll('.pls .pc-p b')].map(b => b.innerText)), a = await f(); await h.press('.pr-c [data-act=bill]'); const b = await f(); h.is(a.length === 4 && a.every((x, i) => i === 0 || x !== b[i]), `${a} / ${b}`); });
S(BUY, 'every yearly saving is true', '', '#plans', async h => { await h.press('.pr-c [data-act=bill]'); h.is(await h.e(() => { const m = +document.querySelector('.bill em').innerText.match(/\d+/)[0], P = SLOOSH_PLANS.plans.filter(p => p.year), best = Math.max(...P.map(p => 1 - p.yearSale / (p.month * 12))) * 100; return Math.abs(best - m) <= 1; })); });
S(BUY, 'I look at plans for a team', '', '#plans', async h => { await h.press('[data-act=who][data-v="1"]'); h.is(await h.count('.pls .pc') === 3); await h.sees('.pls', /Talk to us/); });
S(BUY, 'I go back to plans for me', '', '#plans', async h => { await h.press('[data-act=who][data-v="1"]'); await h.press('[data-act=who][data-v=""]'); h.is(await h.count('.pls .pc') === 4); });
S(BUY, 'I say I make films and need more credits', '', '#plans', async h => { const f = () => h.e(() => +document.querySelector('[data-roll]').getAttribute('aria-label').replace(/\D/g, '')), a = await f(); await h.press('[data-act=make-kind]:nth-child(3)'); h.is(await f() > a, `${a} then ${await f()}`); });
S(BUY, 'the most films need the biggest plan', '', '#plans', async h => { await h.e(() => { const i = document.querySelector('#pf'); i.value = 50; i.dispatchEvent(new Event('input')); }); await w(400); await h.sees('.pf-a h3', /Max/); });
S(BUY, 'almost nothing needs the smallest plan', '', '#plans', async h => { await h.e(() => { for (const [q, v] of [['#pf', 0], ['#pp', 5]]) { const i = document.querySelector(q); i.value = v; i.dispatchEvent(new Event('input')); } }); await w(400); await h.sees('.pf-a h3', /Lite/); });
S(BUY, 'if I bring people, I am shown a plan with seats', '', '#plans', async h => { await h.press('[data-act=need][data-v=people]'); await h.sees('.pf-a h3', /Pro|Max/); });
S(BUY, 'if I need batch runs, the answer has them', '', '#plans', async h => { await h.press('[data-act=need][data-v=batch]'); h.is(await h.e(() => { const n = document.querySelector('.pf-a h3').innerText.trim().split(/\s/)[0]; return !!SLOOSH_PLANS.plans.find(p => p.name === n).batch; })); });
S(BUY, 'I compare everything, then less', '', '#plans', async h => { await h.press('[data-act=cmp-more]'); await h.sees('.cmp-m', /Show less/); await h.press('[data-act=cmp-more]'); await h.sees('.cmp-m', /Compare everything/); });
S(BUY, 'the comparison does its sums right', '', '#plans', async h => h.is(await h.e(() => { const r = [...document.querySelectorAll('.cmp-t tbody tr')].find(r => /Nano Banana 3, 2K/.test(r.innerText)), v = [...r.querySelectorAll('td')].map(t => +t.innerText.replace(/\D/g, '')).filter(Boolean).slice(-4), k = SLOOSH_PLANS.table.pictures[0][1]; return SLOOSH_PLANS.plans.every((p, i) => v[i] === Math.floor(p.credits / k)); })));
S(BUY, '"How do credits work?" takes me to the answer', '', '#plans', async h => { await h.press('[data-act=to-faq]'); await w(900); await h.sees('.faq details[open] p', /credits/); });
S(BUY, 'I open a question and the last one closes', '', '#plans', async h => { await h.press('.faq details:nth-of-type(1) summary'); await h.press('.faq details:nth-of-type(3) summary'); h.is(await h.count('.faq details[open]') === 1); });
S('someone on Pro', 'I see which plan is mine', 'pro', '#plans', async h => { await h.sees('.pc-pro h3', /Yours/); await h.sees('.pc-pro', /Your plan now/); });
S('someone on Pro', 'I see my credits, not an offer to join', 'pro', '#home', async h => { await h.sees('.credits', /\d+/); await h.gone('.go-up'); h.is(await h.count('.join') === 0); });
S('someone on the free plan', 'my credits show as a level I can see', 'free', '#home', async h => h.is(await h.e(() => { const r = document.querySelector('.credits .lv i').getBoundingClientRect(); return r.width >= 24 && r.height >= 6; })));
S('someone on the free plan', 'I see my credits and a way to Pro', 'free', '#home', async h => { await h.sees('.credits', /Get Pro/); await h.press('.credits'); h.at('#plans'); });

/* ---------- 10. someone sharing ---------- */
const SHARE = 'someone sharing';
const openShare = async h => { await h.press('.menu-b'); await h.press('[data-menu] [data-act=share]'); };
const share = async (h, name = 'My tea film') => { await openShare(h); await h.p.setInputFiles('#sh-file', h.png); await w(700); await h.p.fill('#sh-name', name); await h.p.fill('#sh-prompt', 'A slow pour of green tea.'); await h.press('dialog [type=submit]'); await w(800); };
S(SHARE, 'the box opens on its title, not the close button', 'free', '#home', async h => { await openShare(h); h.is(await h.e(() => document.activeElement.id === 'dlg-h'), await h.e(() => document.activeElement.outerHTML.slice(0, 60))); });
S(SHARE, 'with nothing added, I am told what is missing', 'free', '#home', async h => { await openShare(h); await h.press('dialog [type=submit]'); await h.sees('dialog .err', /picture or video/); });
S(SHARE, 'with no name, I am told', 'free', '#home', async h => { await openShare(h); await h.p.setInputFiles('#sh-file', h.png); await w(700); await h.press('dialog [type=submit]'); await h.sees('dialog .err', /name/i); });
S(SHARE, 'a file that is not a picture is refused kindly', 'free', '#home', async h => { await openShare(h); await h.p.setInputFiles('#sh-file', { name: 'a.png', mimeType: 'image/png', buffer: Buffer.from('no') }); await w(700); await h.sees('dialog .err', /didn.t open/); });
S(SHARE, 'I see my picture before I share', 'free', '#home', async h => { await openShare(h); await h.p.setInputFiles('#sh-file', h.png); await w(700); h.is(await h.e(() => { const i = document.querySelector('.drop img'); return i.naturalWidth > 0 && i.offsetHeight > 60; })); });
S(SHARE, 'I share and land on my Space', 'free', '#home', async h => { await share(h); await h.sees('.rail h1', /My tea film/); });
S(SHARE, 'my Space is on the wall, marked as mine', 'free', '#home', async h => { await share(h); await h.to('#home'); await h.sees('.tag', /Yours/); });
S(SHARE, 'my Space is there tomorrow', 'free', '#home', async h => { await share(h); await h.p.reload(); await w(1300); await h.sees('.rail h1', /My tea film/); });
S(SHARE, 'I find my own Space by name', 'free', '#home', async h => { await share(h, 'Quokka lamp'); await h.type('quokka'); await h.sees('.sr h1', /^1 for quokka/); });
S(SHARE, 'I remove it and can undo', 'free', '#home', async h => { await share(h); await h.press('[data-act=remove]'); await h.sees('.sl-toast', /Removed/); await h.press('.sl-toast button'); await w(900); await h.sees('.rail h1', /My tea film/); });
S(SHARE, 'code in a name is only text', 'free', '#home', async h => { await share(h, '<b onclick=x>hi</b>'); await h.sees('.rail h1', /<b onclick/); });
S(SHARE, 'I share a version of a Space and it says so', 'free', '#space-street', async h => { await h.press('[data-act=share][data-from=street]'); h.is(await h.e(() => document.querySelector('#sh-from').value === 'street')); });

/* ---------- 11. posts from X ---------- */
const XP = 'someone from X';
S(XP, 'I press From experts and see posts', '', '#home', async h => { await h.press('.chip[data-v="From X"]'); await h.sees('.flow .tile'); });
S(XP, 'I open a post and see who made it', '', '#kind-from-x', async h => { await h.press('.flow .tile a,main .tile a'); await h.sees('.duo', /Made by/); await h.sees('.duo', /Taught by/); });
S(XP, 'a post is one picture that opens on X', '', '#kind-from-x', async h => { await h.press('main .tile a'); h.is(await h.count('iframe') === 0); h.is(/x\.com\/.+\/status/.test(await h.leaves('a.xe'))); });
S(XP, 'I add a post', 'free', '#kind-from-x', async h => { await h.press('[data-act=add-post]'); await h.p.fill('#po-u', 'https://x.com/someone/status/1234567890'); await h.p.fill('#po-n', 'Fold paper'); await h.p.fill('#po-s', 'Fold\nFilm it'); await h.press('dialog [type=submit]'); await w(700); await h.sees('.rail h1', /Fold paper/); });
S(XP, 'a link that is not a post is refused', 'free', '#kind-from-x', async h => { await h.press('[data-act=add-post]'); await h.p.fill('#po-u', 'https://example.com'); await h.press('dialog [type=submit]'); await h.sees('dialog .err', /post on X/); });
S(XP, 'a post with no steps is refused', 'free', '#kind-from-x', async h => { await h.press('[data-act=add-post]'); await h.p.fill('#po-u', 'https://x.com/a/status/12345678'); await h.p.fill('#po-n', 'x'); await h.press('dialog [type=submit]'); await h.sees('dialog .err', /one step/); });

/* ---------- 12. on a phone ---------- */
const PH = 'someone on a phone';
S(PH, 'I move with three tabs at the bottom', '', '#home', async h => { h.is(await h.count('.tabs a') === 3); await h.press('.tabs [data-tab=discover]'); h.at('#discover'); await h.press('.tabs [data-tab=apps]'); h.at('#apps'); await h.press('.tabs [data-tab=home]'); await h.sees('.tile'); });
S(PH, 'every page fits the screen', '', '#home', async h => { for (const r of ['#discover', '#apps', '#templates', '#learn', '#plans', '#space-dancer', '#search', '#by-tanish', '#model-seedance-2-5', '#kind-from-x']) { await h.to(r); h.is(await h.e(() => document.documentElement.scrollWidth <= innerWidth + 1), r + ' spills'); } });
S(PH, 'I open search and type', '', '#home', async h => { await h.press('.find-open'); await w(300); await h.type('food'); await h.sees('.sr h1', /^\d+ for food/); });
S(PH, 'both make buttons are on the first screen', '', '#space-street', async h => { await h.sees('[data-runb]'); await h.sees('[data-go]'); });
S(PH, 'I open the recipe and can read it', '', '#space-street', async h => { await h.press('[data-act=recipe]'); h.is(await h.e(() => { const r = document.querySelector('.rx pre').getBoundingClientRect(); return r.width > 200 && r.height > 100 && r.height < 700; })); });
S(PH, 'the brief fits and I can send it', '', '#space-street', async h => { await h.press('[data-go]'); await h.show('[data-go2]'); await h.sees('[data-go2]'); });
S(PH, 'the agent list fits on the screen', '', '#space-street', async h => { await h.press('.dock-up'); h.is(await h.e(() => { const r = document.querySelector('#pop-agent').getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; })); });
S(PH, 'I see the price and make it', 'pro', '#space-street', async h => { await h.press('[data-runb]'); await h.show('[data-act=make]'); await h.press('[data-act=make]'); await w(1300); await h.sees('dialog h2', /Making it/); });
S(PH, 'on a small phone the sign-up card holds both buttons', '', '#home', async h => { await h.p.setViewportSize({ width: 360, height: 740 }); await w(600); h.is(await h.e(() => { const c = document.querySelector('.join').getBoundingClientRect(); return [...document.querySelectorAll('.jn .sl-btn')].every(b => b.getBoundingClientRect().bottom < c.bottom - 4); })); });
S(PH, 'plans come one under the other', '', '#plans', async h => h.is(await h.e(() => { const x = [...document.querySelectorAll('.pls .pc')].map(e => Math.round(e.getBoundingClientRect().left)); return x.length === 4 && new Set(x).size === 1; })));
S(PH, 'the countdown fits', '', '#plans', async h => { await h.sees('.po-c'); h.is(await h.e(() => document.querySelector('.po-c').getBoundingClientRect().right <= innerWidth)); });
S(PH, 'I share from my phone', 'free', '#home', async h => { await share(h); await h.sees('.rail h1', /My tea film/); });
S(PH, 'the menu fits', '', '#home', async h => { await h.press('.menu-b'); h.is(await h.e(() => { const r = document.querySelector('#pop-menu').getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight; })); });
S(PH, 'nothing I need to press is tiny', '', '#home', async h => h.is(await h.e(() => [...document.querySelectorAll('.top button,.top a,.tabs a,.chip')].filter(e => e.offsetWidth).every(e => e.offsetHeight >= 32))));
S(PH, 'I swipe through the feed', '', '#feed', async h => { await h.sees('.fd article h2'); await h.e(() => document.querySelector('.fd').scrollBy(0, innerHeight)); await w(800); h.is(await h.e(() => document.querySelector('.fd').scrollTop > 100)); });
S(PH, 'a lesson reads top to bottom', '', '#lesson-flash', async h => { await h.show('.rail h1'); await h.sees('.rail h1'); });

/* ---------- 13. someone who does not use a mouse, or wants less motion ---------- */
const KEY = 'a keyboard user';
S(KEY, 'I skip straight to the work', '', '#home', async h => { await h.p.keyboard.press('Tab'); await h.p.keyboard.press('Enter'); await w(200); h.is(await h.e(() => document.activeElement.id === 'main')); });
S(KEY, 'I can see where I am', '', '#home', async h => { for (let i = 0; i < 4; i++) await h.p.keyboard.press('Tab'); h.is(await h.e(() => parseFloat(getComputedStyle(document.activeElement).outlineWidth) >= 2)); });
S(KEY, 'a box keeps me inside it', '', '#space-street', async h => { await h.press('[data-go]'); for (let i = 0; i < 14; i++) await h.p.keyboard.press('Tab'); h.is(await h.e(() => !!document.activeElement.closest('dialog') || document.activeElement === document.body)); });
S(KEY, 'closing a box puts me back on the button', '', '#space-street', async h => { await h.p.focus('[data-go]'); await h.p.keyboard.press('Enter'); await w(500); await h.p.keyboard.press('Escape'); await w(500); h.is(await h.e(() => document.activeElement.matches('[data-go]'))); });
S(KEY, 'every button and picture has a name', '', '#home', async h => h.is(await h.e(() => [...document.querySelectorAll('button,a[href]')].filter(e => e.offsetWidth).every(e => (e.getAttribute('aria-label') || e.innerText || e.querySelector('img[alt]:not([alt=""])')?.alt || '').trim()))));
S(KEY, 'every page has one main title', '', '#home', async h => { for (const r of ['#home', '#discover', '#apps', '#plans', '#templates', '#learn', '#search', '#space-street', '#by-manish']) { await h.to(r); h.is(await h.count('main h1') === 1, `${r} has ${await h.count('main h1')}`); } });
S('someone who wants less motion', 'the opening does not play', '', '#home', async h => { await h.p.emulateMedia({ reducedMotion: 'reduce' }); await h.p.evaluate(() => sessionStorage.clear()); await h.p.reload(); await w(500); h.is(await h.count('.intro') === 0); });
S('someone who wants less motion', 'the Apps drawer is simply there', '', '#home', async h => { await h.p.emulateMedia({ reducedMotion: 'reduce' }); await h.p.hover('[data-apps]'); await w(300); await h.sees('#pop-apps .ad'); });

/* ---------- the runner ---------- */
const PNG = { name: 'a.png', mimeType: 'image/png', buffer: require('fs').readFileSync(require('path').join(__dirname, '../site/media/toy.webp')) };
/* text with no room, and things wider than the screen */
const broken = () => { const out = []; if (document.documentElement.scrollWidth > innerWidth + 1) out.push('spills sideways');
  for (const e of document.querySelectorAll('main *,dialog[open] *,:popover-open *')) { if (!e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) || e.closest('.vh,svg,[inert],[hidden]')) continue; const own = [...e.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent.trim()).join(''); if (own.length > 12) { const r = document.createRange(); r.selectNodeContents(e); const b = r.getBoundingClientRect(), h = b.height; if (h > 4000 || (b.width < 14 && h > 60)) out.push('text squeezed: ' + own.slice(0, 30)); } }
  return out.slice(0, 3); };
(async () => {
  const mine = L.filter((s, i) => i % parts === part && (!only || (s.who + ' ' + s.says).includes(only))), b = await chromium.launch({ executablePath: process.env.EXE, args: ['--use-angle=metal', '--autoplay-policy=no-user-gesture-required'] }); let bad = 0, done = 0; const q = [...mine];
  await Promise.all([0, 1, 2, 3].map(async () => { while (q.length) {
    const s = q.shift(), errs = [], say = [], c = await b.newContext({ viewport: s.phone ? { width: 390, height: 844 } : { width: 1366, height: 900 }, isMobile: s.phone, hasTouch: s.phone, permissions: ['clipboard-read', 'clipboard-write'] });
    await c.route(/^https?:\/\/(?!localhost|127\.)/, r => r.fulfill({ contentType: 'text/html', body: 'ok' }));
    await c.addInitScript(p => { sessionStorage.setItem('sloosh-in', '1'); if (p && !localStorage.getItem('sloosh-plan')) localStorage.setItem('sloosh-plan', JSON.stringify(p)); }, s.plan);
    const p = await c.newPage(); p.setDefaultTimeout(5000); p.setDefaultNavigationTimeout(20000); p.on('pageerror', e => errs.push(e.message)); p.on('response', r => r.status() === 404 && errs.push('missing ' + r.url()));
    const h = { p, png: PNG, opened: [], e: (f, a) => p.evaluate(f, a), text: q => p.evaluate(q => document.querySelector(q)?.innerText || '', q), count: q => p.evaluate(q => document.querySelectorAll(q).length, q), attr: (q, a) => p.getAttribute(q, a),
      is: (v, why = '') => { if (!v) say.push(why || 'not true'); }, at: v => { const x = new URL(p.url()).hash; if (typeof v === 'string' ? x !== v : !v.test(x)) say.push(`at ${x}, not ${v}`); },
      to: async r => { await p.evaluate(r => { location.hash = r; }, r); await w(900); }, show: async q => { await p.evaluate(q => document.querySelector(q)?.scrollIntoView({ block: 'center', behavior: 'instant' }), q); await w(500); },
      press: async q => { await p.locator(q).filter({ visible: true }).first().click(); await w(550); },
      leaves: async q => { const [n] = await Promise.all([p.waitForEvent('popup'), p.locator(q).filter({ visible: true }).first().click()]); await n.waitForLoadState().catch(() => {}); const u = n.url(); await n.close(); await w(200); return u; },
      type: async t => { await p.fill('#q', t); await w(900); }, scroll: async n => { for (let i = 0; i < n; i++) { await p.evaluate(() => scrollBy(0, 1300)); await w(160); } }, until: async q => { for (let i = 0; i < 40 && !await p.$(q); i++) { await p.evaluate(() => scrollTo(0, document.documentElement.scrollHeight)); await w(180); } },
      yellow: () => p.evaluate(() => [...document.querySelectorAll('.sl-btn')].filter(e => { const r = e.getBoundingClientRect(); return e.checkVisibility() && r.top < innerHeight && r.bottom > 0 && getComputedStyle(e).backgroundColor === 'rgb(254, 204, 21)'; }).length),
      fast: () => p.evaluate(() => RUN.use({ watch: async (id, on) => { on({ state: 'making', p: .5 }); on({ state: 'done' }); } })), breaks: () => p.evaluate(() => RUN.use({ watch: async () => { throw Error('x'); } })),
      gone: async q => { if (await p.locator(q).filter({ visible: true }).count()) say.push(q + ' is still there'); },
      /* really seen: some match that fits the words, big enough, on the screen, and on top */
      sees: async (q, re) => { const look = () => p.evaluate(([q, re]) => { const all = [...document.querySelectorAll(q)]; if (!all.length) return 'no ' + q; const x = re && new RegExp(re[0], re[1]), l = all.filter(e => !x || x.test((e.innerText || '').replace(/\s+/g, ' ').trim())); if (!l.length) return `${q} says "${(all[0].innerText || '').replace(/\s+/g, ' ').slice(0, 60)}"`;
          const e = l.find(e => e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && e.getBoundingClientRect().width > 8) || l[0]; let r = e.getBoundingClientRect(); if (r.top < 0 || r.bottom > innerHeight) { e.scrollIntoView({ block: 'center', behavior: 'instant' }); r = e.getBoundingClientRect(); } if (r.width < 8 || r.height < 8) return `${q} is ${Math.round(r.width)} by ${Math.round(r.height)}`;
          const at = [[.5, .5], [.1, .5], [.5, .15], [.9, .5]].some(([a, b]) => { const o = document.elementFromPoint(Math.min(innerWidth - 2, Math.max(1, r.left + r.width * a)), Math.min(innerHeight - 2, Math.max(1, r.top + r.height * b))); return o && (e.contains(o) || o.contains(e) && o !== document.body && o !== document.documentElement || o.closest('a,button')?.contains(e) || o.closest('article')?.contains(e)); }); return at ? '' : q + ' is covered'; }, [q, re && [re.source, re.flags]]);
        let v; for (let i = 0; i < 6; i++) { v = await look(); if (!v) return; await w(250); } say.push(v); } };
    try { await p.goto(base + '?v=a' + s.start); await w(s.start === '#home' ? 1500 : 1300); await p.keyboard.press('Shift'); await w(150); await s.run(h); for (const x of await p.evaluate(broken)) say.push(x); } catch (e) { say.push(e.message.split('\n').slice(0, 2).join(' ').slice(0, 170)); }
    if (errs.length) say.push('error: ' + errs[0]); done++; if (say.length) { bad++; console.log(`FAIL  As ${s.who}, ${s.says}: ${say.join(' | ')}`); } await c.close();
  } }));
  await b.close(); console.log(`part ${part + 1} of ${parts}: ${done - bad} of ${done} stories pass (${L.length} in all)`); process.exit(bad ? 1 : 0);
})();
