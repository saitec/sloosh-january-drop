/*! Sloosh sounds v1. Press and release clicks for keycaps, pills and switches.
 * Plays the button-sounds sprites by Josh Comeau (MIT). https://github.com/joshwcomeau/button-sounds
 * MIT License. Copyright (c) 2026-present Josh Comeau. Keep this notice with the script.
 * Sounds: key = hi75-soft, big = hi75-space, tap = uhk-soft, on/off = guitar-toggle-on/off.
 * The sprites are button-sounds 1.0.2, hosted here in /sloosh/sounds/ (the CSP allows no other host). */
(function () {
  // role -> [sprite name, how many takes it holds]. A take's press is at n seconds, its release 0.2s later.
  var S = { key: ['hi75-soft', 7], big: ['hi75-space', 6], tap: ['uhk-soft', 6], on: ['guitar-toggle-on', 6], off: ['guitar-toggle-off', 6] };
  // Which control makes which sound. First match wins. data-sound="key|big|tap|switch|off" overrides.
  var MAP = [['.sl-btn--48', 'big'], ['.sl-btn', 'key'], ['.sl-switch', 'switch'], ['.sl-pill, .sl-seg button, .sl-tabs a, .sl-faq summary, .sl-mute', 'tap']];
  var KEY = 'sloosh-muted', ctx, bufs = {}, last = {}, held = null, muted = false;
  try { muted = localStorage.getItem(KEY) === '1'; } catch (e) {}
  function boot() {
    if (ctx) return; var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; ctx = new AC();
    Object.keys(S).forEach(function (r) {
      fetch(api.path + S[r][0] + '.mp3').then(function (x) { return x.arrayBuffer(); })
        .then(function (b) { return new Promise(function (ok, no) { ctx.decodeAudioData(b, ok, no); }); })
        .then(function (buf) { bufs[r] = buf; }).catch(function () {});
    });
  }
  // Play one take. Never the same one twice in a row. Quiet, with a touch of pitch drift.
  function play(role, phase) {
    if (muted || !S[role]) return; boot(); if (!ctx) return; if (ctx.state === 'suspended') ctx.resume();
    var n = S[role][1], i = 1 + Math.floor(Math.random() * n); if (n > 1 && i === last[role + phase]) i = 1 + (i % n); last[role + phase] = i;
    var buf = bufs[role]; if (!buf) return;
    var src = ctx.createBufferSource(), g = ctx.createGain(); src.buffer = buf; src.playbackRate.value = 0.96 + Math.random() * 0.08;
    g.gain.value = api.volume; src.connect(g); g.connect(ctx.destination);
    if (phase === 'u') src.start(0, i + 0.2, 0.6); else src.start(0, i, 0.19);
  }
  function roleOf(el) {
    if (!el || !el.closest) return null;
    var t = el.closest('[data-sound], .sl-btn, .sl-switch, .sl-pill, .sl-seg button, .sl-tabs a, .sl-faq summary, .sl-mute'); if (!t) return null;
    if (t.disabled || t.getAttribute('aria-disabled') === 'true' || t.getAttribute('aria-busy') === 'true') return null;
    var r = t.getAttribute('data-sound'); if (r === 'off') return null;
    if (!r) for (var i = 0; i < MAP.length; i++) if (t.matches(MAP[i][0])) { r = MAP[i][1]; break; }
    if (r === 'switch') r = t.getAttribute('aria-checked') === 'true' ? 'off' : 'on';
    return r;
  }
  function down(e) { var r = roleOf(e.target); if (r) { held = r; play(r, 'd'); } }
  function up() { if (held) { play(held, 'u'); held = null; } }
  document.addEventListener('pointerdown', down, true);
  document.addEventListener('pointerup', up, true);
  document.addEventListener('pointercancel', function () { held = null; }, true);
  document.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) down(e); }, true);
  document.addEventListener('keyup', function (e) { if (e.key === 'Enter' || e.key === ' ') up(); }, true);
  // Mute: any [data-sl-mute] control toggles it. The choice is remembered.
  function paint() { document.querySelectorAll('[data-sl-mute]').forEach(function (b) { b.setAttribute('aria-pressed', String(muted)); b.setAttribute('aria-label', muted ? 'Turn sound on' : 'Turn sound off'); }); }
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-sl-mute]'); if (b) api.mute(!muted); }, true);
  var api = { volume: 0.35, path: '/sloosh/sounds/', play: play, load: boot, get muted() { return muted; }, get loaded() { return Object.keys(bufs).length; },
    mute: function (m) { muted = !!m; try { localStorage.setItem(KEY, muted ? '1' : '0'); } catch (e) {} paint(); if (!muted) play('tap', 'd'); } };
  // Fetch the sprites on the first touch of anything, so the first press already clicks.
  ['pointerover', 'touchstart', 'keydown'].forEach(function (ev) { document.addEventListener(ev, boot, { once: true, passive: true, capture: true }); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', paint); else paint();
  window.Sloosh = window.Sloosh || {}; window.Sloosh.sound = api;
})();
