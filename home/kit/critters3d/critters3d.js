/* Sloosh critters, live. Black clay in WebGL2: skinned sculpts, a clay shader, eyes with real lids, springs for everything that wobbles.
   const c = Critter(el, {who:'cat'|'dog'|'hen'|'curl', pose:'idle'})  ->  {pose(name), look(x,y), poke(), blink(), act(name), pause(), play(), destroy()}
   el is the still picture itself, or a box that holds it. It stays until the first frame is drawn, and for good where there is no WebGL2.
   Stop motion: twelve pictures a second, held, with the clay handled a little between them, the way real clay is. It is also a fifth of the work.
   One graphics context draws every critter, and only the ones on screen.
   opt.cut draws only the top of it, for an animal that looks over an edge. c.lid holds the lids, c.gaze the eyes; null gives them back. */
const HERE = globalThis.SLOOSH_CLAY || new URL('./', import.meta.url).href;
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const R = Math.PI / 180, mix = (a, b, t) => a + (b - a) * t, clamp = (x, a, b) => x < a ? a : x > b ? b : x, rnd = (a, b) => a + Math.random() * (b - a);

/* ---- how each one is put together ---- */
/* pose: b = bone turns in degrees [nod, turn, tilt], y = whole body lift, lid = 1 wide open .. -1 shut, brow = lid slant, eye = where the pupils rest, pup = their size, arc = asleep */
const CAST = {
  cat: { yaw: 29, tilt: 7, b: { tail0: [0, 0, 15] }, lean: 26, wag: 5, wagS: 1.5, ears: ['earL', 'earR'], tail: ['tail0', 'tail1', 'tail2', 'tail3', 'tail4', 'tail5'], poses: {
    idle: { lid: .2, brow: 0, eye: [.4, .04], b: { head: [2, -4, 6] } },
    shy: { lid: -.02, brow: 5, eye: [.5, -.12], b: { head: [12, 8, -5], chest: [5, 0, 0] } },
    down: { lid: -.05, brow: 9, eye: [.3, -.3], b: { head: [30, 16, -10], chest: [12, 4, 0], earL: [0, 0, 16], earR: [0, 0, -16], tail2: [0, 0, 8] } },
    up: { lid: .42, brow: 0, eye: [.1, .3], b: { head: [-17, -14, 9], chest: [-3, 0, 0] } },
    turn: { lid: .2, brow: 0, eye: [-.45, .04], b: { head: [2, -46, 0], chest: [0, -10, 0] } },
    wow: { lid: 1, brow: 0, eye: [0, .05], pup: .26, y: .02, b: { head: [-10, -6, 7], chest: [-7, 0, 0], earL: [0, 0, -10], earR: [0, 0, 10], tail1: [-14, 0, 0], tail3: [-10, 0, 0] } },
    fed: { lid: -.12, brow: 0, eye: [0, 0], arc: 1, b: { head: [-8, 0, 0], earL: [0, 0, 6], earR: [0, 0, -6] } } } },
  prowl: { yaw: 52, tilt: 6, lean: 24, wag: 6, wagS: 2.2, ears: ['earL', 'earR'], tail: ['tail0', 'tail1', 'tail2', 'tail3', 'tail4', 'tail5'], poses: {
    idle: { lid: .2, eye: [.4, .04], b: { head: [2, -10, 2] } },
    go: { lid: .2, eye: [.4, .02], b: { head: [3, -12, 2], legFL: [22, 0, 0], legFR: [-30, 0, 0], legBL: [-24, 0, 0], legBR: [26, 0, 0] } },
    go2: { lid: .2, eye: [.4, .02], b: { head: [0, -12, 2], legFL: [-30, 0, 0], legFR: [22, 0, 0], legBL: [26, 0, 0], legBR: [-24, 0, 0], tail0: [6, 0, 0], tail2: [0, 0, 8] } },
    settle: { lid: .2, eye: [.4, .06], b: { body: [30, 0, 0], chest: [6, 0, 0], legFL: [-104, 0, 0], legFR: [-100, 0, 0], legBL: [-30, 0, 0], legBR: [-30, 0, 0], neck: [-20, 0, 0], head: [-14, -10, 2], tail0: [-24, 0, 0] } },
    wow: { lid: 1, eye: [.05, .3], pup: .22, b: { body: [-58, 0, 0], chest: [-4, 0, 0], legFL: [6, 0, 0], legFR: [-16, 0, 0], legBL: [38, 0, 0], legBR: [72, 0, 0], neck: [26, 0, 0], head: [30, -22, -6], tail0: [34, 0, 0], tail1: [16, 0, 0], tail2: [10, 0, 0] } } } },
  curl: { yaw: 14, tilt: 10, lean: 9, wag: 0, wagS: 1, ears: ['earL', 'earR'], tail: ['tail0', 'tail1'], sleeper: 1, poses: {
    idle: { lid: .1, eye: [0, 0], arc: 1, b: {} },
    peek: { lid: .05, eye: [.1, .2], b: { head: [-6, 0, 0] } },
    wow: { lid: 1, eye: [0, .1], pup: .28, b: { head: [-14, 0, 0], earL: [0, 0, -8], earR: [0, 0, 8] } } } },
  dog: { yaw: 46, tilt: 7, lean: 24, wag: 16, wagS: 5, ears: ['earL', 'earR'], tail: ['tail0', 'tail1'], poses: {
    idle: { lid: .3, eye: [.4, .02], b: { neck: [0, -4, 0], head: [2, -10, 3] } },
    shy: { lid: .08, brow: 4, eye: [.45, -.2], b: { neck: [10, 0, 0], head: [8, -4, 0], tail0: [-14, 0, 0] } },
    down: { lid: .02, brow: 10, eye: [.35, -.3], b: { neck: [26, 0, 0], head: [14, -6, 0], tail0: [-34, 0, 0], tail1: [-14, 0, 0] } },
    up: { lid: .5, eye: [.2, .3], b: { neck: [-8, 0, 0], head: [-14, -8, 12] } },
    turn: { lid: .3, eye: [-.45, .02], b: { neck: [0, -28, 0], head: [0, -44, 0] } },
    wow: { lid: 1, eye: [.1, .05], pup: .27, y: .05, b: { neck: [-14, 0, 0], head: [-12, -4, 0], body: [-7, 0, 0], legFL: [-12, 0, 0], legFR: [-6, 0, 0], legBL: [9, 0, 0], legBR: [9, 0, 0], earL: [0, 0, -26], tail0: [18, 0, 0] } },
    fright: { lid: 1, eye: [.1, .1], pup: .27, b: { body: [-66, 0, 0], legFL: [2, 0, 0], legFR: [-20, 0, 0], legBL: [44, 0, 0], legBR: [30, 0, 0], neck: [26, 0, 0], head: [26, -8, 0], tail0: [-20, 0, 0], earL: [0, 0, -20] } },
    go: { lid: .3, eye: [.4, .02], b: { body: [-4, 0, 0], legFL: [-62, 0, 0], legFR: [-44, 0, 0], legBL: [58, 0, 0], legBR: [40, 0, 0], neck: [6, 0, 0], head: [-2, -10, 2], tail0: [-24, 0, 0] } },
    go2: { lid: .3, eye: [.4, .02], b: { body: [7, 0, 0], legFL: [40, 0, 0], legFR: [54, 0, 0], legBL: [-46, 0, 0], legBR: [-34, 0, 0], neck: [-6, 0, 0], head: [-4, -10, 2], tail0: [6, 0, 0], earL: [0, 0, -14] } },
    rest: { lid: .1, eye: [0, 0], arc: 1, b: { body: [3, 0, 0], legFL: [-86, 0, 0], legFR: [-88, 0, 0], legBL: [-84, 0, 0], legBR: [-84, 0, 0], neck: [26, 0, 0], head: [-18, -8, 2], tail0: [-34, 0, 0] } },
    settle: { lid: .25, eye: [.4, .1], b: { body: [19, 0, 0], legFL: [-74, 0, 0], legFR: [-70, 0, 0], legBL: [-19, 0, 0], legBR: [-19, 0, 0], neck: [-14, 0, 0], head: [-10, 0, 0], tail0: [10, 0, 0] }, o: { body: [0, -.13, -.06] } },
    fed: { lid: .1, eye: [0, 0], arc: 1, b: { neck: [-10, 0, 0], head: [-8, -10, 8] } } } },
  hen: { yaw: 66, tilt: 5, lean: 20, wag: 3, wagS: 2, ears: ['comb'], tail: ['tail0'], bird: 1, poses: {
    idle: { lid: .16, brow: -7, eye: [.42, .1], b: {} },
    shy: { lid: -.02, brow: 0, eye: [.45, -.1], b: { neck: [14, 0, 0], head: [4, -6, 0] } },
    down: { lid: -.04, brow: 10, eye: [.3, -.3], b: { neck: [26, 0, 0], head: [12, 0, 0] } },
    up: { lid: .4, eye: [.3, .3], b: { neck: [-14, 0, 0], head: [-10, -12, 0] } },
    turn: { lid: .16, eye: [-.45, .04], b: { neck: [0, -26, 0], head: [0, -62, 0] } },
    wow: { lid: 1, eye: [.1, .05], pup: .26, y: .04, b: { neck: [-12, -14, 0], head: [-4, -26, 0], comb: [-12, 0, 0], tail0: [16, 0, 0] } },
    fed: { lid: .1, eye: [0, 0], arc: 1, b: { neck: [-6, 0, 0], head: [-6, -8, 0] } } } }
};

