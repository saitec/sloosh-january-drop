/* Sloosh dots. One idea, two uses, no library: a film printed as yellow dots.
   Veil(canvas, {film, box})  the film as halftone on black. The pointer clears it to the real picture and it
                              knits back. Dots shrink to nothing inside `box` (centre x, y, half width, half height), so words sit on black.
                              Returns { to(name, value, ms), ring(x, y), stop() }, or null when the browser can't draw it.
                              `drop` slides the film down under the words, `lift` swells every dot, `bare` lets them over the words, `open` (0 to 1) clears the whole film out from the middle.
   Dots(canvas, from, to, ms) one film opens inside dots over another. Resolves when it's done.
   Nothing runs off screen or in a hidden tab, and reduced motion gets one still frame. */
(() => {
const VS = '#version 300 es\nin vec2 p;void main(){gl_Position=vec4(p,0,1);}';
const HEAD = `#version 300 es
precision highp float;out vec4 o;uniform vec2 R;uniform float S;
vec2 cover(vec2 uv,float box,float pic){return box>pic?vec2(uv.x,(uv.y-.5)*pic/box+.5):vec2((uv.x-.5)*box/pic+.5,uv.y);}
const mat2 TURN=mat2(.70711,-.70711,.70711,.70711);
vec3 cell(vec2 f){vec2 g=TURN*f/S,i=floor(g)+.5;return vec3((i*TURN)*S,length(g-i));}`;
const VEIL = `${HEAD}
uniform vec4 box;uniform float bare,drop,lift,open,on,ra;uniform vec2 hub;uniform vec3 M[14],W[3];uniform sampler2D F;
void main(){
 float ar=R.x/R.y;vec3 c=cell(gl_FragCoord.xy);vec2 uv=c.xy/R,sh=vec2(0.,drop),f=cover(uv+sh,ar,ra),q=cover(gl_FragCoord.xy/R+sh,ar,ra),e=vec2(S)/R*.3;
 float l=0.;for(int i=0;i<4;i++){vec2 a=f+e*vec2(i<2?-1.:1.,i%2==0?-1.:1.);l+=dot(texture(F,vec2(a.x,1.-a.y)).rgb,vec3(.3,.59,.11))*.25;}
 vec2 b=(abs(uv-box.xy)-box.zw)*vec2(ar,1.);float out_=length(max(b,0.))+min(max(b.x,b.y),0.),fade=max(smoothstep(0.,.16,out_),bare)*smoothstep(1.,.86,uv.y+drop-step(drop,.001)),swell=0.,m=0.;
 for(int i=0;i<3;i++){if(W[i].z<0.)continue;float d=length((uv-W[i].xy)*vec2(ar,1.))-W[i].z*1.3;swell+=exp(-d*d*60.)*(1.-W[i].z)*.3;}
 for(int i=0;i<14;i++){vec2 d=(uv-M[i].xy)*vec2(ar,1.);m=max(m,M[i].z*smoothstep(.2,.03,length(d)));}
 m*=max(smoothstep(0.,.1,out_),bare);
 float far=length((uv-hub)*vec2(ar,1.));m=max(m,clamp(open*(1.6*max(ar,1.)+.6)-far*1.6,0.,1.));
 float r=(pow(clamp(l*1.35,0.,1.),.72)*.62*(.8+lift*.45)+swell*step(.02,fade))*fade*on;r=r<.07?0.:r;
 r=mix(r,.76,smoothstep(0.,.85,m)*on);
 float w=1.1/S,a=1.-smoothstep(r-w,r+w,c.z);if(r<=0.||uv.y+drop>1.&&drop>.001)a=0.;
 vec3 ink=l>.27?vec3(.996,.8,.082):vec3(.686,.529,.02),pic=texture(F,vec2(q.x,1.-q.y)).rgb;
 o=vec4(mix(vec3(.0392),mix(ink,pic,smoothstep(.12,.6,m)),a),1.);}`;
const DOTS = `${HEAD}
uniform float t,ra,rb;uniform sampler2D A,B;
void main(){float ar=R.x/R.y;vec2 uv=gl_FragCoord.xy/R;vec3 c=cell(gl_FragCoord.xy);vec2 k=c.xy/R;
 float r=clamp(t*2.1-k.x*.8-k.y*.3,0.,1.)*.78,w=1.1/S;vec2 a=cover(uv,ar,ra),b=cover((uv-.5)*(1.-.05*(1.-t))+.5,ar,rb);
 float s=r<=0.?0.:1.-smoothstep(r-w,r+w,c.z);o=vec4(mix(texture(A,vec2(a.x,1.-a.y)).rgb,texture(B,vec2(b.x,1.-b.y)).rgb,s),1.);}`;
const calm = matchMedia('(prefers-reduced-motion: reduce)');
function make(canvas, fs, n) {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'low-power' }); if (!gl) return null;
  const pr = gl.createProgram();
  for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, fs]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) { console.error(gl.getShaderInfoLog(h)); return null; } gl.attachShader(pr, h); }
  gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null; gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const a = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  const at = {}, u = k => at[k] ??= gl.getUniformLocation(pr, k);
  for (let i = 0; i < n; i++) { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([10, 10, 10, 255])); }
  const put = (i, el) => { gl.activeTexture(gl.TEXTURE0 + i); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, el); };
  const size = (max, dot) => { const r = canvas.getBoundingClientRect(), k = Math.min(devicePixelRatio || 1, 2, max / Math.max(r.width, 1)), w = Math.max(1, Math.round(r.width * k)), h = Math.max(1, Math.round(r.height * k)); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } gl.viewport(0, 0, w, h); gl.uniform2f(u('R'), w, h); gl.uniform1f(u('S'), dot(r.width) * k); };
  return { gl, u, put, size };
}

