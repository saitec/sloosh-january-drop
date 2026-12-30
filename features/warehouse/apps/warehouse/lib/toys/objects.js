/* Sloosh's objects: crisp SVG, one small story each, then a rest. No library, no canvas.
     <i class="ob" data-ob="crate"></i>   Ob.mount(root)   Ob.poke(el)   el._ob.set(n, held) for the pile
   gum       a turn of the knob, a film drops out        welcome, empty places
   mail      the flag goes up, a letter slides out       check your email
   guise     a fake nose and glasses                     a throwaway email
   plug      a plug finds its socket                     connect an app
   unplugged the same plug, out of the wall              something failed
   crate     logo, colours, type and a photo go in       Warehouse
   pile      coins in stacks                             plans, earnings
   toaster   a file goes down, a Space pops up           publish
   plane     a banknote folds up and flies off           payout
   data-on="yellow" turns the gold parts black. They move only on screen, and hold still for reduced motion. */
(() => {
  const NS = 'http://www.w3.org/2000/svg', calm = matchMedia('(prefers-reduced-motion: reduce)');
  const EASE = { out: 'cubic-bezier(.23,1,.32,1)', in: 'cubic-bezier(.5,0,.9,.4)', io: 'cubic-bezier(.65,0,.35,1)', back: 'cubic-bezier(.34,1.45,.64,1)', lin: 'linear' };
  const M = 'fill="var(--m)"', W = 'fill="url(#ob-w)"', K = 'fill="url(#ob-k)"', shade = 'fill="#0A0A0A" opacity=".13"', lit = 'fill="#fff" opacity=".45"';
  const STAR = 'M0-10C1.200-3 3-1.200 10 0C3 1.200 1.200 3 0 10C-1.200 3-3 1.200-10 0C-3-1.200-1.200-3 0-10Z';
  const p = (id, inner, o = '120px 120px') => `<g data-p="${id}" style="transform-origin:${o}">${inner}</g>`;
  const shadow = (rx = 62, y = 214, cx = 120) => `<ellipse cx="${cx}" cy="${y}" rx="${rx}" ry="7" fill="#000" opacity=".34"/>`;
  const star = (x, y, s, f = '#0A0A0A') => `<path d="${STAR}" transform="translate(${x} ${y}) scale(${s})" fill="${f}"/>`;
  const play = (x, y, s, f) => `<path d="M-5-7.500 8 0-5 7.500Z" transform="translate(${x} ${y}) scale(${s})" fill="${f}" stroke="${f}" stroke-width="3" stroke-linejoin="round"/>`;
  const card = (w, h, f, inner = '') => `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="7" ${f}/>${inner}`;
  const put = (x, y, r, inner) => `<g transform="translate(${x} ${y}) rotate(${r})">${inner}</g>`;
  const plugHead = `<path d="M112 112H84a18 18 0 0 0-18 18v0a18 18 0 0 0 18 18h28Z" ${M}/><path d="M112 134H67a18 18 0 0 0 17 14h28Z" ${shade}/><rect x="112" y="118" width="22" height="6" rx="2" ${W}/><rect x="112" y="136" width="22" height="6" rx="2" ${W}/><rect x="82" y="118" width="22" height="4" rx="2" ${lit}/>`;
  const socket = `<rect x="150" y="78" width="58" height="104" rx="15" ${W}/><rect x="150" y="162" width="58" height="20" rx="10" ${shade}/><rect x="162" y="104" width="34" height="52" rx="12" fill="#D4D4D4"/><rect x="170" y="117" width="18" height="7" rx="3" fill="#0A0A0A"/><rect x="170" y="135" width="18" height="7" rx="3" fill="#0A0A0A"/>`;

  /* T is the loop in ms, rest is the moment a still shows, k gives each part [when 0..1, transform, opacity, easing to the next] */
  const O = {
    gum: { T: 5200, rest: .62, go: .06, art: `${shadow(56)}
      <path d="M84 142h72l9 60a8 8 0 0 1-8 9H83a8 8 0 0 1-8-9Z" ${M}/><path d="M140 142h16l9 60a8 8 0 0 1-8 9h-20Z" ${shade}/>
      <rect x="98" y="175" width="44" height="29" rx="9" fill="#0A0A0A"/>
      ${p('ball', `<circle cx="120" cy="190" r="12.500" ${W}/>${play(120, 190, .7, '#0A0A0A')}`, '120px 190px')}
      <path d="M94 204h52v4a4 4 0 0 1-4 4H98a4 4 0 0 1-4-4Z" ${M}/>
      ${p('knob', `<circle cx="120" cy="161" r="10" ${W}/><rect x="117.500" y="153" width="5" height="16" rx="3" fill="#0A0A0A"/>`, '120px 161px')}
      <circle cx="120" cy="88" r="58" fill="#262626"/>
      ${p('balls', [[92, 118, '#2F6BFF'], [118, 126, '#F0532D'], [146, 118, '#FAFAFA'], [105, 98, '#FECC15'], [132, 100, '#2F6BFF'], [82, 96, '#FAFAFA'], [157, 95, '#F0532D'], [118, 76, '#FAFAFA'], [95, 74, '#F0532D'], [143, 76, '#FECC15']].map(([x, y, f]) => `<circle cx="${x}" cy="${y}" r="14" fill="${f}"/><circle cx="${x - 5}" cy="${y - 5}" r="3" fill="#fff" opacity=".5"/>`).join(''), '120px 130px')}
      <circle cx="120" cy="88" r="58" fill="none" stroke="#fff" stroke-opacity=".2" stroke-width="5"/><path d="M80 74a44 44 0 0 1 22-25" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="7" stroke-linecap="round"/>
      <rect x="84" y="136" width="72" height="12" rx="6" ${W}/><path d="M96 34h48l6 12H90Z" ${M} stroke="var(--m)" stroke-width="4" stroke-linejoin="round"/><circle cx="120" cy="27" r="8" ${W}/>`,
      k: { knob: [[0, 'rotate(0deg)'], [.06, 'rotate(0deg)', 1, 'io'], [.2, 'rotate(180deg)'], [1, 'rotate(180deg)']], balls: [[0, 'none'], [.08, 'none', 1, 'out'], [.12, 'translateY(-5px) rotate(-2deg)', 1, 'io'], [.17, 'translateY(0) rotate(2deg)', 1, 'io'], [.23, 'none'], [1, 'none']], ball: [[0, 'translateY(-30px) rotate(-120deg)', 0], [.2, 'translateY(-30px) rotate(-120deg)', 0], [.21, 'translateY(-26px) rotate(-110deg)', 1, 'in'], [.29, 'translateY(0) rotate(-10deg)', 1, 'out'], [.33, 'translateY(-6px) rotate(4deg)', 1, 'in'], [.38, 'none'], [.92, 'none', 1, 'in'], [.97, 'scale(.9)', 0], [1, 'scale(.9)', 0]] } },
    mail: { T: 5200, rest: .5, go: .05, art: `${shadow(50)}<rect x="110" y="150" width="20" height="62" rx="3" ${W}/><rect x="122" y="150" width="8" height="62" ${shade}/>
      ${p('letter', `<rect x="24" y="96" width="82" height="56" rx="7" ${W}/><path d="m28 101 37 27 37-27" fill="none" stroke="#A3A3A3" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`, '110px 124px')}
      <path d="M84 72h84a36 36 0 0 1 36 36v44a8 8 0 0 1-8 8H84Z" ${M}/><path d="M84 146h120v6a8 8 0 0 1-8 8H84Z" ${shade}/><path d="M112 82h54a26 26 0 0 1 24 16" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="5" stroke-linecap="round"/>
      <path d="M84 72a36 36 0 0 1 36 36v44a8 8 0 0 1-8 8H56a8 8 0 0 1-8-8v-44a36 36 0 0 1 36-36Z" fill="#0A0A0A"/><path d="M84 78a30 30 0 0 1 30 30v42a4 4 0 0 1-4 4H58a4 4 0 0 1-4-4v-42a30 30 0 0 1 30-30Z" fill="#1F1F1F"/>
      ${p('front', `<g clip-path="url(#ob-mail)"><rect x="30" y="98" width="82" height="56" rx="7" ${W}/><path d="m34 103 37 27 37-27" fill="none" stroke="#A3A3A3" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></g>`)}
      ${p('flag', `<rect x="160" y="60" width="7" height="58" rx="3" fill="#B73A1C"/><path d="M160 60h32a4 4 0 0 1 4 4v18a4 4 0 0 1-4 4h-32Z" fill="#F0532D"/>`, '163px 116px')}<circle cx="163.500" cy="116" r="6" ${W}/>`,
      k: { flag: [[0, 'rotate(90deg)'], [.05, 'rotate(90deg)', 1, 'back'], [.15, 'rotate(0deg)'], [.9, 'rotate(0deg)', 1, 'io'], [1, 'rotate(90deg)']], letter: [[0, 'translateX(60px)', 0], [1, 'translateX(60px)', 0]], front: [[0, 'translateX(74px)', 0], [.16, 'translateX(74px)', 0], [.17, 'translateX(70px)', 1, 'back'], [.32, 'translateX(0)'], [.84, 'translateX(0)', 1, 'io'], [.93, 'translateX(74px)', 1], [.94, 'translateX(74px)', 0], [1, 'translateX(74px)', 0]] } },
    guise: { T: 4800, rest: .5, go: .08, art: `${p('all', `<path d="M28 84 12 74M212 84l16-10" stroke="#525252" stroke-width="9" stroke-linecap="round"/>
      <path d="M120 92c-9 0-13 8-17 28-4 18-15 20-15 36 0 15 14 24 32 24s32-9 32-24c0-16-11-18-15-36-4-20-8-28-17-28Z" fill="#F2A98B"/><path d="M137 120c4 18 15 20 15 36 0 15-14 24-32 24-4 0-8 0-11-1 22-5 27-28 28-59Z" fill="#D9805D"/><ellipse cx="106" cy="150" rx="6" ry="9" fill="#fff" opacity=".45"/>
      <g fill="#404040"><path d="M120 182c-10-10-26-8-36 2-6 6-14 7-24 3 4 18 24 27 42 21 9-3 15-9 18-16 3 7 9 13 18 16 18 6 38-3 42-21-10 4-18 3-24-3-10-10-26-12-36-2Z"/></g>
      <circle cx="68" cy="92" r="38" fill="#fff" opacity=".1"/><circle cx="172" cy="92" r="38" fill="#fff" opacity=".1"/><circle cx="68" cy="92" r="38" fill="none" stroke="var(--m)" stroke-width="13"/><circle cx="172" cy="92" r="38" fill="none" stroke="var(--m)" stroke-width="13"/><path d="M104 84c8-9 24-9 32 0" fill="none" stroke="var(--m)" stroke-width="12" stroke-linecap="round"/>
      <g clip-path="url(#ob-lens)">${p('glint', '<path d="m34 140 34-96h14l-34 96ZM138 140l34-96h14l-34 96Z" fill="#fff" opacity=".55"/>')}</g>`, '120px 150px')}`,
      k: { all: [[0, 'none'], [.08, 'none', 1, 'out'], [.13, 'translateY(-10px) rotate(-5deg)', 1, 'io'], [.2, 'translateY(0) rotate(4deg)', 1, 'io'], [.26, 'rotate(-2deg)', 1, 'io'], [.32, 'none'], [1, 'none']], glint: [[0, 'translateX(-80px)'], [.3, 'translateX(-80px)', 1, 'io'], [.5, 'translateX(90px)'], [1, 'translateX(90px)']] } },
    plug: { T: 4800, rest: .5, go: .06, art: `${p('cord', `<path d="M-10 176C34 190 30 130 72 130" fill="none" stroke="#525252" stroke-width="9" stroke-linecap="round"/>`)}${socket}${p('light', '<circle cx="179" cy="92" r="5" fill="#FECC15"/>', '179px 92px')}${p('plug', plugHead)}${p('ray', '<path d="M146 84l-7-13M136 96l-13-7M146 176l-7 13M136 164l-13 7" stroke="#FECC15" stroke-width="6" stroke-linecap="round"/>', '152px 130px')}`,
      k: { plug: [[0, 'translateX(-26px)'], [.06, 'translateX(-26px)', 1, 'out'], [.12, 'translateX(-34px)', 1, 'in'], [.2, 'translateX(38px)', 1, 'out'], [.25, 'translateX(35px)'], [.88, 'translateX(35px)', 1, 'io'], [1, 'translateX(-26px)']], cord: [[0, 'translateX(-26px)'], [.06, 'translateX(-26px)', 1, 'out'], [.12, 'translateX(-34px)', 1, 'in'], [.2, 'translateX(38px)', 1, 'out'], [.25, 'translateX(35px)'], [.88, 'translateX(35px)', 1, 'io'], [1, 'translateX(-26px)']], light: [[0, 'none', 0], [.2, 'scale(.6)', 0, 'back'], [.26, 'none', 1], [.88, 'none', 1], [.92, 'none', 0], [1, 'none', 0]], ray: [[0, 'scale(.6)', 0], [.195, 'scale(.6)', 0], [.2, 'scale(.7)', 1, 'out'], [.3, 'scale(1.150)', 0], [1, 'scale(1.150)', 0]] } },
    unplugged: { T: 5600, rest: .1, go: .3, art: `${socket}<circle cx="179" cy="92" r="5" fill="#A3A3A3"/>${p('swing', `<path d="M-10 176C20 196 24 150 72 150" fill="none" stroke="#525252" stroke-width="9" stroke-linecap="round"/><g transform="translate(-10 26) rotate(9 90 130)">${plugHead}</g>`, '0px 180px')}${p('ray', '<path d="M140 104l-10-9M146 92l-3-13" stroke="#F0532D" stroke-width="6" stroke-linecap="round"/>', '152px 112px')}`,
      k: { swing: [[0, 'none', 1, 'io'], [.25, 'rotate(-4deg)', 1, 'io'], [.5, 'none', 1, 'io'], [.75, 'rotate(3deg)', 1, 'io'], [1, 'none']], ray: [[0, 'none', 1], [.3, 'none', 1, 'out'], [.34, 'scale(1.200)', 0], [.4, 'none', 0], [.41, 'none', 1], [.45, 'none', 0], [.5, 'none', 1], [1, 'none', 1]] } },
    crate: { T: 6400, rest: .74, go: .04, art: `${shadow(76)}<path d="M52 118h136l-10-20H62Z" fill="#171717"/>
      ${p('a', put(84, 100, -8, card(48, 48, 'fill="#0A0A0A" stroke="#404040" stroke-width="2"', star(0, 0, 1.6, '#FECC15'))), '84px 100px')}
      ${p('b', put(154, 98, 9, `<g transform="translate(0 -4)"><rect x="-21" y="-28" width="42" height="56" rx="7" ${W}/><rect x="-15" y="-22" width="30" height="13" rx="3" fill="#F0532D"/><rect x="-15" y="-6" width="30" height="13" rx="3" fill="#2F6BFF"/><rect x="-15" y="10" width="30" height="13" rx="3" fill="#FECC15"/></g>`), '154px 98px')}
      ${p('c', put(120, 88, -2, card(54, 60, 'fill="#2F6BFF"', '<text y="9" text-anchor="middle" font-family="Outfit,sans-serif" font-style="normal" font-weight="800" font-size="27" fill="#fff">Aa</text>')), '120px 88px')}
      <path d="M46 116h148l-9 88a9 9 0 0 1-9 8H64a9 9 0 0 1-9-8Z" ${M}/><path d="M178 116h16l-9 88a9 9 0 0 1-9 8h-12Z" ${shade}/><path d="M52.500 160h135l-1.200 12H53.700Z" ${shade}/><rect x="40" y="108" width="160" height="17" rx="6" ${M}/><rect x="40" y="119" width="160" height="6" rx="3" ${shade}/><rect x="48" y="111" width="96" height="4" rx="2" ${lit}/><rect x="98" y="138" width="44" height="13" rx="6.500" fill="#0A0A0A"/>`,
      k: { a: drop(.04, -8), c: drop(.14, 6), b: drop(.24, -6) } },
    toaster: { T: 5600, rest: .62, go: .04, art: `${shadow(80)}
      ${p('in', put(120, 66, 0, card(62, 70, W, '<path d="M-16-14h32M-16-2h32M-16 10h18" stroke="#A3A3A3" stroke-width="6" stroke-linecap="round"/>')), '120px 66px')}
      ${p('out', put(120, 74, 0, `<rect x="-41" y="-34" width="82" height="70" rx="10" fill="#0A0A0A" stroke="#404040" stroke-width="2"/>${play(0, -2, 1.7, '#FECC15')}`), '120px 74px')}
      <path d="M40 134a34 34 0 0 1 34-34h92a34 34 0 0 1 34 34v62a14 14 0 0 1-14 14H54a14 14 0 0 1-14-14Z" ${M}/><path d="M40 180h160v16a14 14 0 0 1-14 14H54a14 14 0 0 1-14-14Z" ${shade}/><path d="M56 134a20 20 0 0 1 20-19h44" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="6" stroke-linecap="round"/><rect x="70" y="98" width="100" height="9" rx="4.500" fill="#0A0A0A"/>
      <rect x="172" y="130" width="8" height="48" rx="4" fill="#0A0A0A" opacity=".55"/>${p('lever', `<rect x="162" y="130" width="28" height="13" rx="6" ${W}/>`)}<circle cx="80" cy="160" r="13" ${W}/>${p('dial', '<rect x="78" y="149" width="4.500" height="11" rx="2" fill="#0A0A0A"/>', '80px 160px')}`,
      k: { in: [[0, 'translateY(-70px)', 0], [.04, 'translateY(-70px)', 0, 'out'], [.14, 'translateY(-14px)', 1], [.2, 'translateY(-14px)', 1, 'in'], [.28, 'translateY(66px)', 1], [.29, 'translateY(66px)', 0], [1, 'translateY(66px)', 0]], lever: [[0, 'none'], [.2, 'none', 1, 'in'], [.28, 'translateY(32px)'], [.48, 'translateY(32px)', 1, 'back'], [.53, 'none'], [1, 'none']], dial: [[0, 'none'], [.28, 'none', 1, 'lin'], [.48, 'rotate(270deg)', 1, 'back'], [.56, 'rotate(360deg)'], [1, 'rotate(360deg)']], out: [[0, 'translateY(72px)', 0], [.47, 'translateY(72px)', 0], [.475, 'translateY(72px)', 1, 'out'], [.55, 'translateY(-16px)', 1, 'in'], [.62, 'none', 1], [.92, 'none', 1, 'in'], [.98, 'translateY(-24px)', 0], [1, 'translateY(-24px)', 0]] } },
    plane: { T: 5200, rest: .1, go: .08, art: `${p('trail', '<path d="M40 176c34 12 58-8 84-40" fill="none" stroke="#525252" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 14"/>')}
      ${p('note', `<rect x="48" y="84" width="144" height="80" rx="9" ${W}/><rect x="57" y="93" width="126" height="62" rx="5" fill="none" stroke="#C4C4C4" stroke-width="3"/><circle cx="120" cy="124" r="21" fill="#0A0A0A"/><text x="120" y="134" text-anchor="middle" font-family="Outfit,sans-serif" font-style="normal" font-weight="800" font-size="28" fill="#fff">$</text>`, '120px 124px')}
      ${p('fly', `<path d="M42 134 206 66 156 186 118 150Z" ${W}/><path d="M118 150 206 66 112 178Z" fill="#A3A3A3"/><path d="M42 134 206 66 118 150Z" fill="#F5F5F5"/><path d="m118 150 88-84-50 120Z" fill="#D4D4D4"/>`, '120px 124px')}`,
      k: { note: [[0, 'none'], [.08, 'none', 1, 'out'], [.13, 'translateY(-8px)', 1, 'in'], [.2, 'scale(.8,.1) rotate(-8deg)', 1], [.205, 'scale(.8,.1)', 0], [.68, 'scale(.92)', 0, 'back'], [.76, 'none', 1], [1, 'none', 1]], fly: [[0, 'scale(.8,.1)', 0], [.2, 'scale(.8,.1)', 0], [.205, 'scale(.8,.1)', 1, 'back'], [.32, 'none', 1, 'io'], [.4, 'translate(-12px,8px) rotate(-4deg)', 1, 'in'], [.6, 'translate(190px,-130px) rotate(-8deg)', 1], [.61, 'translate(190px,-130px)', 0], [1, 'translate(190px,-130px)', 0]], trail: [[0, 'none', 0], [.42, 'none', 0], [.5, 'none', 1], [.66, 'none', 0], [1, 'none', 0]] } }
  };
  function drop(t, r) { return [[0, `translateY(-120px) rotate(${r}deg)`, 0], [t, `translateY(-120px) rotate(${r}deg)`, 0], [t + .03, `translateY(-96px) rotate(${r}deg)`, 1, 'in'], [t + .12, 'translateY(10px) rotate(0deg)', 1, 'out'], [t + .16, 'translateY(0)', 1], [.88, 'translateY(0)', 1, 'in'], [.95, 'translateY(70px)', 1], [.951, 'translateY(70px)', 0], [1, 'translateY(70px)', 0]]; }

  const defs = () => { if (document.getElementById('ob-defs')) return; const g = (id, a, b, c) => `<linearGradient id="ob-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset=".5" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`;
    const s = document.createElementNS(NS, 'svg'); s.id = 'ob-defs'; s.setAttribute('aria-hidden', 'true'); s.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden'; s.innerHTML = `<defs>${g('y', '#FFDB4D', '#FECC15', '#E6AC05')}${g('w', '#FFFFFF', '#FAFAFA', '#DCDCDC')}${g('k', '#404040', '#262626', '#141414')}<clipPath id="ob-mail"><path d="M0 0h110v240H0Z"/></clipPath><clipPath id="ob-lens"><circle cx="68" cy="92" r="32"/><circle cx="172" cy="92" r="32"/></clipPath></defs>`; document.body.append(s); };

  /* coins in stacks: one row of edges per coin, a face on top. `held` ones are outlines */
  function pile(el) {
    let have = []; const cols = 7, box = document.createElementNS(NS, 'svg'); box.setAttribute('viewBox', '0 0 392 175'); el.append(box);
    const api = { set(n, held = 0) {
      n = Math.max(0, Math.min(cols * 11, Math.round(n))); const tot = Math.min(cols * 11, n + held), order = []; const hs = Array(cols).fill(0), peak = [.45, .8, 1, .7, .92, .55, .3]; for (let i = 0; i < tot; i++) { let b = 0; for (let c = 1; c < cols; c++) if ((hs[c] + 1) / peak[c] < (hs[b] + 1) / peak[b]) b = c; order.push([b, hs[b]++]); }
      const next = order.map(([c, r], i) => ({ id: `${c}-${r}`, c, r, h: i >= n, top: r === hs[c] - 1 })), old = new Map(have.map(o => [o.id, o]));
      next.sort((a, b) => a.c - b.c || a.r - b.r); box.innerHTML = '<ellipse cx="196" cy="162" rx="186" ry="7" fill="#000" opacity=".34"/>' + next.map(o => { const x = 28 + o.c * 56, y = 152 - o.r * 12; return `<g data-id="${o.id}">${o.h ? `<path d="M${x - 24} ${y - 6}v7a24 6 0 0 0 48 0v-7" fill="#171717" stroke="#AF8705" stroke-width="2"/><ellipse cx="${x}" cy="${y - 6}" rx="24" ry="6" fill="#171717" stroke="#AF8705" stroke-width="2"/>` : `<path d="M${x - 25} ${y - 6}v7a25 6.500 0 0 0 50 0v-7Z" fill="#AF8705"/><path d="M${x - 25} ${y - 6}v4a25 6.500 0 0 0 50 0v-4Z" fill="#E6AC05"/><ellipse cx="${x}" cy="${y - 6}" rx="25" ry="6.500" fill="${o.top ? '#FFDB4D' : '#FECC15'}"/>${o.top ? `<path d="${STAR}" transform="translate(${x} ${y - 6}) scale(1.150 .38)" fill="#0A0A0A"/>` : ''}`}</g>`; }).join('');
      if (!calm.matches && have.length) { let d = 0; next.forEach(o => { if (!old.has(o.id)) box.querySelector(`[data-id="${o.id}"]`).animate([{ transform: 'translateY(-46px)', opacity: 0 }, { transform: 'translateY(0)', opacity: 1 }], { duration: 300, delay: Math.min(d++ * 16, 260), easing: EASE.in, fill: 'backwards' }); }); } have = next; } };
    api.set(+el.dataset.n || 18, +el.dataset.held || 0); return api;
  }
  const eye = new IntersectionObserver(es => es.forEach(e => { const o = e.target._ob; o.seen = e.isIntersecting; o.sync(); }), { threshold: .15 });
  function make(el) {
    if (el._ob) return; const name = el.dataset.ob; if (name === 'pile') { el._ob = pile(el); return; } const o = O[name]; if (!o) return;
    el.style.setProperty('--m', `url(#ob-${el.dataset.on === 'yellow' ? 'k' : 'y'})`); el.innerHTML = `<svg viewBox="0 0 240 240" overflow="visible" style="font-style:normal" aria-hidden="true">${o.art}</svg>`;
    const an = Object.entries(o.k).map(([id, f]) => { const a = el.querySelector(`[data-p="${id}"]`).animate(f.map(([offset, transform, opacity = 1, e]) => ({ offset, transform, opacity, easing: EASE[e] || 'linear' })), { duration: o.T, iterations: Infinity }); a.pause(); return a; });
    const at = t => an.forEach(a => { a.currentTime = t * o.T; }); at(calm.matches ? o.rest : 0);
    el._ob = { seen: false, sync() { const run = this.seen && !calm.matches; an.forEach(a => run ? a.play() : a.pause()); }, poke() { if (!calm.matches) { at(o.go); this.sync(); } }, at };
    eye.observe(el);
  }
  window.Ob = { names: [...Object.keys(O), 'pile'], mount(root = document) { defs(); (root.matches?.('[data-ob]') ? [root] : root.querySelectorAll('[data-ob]')).forEach(make); }, poke: el => el?._ob?.poke?.(), stop: el => eye.unobserve(el) };
  document.addEventListener('click', e => { const b = e.target.closest?.('[data-poke],[data-ob]'); if (b) Ob.poke(b.dataset.ob ? b : b.closest('[data-toybox]')?.querySelector('[data-ob]')); });
})();