/* ---- very small matrix kit: 3x4, row by row ---- */
const I = () => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0];
const mul = (a, b) => { const o = Array(12); for (let r = 0; r < 12; r += 4) for (let c = 0; c < 4; c++) o[r + c] = a[r] * b[c] + a[r + 1] * b[4 + c] + a[r + 2] * b[8 + c] + (c == 3 ? a[r + 3] : 0); return o; };
const turn = (x, y, z) => { const a = Math.cos(x), b = Math.sin(x), c = Math.cos(y), d = Math.sin(y), e = Math.cos(z), f = Math.sin(z); return [c * e + d * b * f, d * b * e - c * f, d * a, 0, a * f, a * e, -b, 0, c * b * f - d * e, d * f + c * b * e, c * a, 0]; };
const about = (p, m, o) => { const q = m.slice(); for (let r = 0; r < 3; r++) q[r * 4 + 3] = p[r] + o[r] - (m[r * 4] * p[0] + m[r * 4 + 1] * p[1] + m[r * 4 + 2] * p[2]); return q; };
const scale = (x, y, z) => [x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0];
const put = (m, x, y, z) => [m[0] * x + m[1] * y + m[2] * z + m[3], m[4] * x + m[5] * y + m[6] * z + m[7], m[8] * x + m[9] * y + m[10] * z + m[11]];

