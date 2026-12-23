// Version 1. Two eyes fill the screen. Each pupil is a peephole onto one wall of work behind the page.
// The picture travels with the pupil and lags a little, so it stays whole.
// They follow you, look at what you type, shake at a wrong code, and you fall through one when you get in.
const WALL = ['jug', 'shoe-berry', 'coast', 'linen', 'boots', 'jacket', 'tent', 'float', 'sofa', 'bottle', 'rain', 'kit', 'chair', 'ridge', 'ad-carry', 'window', 'tote-rust', 'mug', 'wool', 'shop', 'pack', 'shoe', 'tote', 'hat'];
const Eyes = {
  outside: ['door', 'typo', 'code', 'wrong', 'blocked', 'loading'],
  mount(root) {
    root.innerHTML = `<section class="eyes" data-theme="yellow">
      <div class="face"><svg class="ring" viewBox="466 2 598 462" aria-hidden="true"><g stroke="#0A0A0A" stroke-width="56" stroke-linejoin="round"><path d="${EYES[0]}"/><path d="${EYES[1]}"/></g></svg><div class="eye e1"><div class="pupil"><div class="wall"></div></div><i class="lid"></i></div><div class="eye e2"><div class="pupil"><div class="wall"></div></div><i class="lid"></i></div></div>
      <div class="out"></div>
      <div class="world" data-theme="dark"><div class="zoom"><div class="wall"></div></div><div class="in"></div></div>
    </section>`;
    const el = this.el = root.firstElementChild;
    this.face = el.querySelector('.face'); this.eye = [...el.querySelectorAll('.eye')];
    this.pupils = [...el.querySelectorAll('.pupil')]; this.walls = [...el.querySelectorAll('.wall')];
    this.pos = [{ x: 0, y: 0 }, { x: 0, y: 0 }]; this.aim = null; this.inside = false; this.key = '';
    this.ro = new ResizeObserver(() => this.measure()); this.ro.observe(el); this.ro.observe(this.face);
    this.move = e => { if (e.pointerType !== 'touch') { this.aim = { x: e.clientX, y: e.clientY }; this.moved = performance.now(); } };
    addEventListener('pointermove', this.move);
    const loop = t => { this.look(t); this.raf = requestAnimationFrame(loop); };
    this.raf = requestAnimationFrame(loop);
  },
  unmount() { cancelAnimationFrame(this.raf); this.ro.disconnect(); removeEventListener('pointermove', this.move); clearTimeout(this.timer); },

  measure() {
    const r = this.el.getBoundingClientRect(); if (!r.width) return;
    this.rect = r;
    this.boxes = this.eye.map(e => ({ x: e.offsetLeft + (r.width - this.face.offsetWidth) / 2, y: e.offsetTop + this.face.offsetTop, w: e.offsetWidth, h: e.offsetHeight }));
    this.base = this.boxes[0].w * .5; this.size ||= this.base;
    const key = [r.width, r.height, this.boxes[0].w, S.from].join(); if (key !== this.key) { this.key = key; this.drawWall(); }
  },
  // One wall, laid out once, shown three times. The tiles behind the resting pupils show what this visitor came for.
  drawWall() {
    // A picture sits behind each resting pupil. The world behind is the same wall at twice the size,
    // laid out from the right pupil, so falling in is one straight zoom.
    const [a, b] = this.boxes.map(b => ({ x: b.x + b.w / 2, y: b.y + b.h / 2 })), gap = b.x - a.x;
    const near = this.tiles(gap / 2, b, [a, b]), far = this.tiles(gap, b, [b]);
    this.walls.forEach((el, i) => { el.style.width = this.rect.width + 'px'; el.style.height = this.rect.height + 'px'; el.innerHTML = i < 2 ? near : far; });
  },
  tiles(w, o, eyes) {
    const { width: W, height: H } = this.rect, h = w * 1.25, pics = WALL.filter(p => p !== arrival().img);
    const c0 = Math.ceil(o.x / w) + 1, r0 = Math.ceil(o.y / h) + 1; let html = '', n = 0;
    for (let c = -c0; o.x + (c - .5) * w < W; c++) for (let r = -r0; o.y + (r - 1) * h < H; r++) {
      const x = o.x + (c - .5) * w, y = o.y + (r - .5) * h - (c % 2 ? h / 2 : 0), hit = eyes.some(e => Math.abs(x + w / 2 - e.x) < 2 && Math.abs(y + h / 2 - e.y) < 2);
      const img = hit ? arrival().img : pics[n++ % pics.length];
      html += `<div style="left:${x}px;top:${y}px;width:${w}px;height:${h}px">${img === 'term' ? `<code style="font-size:${w * .12}px">/plugin<br>install<br>sloosh</code>` : pic(img)}</div>`;
    }
    return html;
  },

  // Where to look: the caret when someone types, else the pointer, else around the room.
  target(t) {
    const { left, top, width: W, height: H } = this.rect, f = document.activeElement;
    if (S.step === 'loading') return { x: W * (.5 + .45 * Math.sin(t / 620)), y: H * (.35 + .25 * Math.cos(t / 910)) };
    if (f && f.matches && f.matches('#email,#code') && !(performance.now() - (this.moved || 0) < 900)) {
      const r = f.getBoundingClientRect(), k = f.id === 'code' ? f.value.length / 6 : Math.min(1, f.value.length / 26);
      return { x: r.left - left + r.width * (.05 + .9 * k), y: r.top - top + 10 };
    }
    if (this.aim) return { x: this.aim.x - left, y: this.aim.y - top };
    return { x: W * (.5 + .28 * Math.sin(t / 2300)), y: H * (.6 + .2 * Math.sin(t / 3100)) };
  },
  look(t) {
    if (!this.rect || !this.boxes || this.inside) return;
    const g = calm() ? { x: this.rect.width / 2, y: this.rect.height * .7 } : this.target(t);
    const no = t < (this.noUntil || 0) ? Math.sin((this.noUntil - t) / 62) * .9 : null;
    // Pupils widen when something is typed or the pointer is on the main button, the way eyes do.
    const f = document.activeElement, keen = document.querySelector('.eyes .out .sl-btn--primary:hover') ? 1.16 : f && f.id === 'email' ? 1 + Math.min(.16, f.value.length * .012) : f && f.id === 'code' ? 1 + f.value.length * .03 : 1;
    this.size += (this.base * keen - this.size) * .16; const d0 = this.pw = this.ph = this.size;
    this.boxes.forEach((b, i) => {
      const cx = b.x + b.w / 2, cy = b.y + b.h / 2, mx = (b.w - this.pw) / 2 * .8, my = (b.h - this.ph) / 2 * .6;
      let dx = (g.x - cx) / (this.rect.width * .42), dy = (g.y - cy) / (this.rect.height * .55);
      const d = Math.hypot(dx, dy); if (d > 1) { dx /= d; dy /= d; }
      if (no !== null) { dx = no; dy = 0; }
      const p = this.pos[i], k = no !== null ? .5 : .13; p.x += (dx * mx - p.x) * k; p.y += (dy * my - p.y) * k;
      const x = (b.w - this.pw) / 2 + p.x, y = (b.h - this.ph) / 2 + p.y;
      this.pupils[i].style.width = d0 + 'px'; this.pupils[i].style.transform = `translate(${x}px,${y}px)`;
      this.walls[i].style.transform = `translate(${-(b.x + x - p.x * .85)}px,${-(b.y + y - p.y * .85)}px)`;
    });
  },

  update(prev) {
    if (!this.rect || (prev && prev.from !== S.from)) this.measure();
    const inside = !this.outside.includes(S.step), s = step();
    this.el.dataset.step = S.step;
    this.el.classList.toggle('sleepy', S.step === 'blocked');
    if (inside) {
      const box = this.el.querySelector('.in');
      const side = { first: chatCard(), shout: tweetCard(true), check: tweetCard(false), invite: `<div class="ticket" data-theme="yellow"><b>Come and prove<br>you have taste.</b><span>${LINK}</span>${critter('bird-up')}</div>`, earned: `<div class="haul" data-theme="yellow">${critter('squirrel')}</div>`, low: `<div class="haul" data-theme="yellow">${critter('cat-shy')}</div>`, open: `<div class="haul" data-theme="yellow">${critter('bird')}</div>`, connect: `<div class="does" data-theme="yellow">${builtIn()}</div>` }[S.step] || '';
      box.innerHTML = `<div class="panel arrive">${mark('yellow')}<div class="words"><h1>${s.h}</h1><p class="lead">${s.p}</p>${s.body || ''}${s.foot ? `<div class="foot">${s.foot}</div>` : ''}</div></div><div class="side arrive ${side ? '' : 'empty'}">${side}</div>`;
      if (!this.inside) this.dive(prev);
    } else {
      this.inside = false; this.el.classList.remove('inside', 'diving');
      const out = this.el.querySelector('.out');
      const form = { door: () => signIn(), typo: () => signIn({ error: 1 }), code: () => codeField(0), wrong: () => codeField(1), blocked: () => '', loading: () => '' }[S.step]();
      out.innerHTML = `${topbar('ink')}<div class="words arrive"><h1 ${S.step === 'loading' ? 'data-lines' : ''}>${s.h}</h1><p class="lead">${s.p}</p></div><div class="act arrive">${form}${s.foot ? `<div class="foot">${s.foot}</div>` : ''}</div>`;
      if (S.step === 'typo' || S.step === 'wrong') this.noUntil = performance.now() + 780;
    }
  },
  // Fall through the right pupil: the wall opens from exactly where the pupil is.
  dive(prev) {
    this.inside = true;
    const w = this.el.querySelector('.world'), b = this.boxes && this.boxes[1];
    const animate = prev && prev.skin === 'eyes' && this.outside.includes(prev.step) && b && !calm();
    this.el.classList.add('inside');
    const out = this.el.querySelector('.out'); out.querySelector('h1')?.remove();
    if (!animate) { out.innerHTML = ''; return; }
    const x = b.x + b.w / 2 + this.pos[1].x, y = b.y + b.h / 2 + this.pos[1].y, R = Math.hypot(this.rect.width, this.rect.height);
    this.el.classList.add('diving');
    const z = this.el.querySelector('.zoom'); z.style.transformOrigin = `${b.x + b.w / 2}px ${b.y + b.h / 2}px`;
    const at = `translate(${this.pos[1].x * .85}px,${this.pos[1].y * .85}px) scale(.5)`;
    z.animate([{ transform: at }, { transform: at, offset: .18 }, { transform: 'none' }], { duration: 1150, easing: 'cubic-bezier(.6,0,.2,1)' });
    w.animate([{ clipPath: `ellipse(${this.pw / 2}px ${this.ph / 2}px at ${x}px ${y}px)` }, { clipPath: `ellipse(${this.pw * .42}px ${this.ph * .42}px at ${x}px ${y}px)`, offset: .18 }, { clipPath: `ellipse(${R}px ${R}px at ${x}px ${y}px)` }], { duration: 1150, easing: 'cubic-bezier(.6,0,.2,1)' })
      .finished.then(() => { this.el.classList.remove('diving'); if (this.inside) out.innerHTML = ''; }, () => {});
  },
};