window.Veil = (canvas, { film, box: words = [.5, .5, 0, 0], drop = 0 }) => {
  const g = make(canvas, VEIL, 1); if (!g) return null; const { gl, u } = g, v = { box: words, bare: 0, drop, lift: 0, open: 0, on: 0 };
  const trail = Array.from({ length: 14 }, () => [0, 0, 0]), rings = Array.from({ length: 3 }, () => [0, 0, -1]), tweens = new Map();
  let raf = 0, seen = false, last = 0, ti = 0, ri = 0, mx = -1, my = -1, dead = false, had = false, frameT = -1, hub = [.5, .5], idle = 0;
  function draw(now) {
    raf = 0; if (dead) return; const dt = Math.min(.05, (now - last) / 1000 || .016); last = now;
    for (const [k, t] of tweens) { const p = Math.min(1, (now - t.at) / t.ms), e = 1 - (1 - p) ** 3; v[k] = t.from + (t.to - t.from) * e; if (p === 1) { tweens.delete(k); t.done(); } }
    g.size(1920, w => w < 700 ? 5.5 : 8);
    if (film.readyState > 1 && film.currentTime !== frameT) { try { g.put(0, film); frameT = film.currentTime; if (!had) { had = true; to('on', 1, 900); } } catch { return; } }
    /* Left alone, a slow light wanders through the room so it never looks dead. */
    idle += dt; if (idle > 1.6 && !calm.matches) { const t = now / 1000; trail[ti++ % 14] = [.5 + Math.sin(t * .37) * .38, Math.max(.12, v.box[1] - v.box[3]) * .5 + Math.sin(t * .61) * .08, .72]; }
    trail.forEach(t => { t[2] *= Math.exp(-dt * 1.5); }); rings.forEach(w => { if (w[2] >= 0) { w[2] += dt * .8; if (w[2] > 1) w[2] = -1; } });
    gl.uniform4f(u('box'), ...v.box); for (const k of ['bare', 'drop', 'lift', 'open', 'on']) gl.uniform1f(u(k), v[k]); gl.uniform2f(u('hub'), ...hub); gl.uniform1f(u('ra'), film.videoWidth ? film.videoWidth / film.videoHeight : 1.777);
    gl.uniform3fv(u('M'), trail.flat()); gl.uniform3fv(u('W'), rings.flat()); gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (seen && (!calm.matches || tweens.size)) raf = requestAnimationFrame(draw);
  }
  const kick = () => { if (!raf && seen && !dead) { last = performance.now(); raf = requestAnimationFrame(draw); } };
  const to = (k, val, ms = 600) => new Promise(done => { if (calm.matches || dead) { v[k] = val; kick(); return done(); } tweens.get(k)?.done(); tweens.set(k, { from: v[k], to: val, ms, at: performance.now(), done }); kick(); });
  const io = new IntersectionObserver(es => { seen = es.at(-1).isIntersecting; seen && !calm.matches ? film.play().catch(() => {}) : film.pause(); kick(); }); io.observe(canvas);
  const room = canvas.parentElement, spot = e => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height]; };
  const move = e => { const [a, b] = spot(e); idle = 0; if (Math.hypot(a - mx, b - my) < .014) return; mx = a; my = b; trail[ti++ % 14] = [a, b, 1]; }, ring = (a, b) => { rings[ri++ % 3] = [a, b, 0]; kick(); };
  if (!calm.matches) room.addEventListener('pointermove', move, { passive: true });
  film.addEventListener('loadeddata', kick); addEventListener('resize', kick); canvas.addEventListener('webglcontextlost', () => { dead = true; });
  return { to, ring, from: (a, b) => { hub = [a, b]; }, set: (k, val) => { v[k] = val; kick(); }, stop() { dead = true; cancelAnimationFrame(raf); io.disconnect(); removeEventListener('resize', kick); room.removeEventListener('pointermove', move); gl.getExtension('WEBGL_lose_context')?.loseContext(); } };
};

const kept = new WeakMap();
window.Dots = (canvas, from, to, ms = 900) => new Promise(done => {
  if (calm.matches || from.readyState < 2 || to.readyState < 2) return done(false);
  let g = kept.get(canvas); if (!g) { g = make(canvas, DOTS, 2); if (!g) return done(false); g.gl.uniform1i(g.u('A'), 0); g.gl.uniform1i(g.u('B'), 1); kept.set(canvas, g); }
  const { gl, u } = g, t0 = performance.now(); gl.uniform1f(u('ra'), from.videoWidth / from.videoHeight); gl.uniform1f(u('rb'), to.videoWidth / to.videoHeight);
  const end = v => { canvas.style.visibility = 'hidden'; done(v); };
  const step = now => {
    if (!canvas.isConnected) return end(false); const p = Math.min(1, Math.max(0, (now - t0) / ms));
    try { g.size(1600, w => w < 700 ? 18 : 34); g.put(0, from); g.put(1, to); } catch { return end(false); }
    gl.uniform1f(u('t'), p < .5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2); gl.drawArrays(gl.TRIANGLES, 0, 3); canvas.style.visibility = 'visible';
    p < 1 ? requestAnimationFrame(step) : end(true);
  };
  requestAnimationFrame(step);
});
})();