/* ---- shaders ---- */
const HEAD = '#version 300 es\nprecision highp float;precision highp int;\n';
const VIEW = `uniform mat3x4 V;uniform vec4 F;/* scale x, scale y, shift x, shift y */
vec4 see(vec3 p){vec3 q=vec4(p,1.)*V;float w=1.-q.z*.085;return vec4(q.x*F.x+F.z*w,q.y*F.y+F.w*w,-q.z*.2*w,w);}`;
const BODY_V = HEAD + VIEW + `uniform vec3 A,S;uniform mat3x4 B[18];uniform float SQ;
layout(location=0)in vec3 p;layout(location=1)in float ao;layout(location=2)in vec3 n;layout(location=3)in uvec4 bi;layout(location=4)in vec4 bw;
out vec3 P,N,T0,T1,T2,W;out float O;
void main(){P=A+p*S;N=n;O=ao;mat3x4 m=B[bi.x]*bw.x+B[bi.y]*bw.y+B[bi.z]*bw.z+B[bi.w]*bw.w;vec3 w=vec4(P,1.)*m;W=vec4(w,1.)*V;
mat3 r=mat3(m[0].xyz,m[1].xyz,m[2].xyz);mat3 q=r*mat3(V[0].xyz,V[1].xyz,V[2].xyz);T0=q[0];T1=q[1];T2=q[2];gl_Position=see(w);}`;
/* the clay itself. Light: one big soft window high on the left, the yellow room everywhere else */
const CLAY = `uniform sampler2D K;uniform vec3 Z;out vec4 o;
vec3 lit(vec3 n,vec3 v,float ao,float cav,vec3 base,float sh){
 vec3 L=normalize(vec3(-.42,.78,.62)),L2=normalize(vec3(.75,.35,.35));
 float d=max((dot(n,L)+.35)/1.35,0.),d2=max((dot(n,L2)+.2)/1.2,0.),up=n.y*.5+.5,f=pow(1.-max(dot(n,v),0.),4.);
 vec3 yel=vec3(1.,.58,.05);
 vec3 c=base*(vec3(1.,.97,.93)*d*d*2.7+vec3(1.,.8,.5)*d2*.35+mix(yel*.5,vec3(.72,.7,.66),up)*.5)*mix(.12,1.,ao);
 vec3 h=normalize(L+v),h2=normalize(vec3(.1,1.,.1)+v*.8);float s=pow(max(dot(n,h),0.),10.)*.5+pow(max(dot(n,h),0.),44.)*.4,s2=pow(max(dot(n,h2),0.),9.)*.3;
 c+=sh*(vec3(1.,.95,.88)*s+vec3(1.,.8,.55)*s2)*ao*ao*mix(.35,1.,cav);
 c+=yel*f*sh*.5*ao*ao*up;
 return c;}
vec3 tone(vec3 c){return pow(clamp(c,0.,1.),vec3(1./2.2));}
vec3 drag(vec3 p,vec3 n,float s){vec3 w=pow(abs(n),vec3(5.));w/=w.x+w.y+w.z;
 vec3 a=texture(K,p.zy*s).xyz,b=texture(K,p.xz*s+.37).xyz,c=texture(K,p.xy*s+.71).xyz;a.xy=a.xy*2.-1.;b.xy=b.xy*2.-1.;c.xy=c.xy*2.-1.;
 return vec3(0.,a.y,a.x)*w.x+vec3(b.x,0.,b.y)*w.y+vec3(c.x,c.y,0.)*w.z;}
float dent(vec3 p,vec3 n,float s){vec3 w=pow(abs(n),vec3(5.));w/=w.x+w.y+w.z;return texture(K,p.zy*s).z*w.x+texture(K,p.xz*s+.37).z*w.y+texture(K,p.xy*s+.71).z*w.z;}`;
const BODY_F = HEAD + CLAY + `in vec3 P,N,T0,T1,T2,W;in float O;uniform float DB;
void main(){vec3 n=normalize(N);vec3 g=drag(P,n,.42)*.9+drag(P.yzx+.3+Z,n.yzx,.95).zxy*.34+drag(P+.7+Z.zxy,n,2.6)*.3;float c=dent(P,n,.42)*.62+dent(P.yzx+.3+Z,n.yzx,.95)*.26+dent(P+.7,n,2.6)*.12;
 vec3 m=normalize(n-g);m=normalize(vec3(dot(m,T0),dot(m,T1),dot(m,T2)));vec3 v=normalize(vec3(-W.xy*.085,1.));
 vec3 b=vec3(.0118,.0098,.0088)*mix(.4,1.3,c);o=vec4(tone(lit(m,v,O,c,b,.034)),1.);}`;
/* an eye and its lid share one little dome; k tells them apart */
const EYE_V = HEAD + VIEW + `uniform mat3x4 E;uniform vec4 G;/* lid height, slant, thickness, is lid */
layout(location=0)in vec2 a;out vec2 U;out vec3 N,W,Q;out float D;
void main(){float t=a.x*6.2831853;vec3 q;D=0.;
 if(G.w<.5){float r=a.y*1.62;q=vec3(sin(r)*cos(t),sin(r)*sin(t),cos(r));N=q;}
 else{ /* rings run from the brow down to the edge, then curl under it */
  float v=min(a.y/.8,1.),e=max(a.y-.8,0.)/.2,h=G.x;float ph=mix(0.,acos(clamp(h,-.999,.999)),v),R=1.+G.z;
  vec3 s=vec3(sin(ph)*cos(t),cos(ph),sin(ph)*sin(t)),dn=vec3(cos(ph)*cos(t),-sin(ph),cos(ph)*sin(t));float k=e*3.1415927;
  q=s*(R-G.z*.55*(1.-cos(k)))+dn*G.z*.62*sin(k);N=normalize(mix(s,s*cos(k)+dn*sin(k),step(.0001,e)));D=e;
  float c=cos(G.y),z=sin(G.y);q.xy=vec2(c*q.x-z*q.y,z*q.x+c*q.y);N.xy=vec2(c*N.x-z*N.y,z*N.x+c*N.y);}
 U=q.xy;Q=q;vec3 w=vec4(q,1.)*E;W=vec4(w,1.)*V;vec3 l=vec3(length(vec3(E[0].x,E[1].x,E[2].x)),length(vec3(E[0].y,E[1].y,E[2].y)),length(vec3(E[0].z,E[1].z,E[2].z)));
 vec3 m=N/(l*l);m=vec3(dot(E[0].xyz,m),dot(E[1].xyz,m),dot(E[2].xyz,m));N=vec3(dot(V[0].xyz,m),dot(V[1].xyz,m),dot(V[2].xyz,m));gl_Position=see(w);}`;
