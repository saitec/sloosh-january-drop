/* Changes one colour in a picture or a film, live, and leaves the rest alone. Skin stays skin.
   const t = Tint(canvas, imgOrVideo); t.set([[fromHex, toHex], ...], lightHex); t.stop()
   It works in OKLab, so a dark blue becomes a dark red and a pale blue a pale one: folds and shadows survive. */
(() => {
  const lin = v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4, hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const lab = h => { const [r, g, b] = hex(h).map(lin), l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b); return [.2104542553 * l + .793617785 * m - .0040720468 * s, 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, .0259040371 * l + .7827717662 * m - .808675766 * s]; };
  const V = 'attribute vec2 p;varying vec2 u;void main(){u=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0,1);}';
  const F = `precision highp float;varying vec2 u;uniform sampler2D t;uniform vec3 s[3],d[3];uniform float k[3];uniform vec3 g;uniform float w;
  vec3 L(vec3 c){c=mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(.04045,c));vec3 l=vec3(dot(c,vec3(.4122214708,.5363325363,.0514459929)),dot(c,vec3(.2119034982,.6806995451,.1073969566)),dot(c,vec3(.0883024619,.2817188376,.6299787005)));l=pow(l,vec3(1./3.));return vec3(dot(l,vec3(.2104542553,.793617785,-.0040720468)),dot(l,vec3(1.9779984951,-2.428592205,.4505937099)),dot(l,vec3(.0259040371,.7827717662,-.808675766)));}
  vec3 R(vec3 c){vec3 l=vec3(c.x+.3963377774*c.y+.2158037573*c.z,c.x-.1055613458*c.y-.0638541728*c.z,c.x-.0894841775*c.y-1.291485548*c.z);l=l*l*l;c=vec3(dot(l,vec3(4.0767416621,-3.3077115913,.2309699292)),dot(l,vec3(-1.2684380046,2.6097574011,-.3413193965)),dot(l,vec3(-.0041960863,-.7034186147,1.707614701)));c=clamp(c,0.,1.);return mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));}
  void main(){vec3 o=L(texture2D(t,u).rgb),c=o;float C=length(o.yz),h=atan(o.z,o.y);
  for(int i=0;i<3;i++){float a=abs(mod(h-atan(s[i].z,s[i].y)+3.14159265,6.2831853)-3.14159265),H=atan(s[i].z,s[i].y),warm=step(.1,H)*step(H,1.5);
    float sc=length(s[i].yz),m=smoothstep(mix(.66,.44,warm),mix(.34,.2,warm),a)*smoothstep(mix(.025,sc*.5,warm),mix(.06,sc*.78,warm),C)*k[i];
    float r=d[i].x>s[i].x?1.-(1.-o.x)*(1.-d[i].x)/max(.05,1.-s[i].x):o.x*d[i].x/max(.05,s[i].x);
    vec3 n=vec3(mix(o.x,r,.86),d[i].yz*min(1.7,C/max(.03,length(s[i].yz))));c=mix(c,n,m);}
  c.yz=mix(c.yz,c.yz*.35+g.yz*(.25+.75*smoothstep(0.,.55,c.x)),w);gl_FragColor=vec4(R(c),1);}`;
  window.Tint = (cv, src) => {
    const gl = cv.getContext('webgl', { premultipliedAlpha: false, preserveDrawingBuffer: true }); if (!gl) return null;
    const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; }, P = gl.createProgram(); gl.attachShader(P, sh(gl.VERTEX_SHADER, V)); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, F)); gl.linkProgram(P); if (!gl.getProgramParameter(P, gl.LINK_STATUS)) return null; gl.useProgram(P);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const a = gl.getAttribLocation(P, 'p'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(x => gl.texParameteri(gl.TEXTURE_2D, ...x));
    const U = n => gl.getUniformLocation(P, n), us = U('s'), ud = U('d'), uk = U('k'), ug = U('g'), uw = U('w'); let film = src?.tagName === 'VIDEO';
    /* k is how far each change has got; everything eases from where it is now, so a quick second tap never jumps */
    const now = { s: Array(9).fill(.5), d: Array(9).fill(.5), k: [0, 0, 0], g: [0, 0, 0], w: 0 }; let from = null, to = null, t0 = 0, raf = 0, dead = false, fresh = false, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const load = () => { const w = src.videoWidth || src.naturalWidth, h = src.videoHeight || src.naturalHeight; if (!w || (film && src.readyState < 2)) return false; const m = Math.min(1, (cv._max || 1600) / Math.max(w, h)); if (cv.width !== Math.round(w * m) || cv.height !== Math.round(h * m)) { cv.width = Math.round(w * m); cv.height = Math.round(h * m); gl.viewport(0, 0, cv.width, cv.height); } try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, src); } catch { return false; } return fresh = true; };
    const draw = t => {
      raf = 0; if (dead || !cv.isConnected) return; if (to) { const p = still ? 1 : Math.min(1, (t - t0) / 420), e = 1 - (1 - p) ** 3, mixv = (a, b) => a.map((v, i) => v + (b[i] - v) * e); ['d', 'k', 'g'].forEach(n => { now[n] = mixv(from[n], to[n]); }); now.w = from.w + (to.w - from.w) * e; if (p === 1) to = null; }
      const live = now.w > .001 || now.k.some(v => v > .001); if (!to && !live) { cv.classList.remove('on'); return; }
      if (film || !fresh) load(); if (fresh) { gl.uniform3fv(us, now.s); gl.uniform3fv(ud, now.d); gl.uniform1fv(uk, now.k); gl.uniform3fv(ug, now.g); gl.uniform1f(uw, now.w); gl.drawArrays(gl.TRIANGLES, 0, 3); cv.classList.add('on'); }
      if (to || !fresh || film) raf = requestAnimationFrame(draw);
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(draw); };
    return {
      set(list = [], light) {
        from = { d: [...now.d], k: [...now.k], g: [...now.g], w: now.w }; const n = { d: [...now.d], k: [0, 0, 0], g: [...now.g], w: 0 };
        list.slice(0, 3).forEach(([a, b], i) => { const x = lab(a); now.s.splice(i * 3, 3, ...x); if (!b) return; const y = lab(b); if (now.k[i] < .01) from.d.splice(i * 3, 3, ...x); n.d.splice(i * 3, 3, ...y); n.k[i] = 1; });
        if (light) { const y = lab(light), c = Math.hypot(y[1], y[2]); n.g = [0, ...(c < .03 ? [0, 0] : [y[1] / c * .1, y[2] / c * .1])]; n.w = c < .03 ? 1 : .82; if (now.w < .01) from.g = [...n.g]; } to = n; t0 = performance.now(); kick();
      },
      /* straight to the end, one frame, no easing */
      now(list, light) { const was = still; still = true; this.set(list, light); cancelAnimationFrame(raf); raf = 0; const at = cv.isConnected; if (!at) { cv.hidden = true; document.body.append(cv); } draw(performance.now()); if (!at) cv.remove(); still = was; if (film && at) kick(); },
      /* one engine, many pictures: the wall hands them over in turn. False when the picture is not ready. */
      dip(x, list) { src = x; film = x.tagName === 'VIDEO'; fresh = false; if (!load()) return false; now.k = [0, 0, 0]; now.w = 0; list.slice(0, 3).forEach(([a, b], i) => { if (!b) return; now.s.splice(i * 3, 3, ...lab(a)); now.d.splice(i * 3, 3, ...lab(b)); now.k[i] = 1; }); gl.uniform3fv(us, now.s); gl.uniform3fv(ud, now.d); gl.uniform1fv(uk, now.k); gl.uniform1f(uw, 0); gl.drawArrays(gl.TRIANGLES, 0, 3); return true; },
      fresh() { fresh = false; kick(); }, stop() { dead = true; cancelAnimationFrame(raf); gl.getExtension('WEBGL_lose_context')?.loseContext(); }
    };
  };
})();