const EYE_F = HEAD + CLAY + `in vec2 U;in vec3 N,W,Q;in float D;uniform vec4 G,H;/* pupil x, y, size, asleep */uniform float J;
void main(){vec3 n=normalize(N),v=normalize(vec3(-W.xy*.085,1.)),b;float s,c=1.,ao=1.;
 if(G.w>.5){vec3 q=Q*.2+J+Z*.4;vec3 g=drag(q,normalize(Q),1.1)*.9;c=dent(q,normalize(Q),1.1);n=normalize(n-vec3(g.x,g.y,g.z)*.8);b=vec3(.0118,.0098,.0088)*mix(.4,1.3,c);s=.036;ao=mix(1.,.55,D);
  o=vec4(tone(lit(n,v,ao,c,b,s)),1.);return;}
 vec3 g=drag(vec3(U*.16+J,0.),vec3(0.,0.,1.),1.4);float e=length(U),w=fwidth(e)+1e-4;
 float cs=cos(G.y),sn=sin(G.y),under=(cs*U.y-sn*U.x)-G.x;/* below the lid */
 float shade=smoothstep(0.,-.3,under),d=length((U-H.xy)*vec2(1.,.94))-H.z,ww=fwidth(d)+1e-4,p=1.-smoothstep(-ww,ww,d);
 float y=.85*U.x*U.x-.62-(U.y),lw=fwidth(y)+1e-4,ln=(1.-smoothstep(.052-lw,.052+lw,abs(y)))*(1.-smoothstep(.6,.64,abs(U.x)));p=mix(p,ln,H.w);
 n=normalize(n-vec3(g.xy*.75,0.));
 vec3 cream=vec3(1.12,.87,.54);float L=max((dot(n,normalize(vec3(-.3,.7,.75)))+.5)/1.5,0.);
 vec3 col=cream*mix(.62,1.08,L)*mix(.42,1.,shade)*mix(1.,.55,smoothstep(.86,1.01,e));
 float lip=smoothstep(.07,0.,abs(d))*(1.-H.w);col*=1.-.35*lip*(1.-p);
 vec3 ink=vec3(.008,.0065,.006)+.05*pow(max(dot(n,normalize(vec3(-.42,.78,1.2))),0.),18.);
 o=vec4(tone(mix(col,ink,p)),1.);}`;

/* ---- the one graphics context ---- */
let G, dead = false; const packs = {};
function gpu() {
  if (G || dead) return G;
  const cv = document.createElement('canvas'), gl = cv.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true, failIfMajorPerformanceCaveat: !globalThis.SLOOSH_ANY_GPU, powerPreference: 'low-power' });
  if (!gl) { dead = true; return null; }
  const prog = (v, f) => { const p = gl.createProgram(); [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(([t, s]) => { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); gl.attachShader(p, h); p[t] = h; }); gl.linkProgram(p); return p; };
  const done = p => { if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p) || gl.getShaderInfoLog(p[gl.VERTEX_SHADER]) || gl.getShaderInfoLog(p[gl.FRAGMENT_SHADER]) || 'shader'); const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(p, i).name; u[a.replace('[0]', '')] = gl.getUniformLocation(p, a); } return { p, u }; };
  const b = prog(BODY_V, BODY_F), e = prog(EYE_V, EYE_F), par = gl.getExtension('KHR_parallel_shader_compile');
  /* one dome, used for both eyeball and lid */
  const X = 44, Y = 30, v = [], x = []; for (let j = 0; j <= Y; j++) for (let i = 0; i <= X; i++) v.push(i / X, j / Y); for (let j = 0; j < Y; j++) for (let i = 0; i < X; i++) { const a = j * (X + 1) + i; x.push(a, a + 1, a + X + 1, a + 1, a + X + 2, a + X + 1); }
  const vao = gl.createVertexArray(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(x), gl.STATIC_DRAW); gl.bindVertexArray(null);
  gl.enable(gl.DEPTH_TEST); gl.enable(gl.SCISSOR_TEST);
  G = { cv, gl, dome: vao, domeN: x.length, w: 0, h: 0 };
  G.ready = (async () => {
    const img = new Image(); img.src = HERE + 'clay.webp'; const skin = img.decode();
    if (par) while (!gl.getProgramParameter(b, par.COMPLETION_STATUS_KHR) || !gl.getProgramParameter(e, par.COMPLETION_STATUS_KHR)) await new Promise(r => setTimeout(r, 16));
    G.body = done(b); G.eye = done(e); await skin;
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB8, gl.RGB, gl.UNSIGNED_BYTE, img); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); const an = gl.getExtension('EXT_texture_filter_anisotropic'); if (an) gl.texParameteri(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 4);
  })();
  cv.addEventListener('webglcontextlost', () => { dead = true; all.forEach(c => c._lost()); });
  return G;
}
const load = who => packs[who] ||= (async () => {
  const { gl } = G, r = await fetch(HERE + who + '.json'); if (!r.ok) throw Error(who); const h = await r.json(), N = h.verts, T = h.tris * 3;
  const d = new Uint8Array(await new Response(new Blob([Uint8Array.from(atob(h.z), c => c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()); delete h.z;
  /* planes of differences back into points: place 3x16, shade, bend 3x8, bones 4, weights 4 */
  const v = new ArrayBuffer(N * 20), u16 = new Uint16Array(v), u8 = new Uint8Array(v), at = k => k * N, pts = [];
  for (let k = 0; k < 3; k++) for (let i = 0, a = 0; i < N; i++) { const z = d[at(k * 2) + i] | d[at(k * 2 + 1) + i] << 8; a += z >> 1 ^ -(z & 1); u16[i * 10 + k] = Math.round(a / 4095 * 65535); }
  for (let i = 0, a = 0, x = 0, y = 0, z = 0; i < N; i++) { const o = i * 20; a = a + d[at(6) + i] & 255; u8[o + 6] = Math.min(255, a * 4); x = x + d[at(7) + i] & 255; y = y + d[at(8) + i] & 255; z = z + d[at(9) + i] & 255; const s8 = q => Math.max(-127, Math.min(127, (q << 24 >> 24) * 2)) & 255; u8[o + 8] = s8(x); u8[o + 9] = s8(y); u8[o + 10] = s8(z);
    let left = 255; for (let k = 0; k < 4; k++) u8[o + 12 + k] = d[at(10 + k) + i]; for (let k = 1; k < 4; k++) { const w = d[at(13 + k) + i] * 17; u8[o + 16 + k] = w; left -= w; } u8[o + 16] = Math.max(0, left); }
  const ix = new Uint16Array(T); for (let i = 0, top = -1, o = at(17); i < T; i++) { const q = top + 1 - (d[o + i] | d[o + T + i] << 8); ix[i] = q; if (q > top) top = q; }
  await G.ready; const vao = gl.createVertexArray();
  gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, u8, gl.STATIC_DRAW);
  [[0, 3, gl.UNSIGNED_SHORT, true, 0], [1, 1, gl.UNSIGNED_BYTE, true, 6], [2, 3, gl.BYTE, true, 8], [4, 4, gl.UNSIGNED_BYTE, true, 16]].forEach(a => { gl.enableVertexAttribArray(a[0]); gl.vertexAttribPointer(a[0], a[1], a[2], a[3], 20, a[4]); });
  gl.enableVertexAttribArray(3); gl.vertexAttribIPointer(3, 4, gl.UNSIGNED_BYTE, 20, 12);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW); gl.bindVertexArray(null);
  for (let i = 0; i < N; i += 3) pts.push([...[0, 1, 2].map(k => h.min[k] + u16[i * 10 + k] / 65535 * h.size[k]), ...[0, 1, 2, 3].flatMap(k => u8[i * 20 + 16 + k] > 20 ? [u8[i * 20 + 12 + k], u8[i * 20 + 16 + k] / 255] : [])]);
  h.vao = vao; h.pts = pts; h.ix = Object.fromEntries(h.bones.map((b, i) => [b[0], i])); return h;
})();

/* ---- the clock: one loop for all of them ---- */
const all = new Set(); let slow = 0, cost = 0; let raf = 0, last = 0, px = null, py = null;
const BEAT = 1000 / 12; let beat = 0;
function loop(t) { raf = 0; const dt = Math.min(.12, (t - last) / 1000 || BEAT / 1000); last = t; beat++; let on = 0; for (const c of all) if (c._on()) { on = 1; c._step(dt); } if (on) wake(); }
const wake = () => { if (!raf && !document.hidden) raf = setTimeout(() => requestAnimationFrame(loop), Math.max(0, BEAT - 9 - (performance.now() - last))); };
let wired; function wire() {
  if (wired) return; wired = 1;
  addEventListener('pointermove', e => { px = e.clientX; py = e.clientY; }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { px = py = null; });
  addEventListener('pointerup', e => { if (e.pointerType != 'mouse') setTimeout(() => { px = py = null; }, 1600); }, { passive: true });
  document.addEventListener('visibilitychange', () => { last = performance.now() - BEAT; wake(); });
}

export function Critter(el, opt = {}) {
  if (typeof el == 'string') el = document.querySelector(el); el._critter?.destroy();
  const pic = el.tagName == 'IMG', who = opt.who || el.dataset.critter, C = CAST[who]; if (!C) throw Error('No critter called ' + who);
  let M, cv, ctx, seen = false, gone, live, box, W = 0, H = 0, frame, name = opt.pose || el.dataset.pose || 'idle', back, t = rnd(0, 20), nextBlink = rnd(1, 3), shut = 0, act, pokes = 0, lastPoke = 0, held = opt.auto === false, twitch = rnd(2, 6), glance = [0, 0], nextGlance = 3;
  const yaw0 = (opt.yaw ?? C.yaw) * (opt.flip ? -1 : 1), fl = opt.flip ? -1 : 1, spr = {}, S = (k, to, dt, s = 120, d = 14) => { const q = spr[k] ||= [to, 0]; for (let n = Math.ceil(dt / .009), h = dt / (n || 1); n > 0; n--) { q[1] += ((to - q[0]) * s - q[1] * d) * h; q[0] += q[1] * h; } return q[0]; }, kick = (k, v) => { (spr[k] ||= [0, 0])[1] += v; };
  const pose = () => C.poses[name] || C.poses.idle;
  const io = new IntersectionObserver(es => { seen = es.at(-1).isIntersecting; if (seen) { build(); wake(); } }, { rootMargin: '120px' }), ro = new ResizeObserver(() => { box = null; if (live) size(); });
  function size() {
    if (!el.offsetWidth || !M) return; const pad = opt.pad ?? .22, cut = opt.cut || 1 + pad, d = opt.dpr || Math.min(devicePixelRatio || 1, 2), bw = el.offsetWidth, bh = el.offsetHeight;
    const cw = bw * (1 + pad * 2), ch = bh * (pad + cut), k = Math.min(d, (opt.max || 2800) / Math.max(cw, ch)); W = cv.width = Math.round(cw * k); H = cv.height = Math.round(ch * k);
    if (pic) stand(1); else cv.style.cssText = `position:absolute;left:${-pad * 100}%;top:${-pad * 100}%;width:${(1 + pad * 2) * 100}%;height:${(pad + cut) * 100}%;pointer-events:none;max-width:none`;
    /* stand exactly where the still stood: fit the resting shape to the box, feet on its floor */
    const sc = shape();
    const u = Math.min(bw / (sc[2] - sc[0]), bh / (sc[3] - sc[1])), fx = 2 * u / cw, fy = 2 * u / ch; frame = [fx, fy, -(sc[0] + sc[2]) / 2 * fx, 1 - 2 * (1 + pad) / (pad + cut) - sc[1] * fy];
    if (still() || held) draw(0);
  }
  function shape() { const V = view(yaw0), sc = [1e9, 1e9, -1e9, -1e9]; for (const p of posed(pose())) { const q = put(V, ...p), w = 1 - q[2] * .085, x = q[0] / w, y = q[1] / w; sc[0] = Math.min(sc[0], x); sc[1] = Math.min(sc[1], y); sc[2] = Math.max(sc[2], x); sc[3] = Math.max(sc[3], y); } return sc; }
  /* beside a picture: same place, same size, same turn, whatever the page does to it */
  let was = ''; function stand(all) {
    const s = getComputedStyle(el), pad = opt.pad ?? .22, w = el.offsetWidth, h = el.offsetHeight, key = [el.offsetLeft, el.offsetTop, w, h, s.transform, s.translate, s.rotate, s.scale].join(); if (key == was && !all) return; was = key;
    const o = s.transformOrigin.split(' ').map(parseFloat);
    cv.style.cssText = `position:absolute;box-sizing:border-box;margin:0;padding:0;border:0;max-width:none;max-height:none;min-width:0;min-height:0;pointer-events:none;inset:auto;left:${el.offsetLeft - pad * w}px;top:${el.offsetTop - pad * h}px;width:${w * (1 + pad * 2)}px;height:${h * (1 + pad * 2)}px;z-index:${s.zIndex};transform:${s.transform};translate:${s.translate};rotate:${s.rotate};scale:${s.scale};transform-origin:${o[0] + pad * w}px ${o[1] + pad * h}px`;
    mirror = /^matrix\(-/.test(s.transform) || s.scale.startsWith('-') ? -1 : 1;
  }
  let mirror = 1; const hide = on => (pic ? [el] : [...el.querySelectorAll('img')]).forEach(i => on ? i.style.setProperty('opacity', '0', 'important') : i.style.removeProperty('opacity'));
  /* where a pose really puts the clay: for fitting it to its picture, and for keeping its feet on the floor */
  function posed(P, flat) {
    if (!flat) { const l = lift(P); return posed(P, 1).map(q => [q[0], q[1] + l, q[2]]); }
    const b = []; for (const [n, at, up] of M.bones) { const q = P.b?.[n] || C.b?.[n] || [0, 0, 0], m = about(at, turn(q[0] * R, q[1] * fl * R, q[2] * fl * R), P.o?.[n] || [0, 0, 0]); b.push(up < 0 ? m : mul(b[up], m)); }
    return M.pts.map(p => { const o = [0, 0, 0]; let s = 0; for (let k = 3; k < p.length; k += 2) { const q = put(b[p[k]], p[0], p[1], p[2]), w = p[k + 1]; s += w; o[0] += q[0] * w; o[1] += q[1] * w; o[2] += q[2] * w; } return o.map(v => v / s); });
  }
  const lifts = new Map(), lift = P => { if (!lifts.has(P)) { let y = 9; for (const q of posed(P, 1)) y = Math.min(y, q[1]); lifts.set(P, Math.abs(y) < .03 ? 0 : -y); } return lifts.get(P); };
  const view = y => mul(turn(C.tilt * R, 0, 0), turn(0, y * R, 0));
  async function build() {
    if (M || gone || build.on) return; build.on = 1; if (!gpu()) return;
    try { M = await load(who); } catch (e) { console.warn('critter', e.message); return; } if (gone) return;
    cv = document.createElement('canvas'); cv.setAttribute('aria-hidden', 'true'); ctx = cv.getContext('2d'); if (!pic && getComputedStyle(el).position == 'static') el.style.position = 'relative'; cv.className = 'critter-live';
    live = true; size(); draw(0); if (dead) { live = false; return; } pic ? el.after(cv) : el.append(cv); el.classList.add('is-live'); hide(1); el.dispatchEvent(new CustomEvent('critter', { detail: api, bubbles: true })); wake();
  }
  let boil = [0, 0, 0]; function draw(dt) {
    if (!frame || dead) return; if (pic && dt) stand(); const { gl } = G, P = act?.pose ? C.poses[act.pose] || pose() : pose(), calm = still(); t += dt; const snap = !dt;
    if (snap) for (const k in spr) delete spr[k];
    /* where to look */
    let lx = 0, ly = 0, aim = 0; if (px != null && !calm && opt.look !== false) { box ||= el.getBoundingClientRect(); const cx = box.left + box.width * .5, cy = box.top + box.height * .32; lx = clamp((px - cx) / (box.width * .9 + 160), -1, 1) * mirror; ly = clamp((cy - py) / (box.height * .9 + 160), -1, 1); aim = 1; }
    if (api.gaze) { [lx, ly] = api.gaze; aim = 1; }
    if (!aim && !calm) { nextGlance -= dt; if (nextGlance < 0) { nextGlance = rnd(1.8, 5); glance = Math.random() < .45 ? [0, 0] : [rnd(-.5, .5), rnd(-.3, .3)]; } }
    const asleep = P.arc && !act; if (asleep) aim = 0;
    /* nodding off, breathing, beats of an act */
    const br = Math.sin(t * (C.sleeper || asleep ? 1.25 : 1.9)), a = act ? act.t / act.d : 0; if (act) { act.t += dt; if (act.t >= act.d) { const f = act.then; act = null; f?.(); } }
    const hop = act?.hop ? Math.max(0, Math.sin(clamp((act.t - .09) / .42, 0, 1) * Math.PI)) * act.hop : 0, sq = S('sq', act && act.t < .09 ? -.1 : 0, dt, 420, 15);
    const bones = [], turns = { ...C.b, ...P.b }, spin = act?.spin ? act.spin * (1 - (1 - clamp(act.t / act.d, 0, 1)) ** 3) : 0;
    for (const [n, at, up] of M.bones) {
      const q = turns[n] || [0, 0, 0], o = [...(P.o?.[n] || [0, 0, 0])]; let [x, y, z] = [q[0], q[1] * fl, q[2] * fl], sx = 1, sy = 1;
      if (n == 'head') { x += -ly * C.lean * .55 * aim - glance[1] * 8 * !aim; y += far(lx * C.lean * 1.5 * aim + glance[0] * 14 * !aim); z += -lx * 4 * aim; if (act?.shake) z += Math.sin(act.t * 34) * 9 * (1 - a); if (act?.nod) x += Math.sin(act.t * 15) * 11 * (1 - a); }
      if (n == 'neck') { y += far(lx * C.lean * .3 * aim) * .5; x += -ly * 4 * aim; if (act?.peck) x += Math.max(0, Math.sin(act.t * 11)) * 44 * (a < .85); }
      if (n == 'chest' || (n == 'body' && !M.ix.chest)) { sx = 1 + br * .007; sy = 1 - br * .005; }
      if (C.sleeper && n == 'body') { sx = 1 + br * .02; sy = 1 + br * .03; }
      const ti = C.tail.indexOf(n); if (ti >= 0 && !calm && opt.auto !== false) { const g = act?.wag || 1; if (who == 'dog') y += Math.sin(t * C.wagS * (g > 1 ? 2.6 : 1) - ti * .7) * C.wag * (g > 1 ? 2.2 : 1) * (P.lid < .1 ? .2 : 1); else { x += Math.sin(t * C.wagS - ti * .75) * C.wag * .5 * g; z += Math.sin(t * C.wagS * .7 - ti * .8 + 1) * C.wag * g; } }
      const ei = C.ears.indexOf(n); if (ei >= 0) { twitch -= dt / 2; if (twitch < 0 && !calm) { twitch = rnd(2, 7); kick(n + 'x', rnd(-1, 1) > 0 ? 260 : -260); } }
      const w = ei >= 0 ? [170, 9] : ti >= 0 ? [60, 9] : n.startsWith('leg') ? [220, 22] : [70, 13];
      x = S(n + 'x', x, dt, ...w); y = S(n + 'y', y, dt, ...w); z = S(n + 'z', z, dt, ...w);
      for (let k = 0; k < 3; k++) if (o[k] || spr[n + 'o' + k]) o[k] = S(n + 'o' + k, o[k], dt, 90, 15);
      if (n == 'root') { o[1] += S('y', (P.y || 0) + lift(P), dt, 200, 24) + hop; sx = 1 - sq * .6; sy = 1 + sq; y += spin; }
      let m = turn(x * R, y * R, z * R); if (sx != 1 || sy != 1) m = mul(m, scale(sx, sy, sx)); m = about(at, m, o); if (n == 'root' && sy != 1) m = about([0, 0, 0], mul(turn(x * R, y * R, z * R), scale(sx, sy, sx)), o);
      bones.push(up < 0 ? m : mul(bones[up], m));
    }
    /* lids */
    nextBlink -= dt; if (nextBlink < 0 && !calm && !asleep) { nextBlink = Math.random() < .2 ? .22 : rnd(1.6, 5.5); shut = .15; } shut = Math.max(0, shut - dt);
    const lid = S('lid', shut > 0 ? -1.02 : api.lid ?? P.lid + (aim ? ly * .16 : 0), dt, shut > 0 ? 1500 : 420, shut > 0 ? 70 : 36), brow = S('brow', P.brow || 0, dt), pup = S('pup', P.pup || .45, dt, 300, 18), arc = P.arc && !shut ? 1 : 0;
    const m = .9 - pup, ex = S('ex', aim ? lx * .56 : P.eye[0] * fl + glance[0] * .3, dt, 260, 26), ey = S('ey', aim ? ly * .5 - .05 : P.eye[1] + glance[1] * .3, dt, 260, 26);
    /* paint */
    const g = G; if (g.w < W || g.h < H) { g.cv.width = g.w = Math.max(g.w, W); g.cv.height = g.h = Math.max(g.h, H); }
    gl.viewport(0, g.h - H, W, H); gl.scissor(0, g.h - H, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    if (dt && !calm && beat % (act ? 1 : 3) == 0) boil = [rnd(0, 1), rnd(0, 1), rnd(0, 1)];
    const V = view(yaw0 + (opt.follow ? S('yaw', lx * 10 * aim, dt, 40, 11) : 0)), use = q => { gl.useProgram(q.p); gl.uniformMatrix3x4fv(q.u.V, false, V); gl.uniform4fv(q.u.F, frame); gl.uniform3fv(q.u.Z, boil); return q.u; };
    let u = use(g.body); gl.uniform3fv(u.A, M.min); gl.uniform3fv(u.S, M.size); gl.uniformMatrix3x4fv(u.B, false, bones.flat()); gl.bindVertexArray(M.vao); gl.drawElements(gl.TRIANGLES, M.tris * 3, gl.UNSIGNED_SHORT, 0);
    u = use(g.eye); gl.bindVertexArray(g.dome);
    M.eyes.forEach((e, i) => { const d = i ? 1 : -1, wide = 1 + Math.max(0, spr.lid[0] - .7) * .25, E = mul(bones[M.ix[e.bone]], (q => { q[3] = e.at[0]; q[7] = e.at[1]; q[11] = e.at[2]; return q; })(mul(turn(-e.turn[1] * R, e.turn[0] * R, 0), scale(e.r[0] * wide, e.r[1] * wide, e.r[2]))));
      gl.uniformMatrix3x4fv(u.E, false, E); gl.uniform1f(u.J, i * .37 + .11);
      /* a bird's eyes sit on the sides, so left and right swap for the far one */
      const X = C.bird && d > 0 ? -ex : ex, l = Math.hypot(X, ey) || 1, k = Math.min(1, m / l);
      gl.uniform4f(u.H, X * k, ey * k, pup, arc); gl.uniform4f(u.G, clamp(lid, -1, .985), brow * d * R, .13, 0); gl.drawElements(gl.TRIANGLES, g.domeN, gl.UNSIGNED_SHORT, 0);
      if (lid < .97) { gl.uniform4f(u.G, clamp(lid, -.995, .985), brow * d * R, .13, 1); gl.drawElements(gl.TRIANGLES, g.domeN, gl.UNSIGNED_SHORT, 0); } });
    gl.bindVertexArray(null); ctx.clearRect(0, 0, W, H); ctx.drawImage(g.cv, 0, 0, W, H, 0, 0, W, H);
  }
  /* it already stands half turned: plenty of room to look back at you, hardly any to look further away */
  const far = d => clamp(d, yaw0 > 0 ? -60 : -Math.max(3, 40 - Math.abs(yaw0)) * .6, yaw0 < 0 ? 60 : Math.max(3, 40 - Math.abs(yaw0)) * .6);
  const say = () => { const n = performance.now(); pokes = n - lastPoke < 1400 ? pokes + 1 : 1; lastPoke = n; };
  const api = { el, who, gaze: null, lid: null, get name() { return name; }, get live() { return !!live; }, get shape() { return M && shape(); }, get canvas() { return cv; }, fit() { size(); return api; }, poses: Object.keys(C.poses),
    pose(p) { if (C.poses[p]) name = p; if (live && (still() || held)) draw(0); return api; },
    look(x, y) { api.gaze = x == null ? null : [x, y]; return api; }, blink() { shut = .16; return api; },
    act(o) { act = { t: 0, d: .7, ...o }; wake(); return api; },
    /* it gets less patient the more you press */
    poke() { say(); if (still()) return api; const n = Math.min(pokes, 5); C.ears.forEach((e, i) => kick(e + 'z', i ? 300 : -300)); C.tail.forEach(e => kick(e + 'x', -160));
      if (n == 1) api.act({ pose: C.poses.peek ? 'peek' : 'wow', hop: C.sleeper ? 0 : .12, d: 1, wag: 2.4 });
      else if (n == 2) api.act({ pose: 'wow', hop: C.sleeper ? .08 : .26, d: .95, wag: 2.4 });
      else if (n == 3) api.act({ pose: C.sleeper ? 'wow' : 'shy', shake: 1, d: 1.1 });
      else if (n == 4) api.act({ pose: 'wow', hop: .5, spin: 360, d: .8 });
      else { api.act({ pose: C.poses.down ? 'down' : 'idle', d: 2.4 }); pokes = 0; } return api; },
    pause() { held = true; return api; }, play() { held = false; wake(); return api; }, draw: dt => { draw(dt || 0); return api; },
    destroy() { gone = true; all.delete(api); io.disconnect(); ro.disconnect(); cv?.remove(); el.classList.remove('is-live'); hide(0); delete el._critter; },
    _on: () => live && seen && !held && !still(), _step(dt) {
      /* no real graphics chip: the first few frames give it away, and the stills take over again */
      if (slow > 24) return draw(dt); const t = performance.now(); draw(dt); slow++; if (slow > 4) cost += performance.now() - t;
      if (slow == 24 && cost / 20 > 40 && !globalThis.SLOOSH_ANY_GPU) { dead = true; all.forEach(c => c._lost()); }
    }, _lost() { cv?.remove(); live = false; el.classList.remove('is-live'); hide(0); }, _dirty() { box = null; } };
  el._critter = api; all.add(api); wire(); io.observe(el); ro.observe(el); return api;
}
addEventListener('scroll', () => all.forEach(c => c._dirty()), { passive: true, capture: true }); addEventListener('resize', () => all.forEach(c => c._dirty()), { passive: true });
Critter.cast = CAST;
