/* Critter signs. One clay animal does something to a word. Stop motion: hard cuts, eight pictures a second, transform and opacity only.
   Sign(el, {scene:'nap', word:'Nap.'}) gives {play, stop, poke, still, destroy}. Set Sign.base (animals) and Sign.edge (cut edges) if files move.
   All places are in em from the start of the word, up is minus. feet.json says where each still touches the ground: w, h, foot y, foot x, half stance. */
const FEET={'dog-go2':[314,322,322,139,120],'cat-go2':[380,337,337,208,109],'bird-down':[293,297,297,140,48],'bird-go':[298,313,312,124,72],'bird-rest':[263,263,262,130,87],'bird-settle':[255,297,297,126,83],'bird-shy':[281,284,284,139,49],'bird-turn':[247,349,349,112,44],'bird-up':[232,334,334,148,54],'bird-wow':[260,349,349,179,26],bird:[257,349,349,136,48],'cat-down':[421,311,311,256,106],'cat-go':[383,334,334,211,109],'cat-rest':[362,225,225,176,167],'cat-settle':[351,373,373,182,115],'cat-shy':[368,357,357,232,110],'cat-turn':[234,362,362,98,98],'cat-up':[343,356,356,232,110],'cat-wow':[278,376,376,134,34],cat:[343,363,363,232,110],'chick-note':[288,480,480,124,123],chick:[260,349,349,178,28],'dog-down':[368,295,295,170,125],'dog-go':[342,321,321,167,166],'dog-rest':[350,246,246,216,122],'dog-settle':[325,331,331,222,70],'dog-shy':[338,328,328,156,126],'dog-turn':[319,337,337,170,126],'dog-up':[327,333,333,147,126],'dog-wow':[250,398,398,96,86],dog:[321,338,338,149,128],'fish-down':[335,234,233,220,102],'fish-go':[366,228,227,196,40],'fish-rest':[342,238,237,190,30],'fish-settle':[355,222,221,192,31],'fish-shy':[338,234,233,182,48],'fish-turn':[348,247,246,152,30],'fish-up':[331,251,250,133,97],'fish-wow':[332,252,252,124,98],fish:[336,241,241,177,31],hen:[352,331,331,172,122],lizard:[436,189,189,236,96],'mouse-down':[338,314,314,135,96],'mouse-go':[392,302,302,169,156],'mouse-rest':[287,304,304,135,111],'mouse-settle':[273,330,330,144,106],'mouse-shy':[310,301,301,147,106],'mouse-turn':[259,334,333,137,106],'mouse-up':[308,360,359,137,107],'mouse-wow':[320,342,342,192,96],mouse:[299,352,351,148,111],'squirrel-coin':[426,480,480,254,149],squirrel:[464,480,479,263,157]};
const BEAT=125,PX=128,GLYPH={};
const url=p=>new URL(p,import.meta.url).href;
const make=(tag,cls,html)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e};
const still=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const move=({x=0,y=0,r=0,sx=1,sy=1})=>`translate(${x.toFixed(3)}em,${y.toFixed(3)}em) rotate(${r}deg) scale(${sx},${sy})`;

/* the real outline of a letter: how high the ink is at every column, so feet land on it */
let pen;
function glyph(ch){
  if(GLYPH[ch])return GLYPH[ch];
  const n=PX*1.6|0,off=PX*.25|0,base=PX*1.1|0;
  pen=pen||Object.assign(make('canvas'),{width:n,height:n}).getContext('2d',{willReadFrequently:true});
  pen.font=`800 ${PX}px Outfit`;pen.clearRect(0,0,n,n);pen.fillText(ch,off,base);
  const d=pen.getImageData(0,0,n,n).data,top=[];
  let l=n,r=0;
  for(let x=0;x<n;x++){let y=0;while(y<n&&d[(y*n+x)*4+3]<128)y++;top[x]=y<n?(base-y)/PX:0;if(y<n){l=Math.min(l,x);r=x}}
  return GLYPH[ch]={at:x=>top[Math.round(x*PX+off)]||0,l:(l-off)/PX,r:(r+1-off)/PX,h:Math.max(...top)};
}

/* ---- scenes: room [up,left,right,down] around the word, k = em per pixel of the still, run and poke are little films. yield n = hold n pictures ---- */
const go=(a,b,t)=>a+(b-a)*t;
const S={
nap:{word:'Nap.',who:'cat',use:'rest down settle wow shy',k:.0025,room:[.6,0,0,0],
  sag(s,d,b=1){const a=s.L[1],z=s.L[Math.max(1,s.dot-1)];s.X=(a.x+a.l+z.x+z.r)/2;let y=0;
    s.each((i,m)=>{const q=Math.max(0,1-Math.abs(m-s.X)/.85);if(i<s.dot){const k=1-d*Math.sqrt(q);s.l(i,{sy:k,sx:1+(1-k)*.35});}});
    s.c(b?'rest':0,s.X,-.485*(1-d*.93)+.015)},
  still(s){s.flat();this.sag(s,.24)},
  *run(s){for(let k=0;k<3;k++){yield 5;s.c('rest',s.x,s.y,{sy:1.035});this.puff(s,.21);yield 4;this.puff(s,.24)}
    yield 6;s.flat();s.c('settle',s.X-.02,-.485);yield 6;s.c('down',s.X,-.485);yield 5;s.c('down',s.X,-.485,{f:1});yield 5;
    s.c('shy',s.X,-.66,{sy:1.05});yield 1;this.sag(s,.42);s.c('rest',s.x,s.y,{sy:.88,sx:1.05});s.l(s.dot,{y:-.2});yield 1;
    this.sag(s,.14);s.l(s.dot,{y:-.26});yield 1;this.sag(s,.28);s.l(s.dot,{y:-.1});yield 1;this.sag(s,.24);s.l(s.dot);yield 14},
  puff(s,d){const sy=s.o.sy;this.sag(s,d);if(d<.24)s.c('rest',s.x,s.y,{sy:1.035})},
  *poke(s,n){this.sag(s,.24);if(!n){s.c('shy',s.X,-.485);s.flat();yield 9;s.c('shy',s.X,-.485,{sy:.95});yield 2;this.sag(s,.36);yield 1;this.sag(s,.24);yield 8;return}
    s.each(i=>s.l(i,{sy:1.22,sx:.94}));s.c('wow',s.X,-.95,{sy:1.08});yield 1;s.flat();s.c('wow',s.X,-1.2);yield 2;s.c('wow',s.X,-.95,{f:1});yield 1;
    s.each(i=>s.l(i,{sy:.3,sx:1.12}));s.c('rest',s.X,-.15,{sy:.8,sx:1.08});yield 2;s.c('rest',s.X,-.15);yield 12;s.flat();this.sag(s,.1);yield 1;this.sag(s,.3);yield 1;this.sag(s,.24)}},

walk:{word:'Tiptoe.',who:'bird',use:'go down turn wow up',k:.0026,room:[.9,.1,.3,0],
  on(s,i,p,f,d=.16){s.flat();s.l(i,{sy:1-d,sx:1+d*.3});s.c(p,s.m(i)+(i==s.dot?.1:0),-s.h(i)*(1-d)+.01,{f})},
  still(s){this.on(s,2,'down')},
  *run(s,at=2,fast=0){const w=function*(a,b){const d=Math.sign(b-a),f=d<0;for(let i=a;i!=b;i+=d){const y=Math.min(s.y,-s.h(i+d));s.l(i,{sy:1.06});s.c('go',(s.m(i)+s.m(i+d))/2,y-.05,{f});yield 1;this.on(s,i+d,fast||i%2?'down':0,f);yield fast?1:2}}.bind(this);
    yield 5;yield*w(at,s.dot);this.on(s,s.dot,0,0,.45);yield 5;this.on(s,s.dot,'wow',0,.45);yield 7;this.on(s,s.dot,'turn',0,.45);yield 4;
    yield*w(s.dot,0);yield 3;this.on(s,0,0);yield 7;yield*w(0,2);yield 10},
  *poke(s,n){let i=s.near();s.c('wow',s.m(i),s.y-.2);s.l(i,{sy:1.12});yield 1;s.c('wow',s.m(i),s.y-.12);s.flat();yield 1;
    if(n)for(let k=0;k<s.n+3;k++){s.each(j=>{const q=Math.abs(j-k);s.l(j,{y:q==0?-.26:q==1?-.14:0})});s.c('wow',s.m(i),-s.h(i)-(i==k?.62:Math.abs(i-k)==1?.4:.01),{f:k%2});yield 1}
    this.on(s,i,'down',0,.34);yield 2;this.on(s,i,0,0,.1);yield 6;yield*this.run(s,i,1)}},

boing:{word:'Boing.',who:'bird',use:'down wow up settle',k:.0026,room:[.95,0,0,0],
  sit(s,d,p,o){s.d({y:d});s.c(p,s.m(s.i)+.01,-s.h(s.i)+d+.01,o)},
  still(s){this.sit(s,.03,'down')},
  *run(s){yield 8;this.sit(s,.05);yield 4;this.sit(s,.075,'down',{sy:.96});yield 3;this.sit(s,.085,'down',{sy:.9,sx:1.05});yield 5;yield*this.fly(s,[.42,.66,.74,.7,.46,.16])},
  *fly(s,ys){let k=0;s.l(s.i,{sy:1.08});for(const y of ys){s.each((i)=>{if(i!=s.i)s.l(i,{y:k==0?-.05:0,r:k<4?(i%2?3:-3)*(k%2?1:-1):0})});s.d({y:k==0?-.1:k==1?.03:0});s.c('wow',s.m(s.i)+.01,-s.h(s.i)-y,{f:k%2,sy:k?1:1.1});k++;yield y>.6?2:1}
    s.l(s.i,{sy:.88});this.sit(s,.09,'down',{sy:.84,sx:1.1});s.c('down',s.x,s.y+.08,{sy:.84,sx:1.1});yield 1;s.l(s.i);this.sit(s,0,0);yield 1;this.sit(s,.05,'settle');yield 7;this.sit(s,.03,'down');yield 10},
  *poke(s,n){this.sit(s,.09,'down',{sy:.82,sx:1.1});yield 2;yield*this.fly(s,n?[.6,1.4,3,3,3,3,3,1.5,.5]:[.4,.6,.5,.2])}},

chase:{word:'Fetch.',who:'dog',use:'go wow settle down shy',k:.0024,room:[.8,0,.92,0],
  still(s){s.flat();s.c('settle',s.L[s.dot].x+.86,0,{f:1})},
  *run(s,quick=0){const D=s.dot,x0=s.m(D),out=s.left-.5;if(!quick){yield 9;s.c('settle',s.x,0,{f:1,sy:.95});yield 1;s.c('settle',s.x,0,{f:1});yield 5}
    s.l(D,{y:-.12});s.c('wow',s.x-.04,-.06,{f:1});yield 1;s.l(D);s.c('wow',s.x,0,{f:1});yield 3;
    let i=D-1,k=0;const spots=[];for(;i>=0;i--)spots.push([s.m(i),-s.h(i),i]);spots.push([out,.3,-1]);
    const ball=j=>{const p=spots[j>>1];if(!p)return s.l(D,{x:-99});if(j%2)s.l(D,{x:p[0]-x0,y:p[1]});else{const q=spots[(j>>1)-1]||[x0,0];s.l(D,{x:(p[0]+q[0])/2-x0,y:Math.min(p[1],q[1])-.32})}};
    for(let j=0;j<spots.length*2+5;j++){ball(j);const e=j-5;s.each(q=>q<D&&s.l(q,{sy:spots[j>>1]&&j%2&&spots[j>>1][2]==q?.86:1}));
      if(e<0)s.c(e<-2?'wow':'down',s.x,0,{f:1,sy:e==-1?.9:1});else{const p=spots[e>>1]||[out-.6,-.2,-1];if(e%2){s.c('go',p[0],p[1]+.03,{f:1,sy:.96});if(p[2]>=0)s.l(p[2],{sy:.84})}else{const q=spots[(e>>1)-1]||[s.x,0];s.c('go',(p[0]+q[0])/2,Math.min(p[1],q[1])-.16,{f:1,r:4})}}yield 1}
    s.c('go',out-9,0);s.each(q=>q<D&&s.l(q));yield 7;
    for(const x of[1,.55,.25,.08,0]){s.l(D,{x:(s.right+.2-x0)*x});yield 1}yield 5;
    const home=s.L[D].x+.86;for(let t=0;t<4;t++){s.c('go',go(s.right+.4,home+.15,t/3),t%2?0:-.09,{f:1});yield 1}
    s.c('settle',home-.03,0,{f:1,sx:1.07,sy:.93});s.l(D,{x:-.05});yield 1;s.l(D);s.c('settle',home,0,{f:1});yield 16},
  *poke(s,n){yield*this.run(s,1);if(n)yield*this.run(s,1)}},

deep:{word:'Deep.',who:'fish',use:'go rest turn wow up down',k:.0023,room:[.1,.35,.1,.1],edged:1,
  z(s){s.each(i=>s.e(i,i%3?0:2))},swim(s,p,x,y,o){s.c(p,x,y,o)},
  still(s){this.z(s);const g=s.L[0];s.eye=[g.x+(g.l+g.r)/2-.165,-.365];s.c(0,...s.eye)},
  *run(s){const[x,y]=s.eye,step=.17;yield 12;s.c('rest');yield 1;s.c(0);yield 7;s.c('rest');yield 1;s.c(0);yield 1;s.c('rest');yield 1;s.c(0);yield 8;
    s.c('go',x-.04,y);yield 1;let k=0;for(let q=x;q<s.right+.6;q+=step){s.c(k%2?'go':0,q,y+Math.sin(k*.7)*.07,{r:Math.cos(k*.7)*5});k++;yield 1}
    yield 9;for(let q=s.left-.5;q<x-.1;q+=.11){s.c(k%2?'go':0,q,y+Math.sin(k*.7)*.04);k++;yield 1}s.c('go',x-.03,y);yield 1;s.c(0,x,y);yield 12},
  *poke(s,n){const[x,y]=s.eye;s.flat();s.c('wow',x,y);s.l(0,{y:-.05});yield 1;s.l(0);yield 5;
    if(!n){for(let q=x;q>s.left-.6;q-=.32){s.c('turn',q,y);yield 1}yield 8;for(let q=s.left-.5;q<x-.1;q+=.09){s.c(0,q,y);yield 1}s.c(0,x,y);yield 9;return}
    const w=s.W+.5-x;for(let t=0;t<=9;t++){const q=t/9;s.c(t<5?'up':'down',x+w*q,y-Math.sin(q*3.14)*1.05,{r:(q-.5)*60+(t<5?20:-20)});s.each(i=>{const m=(s.m(i)-x)/w-q;s.l(i,{y:Math.abs(m)<.14?.09:Math.abs(m+.2)<.12?-.05:0})});yield 1}
    s.flat();s.c('down',s.right+2,1);yield 9;for(let q=s.left-.5;q<x-.1;q+=.09){s.c(0,q,y);yield 1}s.c(0,x,y);yield 9}},

climb:{word:'Up.',who:'lizard',use:'',k:.0021,room:[.36,.72,0,0],
  wall(s,h,o){s.c(0,s.L[0].x+s.L[0].l+.015,-h,{r:-90,...o})},
  top(s,o){s.c(0,s.L[0].x+(s.L[0].l+s.L[0].r)/2+.06,-s.L[0].h+.02,o)},
  still(s){s.flat();this.top(s)},
  *run(s,down=0){const g=s.L[0],G=g.x+g.l;if(!down){yield 12;s.l(0,{sy:.95});this.top(s,{sy:.9,sx:1.04});yield 1;s.l(0);this.top(s);yield 9;this.top(s,{f:1});yield 7;
      s.l(0,{r:3});this.top(s,{f:1,r:5});yield 2;s.c('go',s.left-3,0);s.l(0);yield 7;for(let x=s.left-.5;x<G-.34;x+=.16){s.c(0,x,0,{sx:.93});yield 1;s.c(0,x+.08,0,{sx:1.06});yield 1}}
    s.c(0,G-.34,0);yield 5;
    this.wall(s,.27);yield 2;for(const h of[.32,.4,.46,.52]){this.wall(s,h,{sx:1.09});yield 1;this.wall(s,h+.02,{sx:.94});yield 2}yield 2;
    for(const h of[.46,.38,.3,.24]){this.wall(s,h,{r:-90+(h*50%2?2:-2)});yield 1}yield 7;
    for(const h of[.32,.42,.52,.6]){this.wall(s,h,{sx:1.1});yield 1;this.wall(s,h+.03,{sx:.93});yield 1}
    s.c(0,G+.08,-s.L[0].h-.02,{r:-42});s.l(0,{r:-2});yield 1;this.top(s,{sy:.86,sx:1.06});s.l(0,{sy:.94});yield 1;s.l(0);this.top(s);yield 16},
  *poke(s,n){const G=s.L[0].x+s.L[0].l;s.flat();if(!n){this.top(s);s.c(0,s.x,s.y-.16,{sy:1.1});s.l(0,{sy:1.05});yield 1;s.l(0,{sy:.92});this.top(s,{f:1,sy:.85});yield 1;s.l(0);this.top(s,{f:1});yield 10;return}
    s.c(0,G+.1,-1);yield 2;s.c(0,G-.2,-.95,{r:-70});yield 1;s.c(0,G-.4,-.7,{r:-140});yield 1;s.c(0,G-.42,-.34,{r:-180,sy:.85});yield 1;s.c(0,G-.42,-.42,{r:-172});yield 1;
    for(let k=0;k<5;k++){s.c(0,G-.42,-.39,{r:180+(k%2?4:-4)});yield 2}s.c(0,G-.42,-.39,{r:180});yield 8;s.c(0,G-.4,-.12,{sy:1.1});yield 1;s.c(0,G-.4,0);yield 6;yield*this.run(s,1)}},

zero:{word:'404.',who:'hen',use:'',k:.0021,room:[.66,0,0,0],prop:['0'],
  sit(s,o={},z={}){const i=Math.min(1,s.n-1);s.l(i,z);s.c(0,s.m(i)+(z.r||0)*.012,-s.h(i)*(z.sy||1)+(z.y||0)+.035,{r:(z.r||0)*-.6,...o})},
  still(s){s.flat();this.sit(s)},
  *run(s){yield 10;for(let k=0;k<4;k++){this.sit(s,{sy:.95,sx:1.04},{r:k%2?-4:4});yield 1;this.sit(s);yield 1}yield 9;this.sit(s,{f:1});yield 8;this.sit(s);yield 5;
    this.sit(s,{sy:1.03,sx:.98});yield 3;this.sit(s,{sy:.9,sx:1.06},{sy:.9,sx:1.06});yield 2;this.sit(s,{sy:.94,sx:1.03},{sy:.95,sx:1.03});yield 1;this.sit(s);yield 14},
  *poke(s,n){if(!n){for(let k=0;k<6;k++){const r=[9,-8,6,-5,3,-2][k];this.sit(s,{f:k%2},{r});yield 1}this.sit(s);yield 8;return}
    const i=Math.min(1,s.n-1),x=s.m(i),h=-s.h(i);this.sit(s,{sy:.84,sx:1.08},{sy:.88,sx:1.08});yield 3;
    for(const[y,e]of[[.2,0],[.3,0],[.3,0]]){s.l(i,{sy:1.05});s.c(0,x,h-y,{sy:1.06});s.p(0,{x,y:h-.0,sx:.32,sy:.32});yield 1}
    for(const[a,b,r]of[[.24,-.2,60],[.46,.0,140],[.66,-.2,220],[.86,.22,300],[1.02,.7,360]]){s.p(0,{x:x+a,y:h+b,r,sx:.32,sy:.32});if(a<.3)this.sit(s,{sy:.86,sx:1.07},{sy:.9,sx:1.06});else this.sit(s);yield 1}
    s.p(0);s.p(0,{o:0});this.sit(s);yield 4;s.c(0,s.x,s.y,{sy:1.04});yield 3;this.sit(s);yield 9}},

mine:{word:'Mine.',who:'squirrel',use:'coin',k:.0021,room:[.3,0,1.05,0],
  has(s,p,o){s.l(s.dot,{o:p?0:1});s.c(p?'coin':0,o&&o.x||s.L[s.dot].x+.6,o&&o.y||0,o)},
  still(s){this.has(s,1)},
  *run(s){yield 10;this.has(s,1,{f:1});yield 7;this.has(s,1);yield 5;for(let k=0;k<2;k++){this.has(s,1,{x:s.x+.03,y:-.05});yield 1;this.has(s,1,{x:s.x+.03});yield 3}yield 4;
    const X=s.L[s.dot].x+.7;this.has(s,0,{x:X});s.l(s.dot,{y:-.1});yield 1;s.l(s.dot);yield 9;s.c(0,X,0,{f:1});yield 7;s.c(0,X,0);yield 3;
    this.has(s,1,{sy:.88,sx:1.07});yield 1;this.has(s,1,{y:-.06});yield 1;this.has(s,1);yield 16},
  *poke(s,n){const x=s.x;this.has(s,1,{x,y:-.13,sy:1.05});yield 1;this.has(s,1,{x:x+.05,f:1,sy:.9,sx:1.05});yield 1;this.has(s,1,{x:x+.05,f:1});yield 8;
    if(n){for(let q=x+.05,k=0;q<s.right+.7;q+=.2,k++){this.has(s,1,{x:q,y:k%2?0:-.16,r:k%2?0:-6});yield 1}yield 10;const e=Math.max(s.right-.05,s.L[s.dot].x+.85);this.has(s,1,{x:e+.12,f:1});yield 8;this.has(s,1,{x:e+.6});yield 7;
      for(let q=e+.4,k=0;q>s.L[s.dot].x+.62;q-=.18,k++){this.has(s,1,{x:q,y:k%2?0:-.08,f:1});yield 1}}this.has(s,1);yield 8}},

open:{word:'Open.',who:'cat',use:'up turn rest wow down shy',k:.0026,room:[1.2,.25,.25,.24],door:'Closed.',
  sit(s,p,o){s.c(p,s.W*.62,-.93,o)},
  still(s){const c=/^c/i.test(s.word);s.all();this.sit(s,c?'rest':0)},
  *swing(s,a){for(const r of a){s.all({r});yield 1}s.all()},
  *run(s){if(/^c/i.test(s.word)){for(let k=0;k<4;k++){this.sit(s,'rest',{sy:1.035});yield 5;this.sit(s,'rest');yield 6}return}
    yield 9;this.sit(s,'turn');yield 7;this.sit(s,0);yield 5;this.sit(s,'down');yield 5;this.sit(s,'down',{sy:.93,sx:1.04});yield 1;this.sit(s,0);yield*this.swing(s,[1.6,2.4,1.4,-.4,-1.6,-1.2,0,.9,.5]);yield 12},
  *poke(s,n){const c=/^c/i.test(s.word);this.sit(s,'wow',{y:0});s.c('wow',s.x,-1.02);yield 2;
    const turns=n>1?[1,.5,.1,-.5,-1,-.5,.1,.6,1,.5,.1]:[1,.5,.1];for(const k of turns){s.all({sx:Math.abs(k)});s.blank(k<0);yield 1}s.blank(0);
    s.swap(c?'Open.':'Closed.');for(const k of[.1,.55,1]){s.all({sx:k});this.sit(s,c?'up':'shy');yield 1}
    yield*this.swing(s,[2,2.6,1,-1,-1.8,-.8,.6]);yield 5;if(!c){this.sit(s,'down');yield 3;this.sit(s,'rest',{sy:.86,sx:1.06});s.all({r:1.4});yield 1;s.all();this.sit(s,'rest')}else this.sit(s,0);yield 10}},

peek:{word:'Hello.',who:'eyes',room:[0,0,0,0],head:1,fh:32,at:27,fw:80,
  look(s,x=0,y=0,lid=0,up=0){s.face(lid>0?'shut':lid<0||Math.abs(x)<4&&y>=-6?'front':y<-6?'up':'side',x<-10,up,[x/14,-y/12],lid)},
  still(s){this.look(s,-7,-5)},
  *run(s){yield 10;this.look(s,12,2);yield 9;this.look(s,12,2,1);yield 1;this.look(s,0,6);yield 8;this.look(s,-14,2);yield 8;this.look(s,-7,-5,1);yield 1;this.look(s,-7,-5);yield 3;this.look(s,-7,-5,1);yield 1;this.look(s,-7,-5);yield 14;
    this.look(s,0,8,0,18);yield 1;this.look(s,0,8,0,46);yield 1;this.look(s,0,8,0,110);yield 12;this.look(s,12,-8,0,76);yield 6;this.look(s,-14,-8,0,76);yield 5;this.look(s,-7,-5,0,30);yield 1;this.look(s,-7,-5,0,-5);yield 1;this.look(s,-7,-5);yield 12},
  *poke(s,n){this.look(s,0,-4,-1,n?-9:-4);if(n)s.each(i=>s.l(i,{y:-.12*(1+i%2),r:i%2?7:-7}));yield 2;s.flat();this.look(s,0,-4,-1);yield 6;
    if(n){for(let k=0;k<6;k++){this.look(s,[14,0,-14,0,14,0][k],[0,12,0,-12,0,0][k],-1);yield 1}this.look(s,0,0,-1,110);yield 9;this.look(s,0,-10,0,74);yield 9}this.look(s,0,0,1);yield 1;this.look(s,-7,-5);yield 10}},

tumble:{word:'Oops.',who:'cat',use:'go turn shy wow settle',k:.0026,room:[.74,.05,.05,.2],
  mess(s,i,q=1){const a=[[.05,.1,-16],[-.04,.2,11],[-.02,.1,-9],[.02,.18,14]][i%4];s.l(i,{x:a[0]*q,y:a[1]*q,r:a[2]*q})},
  still(s){s.each(i=>i<s.dot-1&&this.mess(s,i));s.l(s.dot-1);s.l(s.dot);s.c('turn',s.m(s.dot-1)-.02,-s.h(s.dot-1)+.01)},
  *run(s){const z=s.dot-1,e=s.m(z);yield 12;s.c('shy',e,s.y);yield 6;for(let i=0;i<z;i++){this.mess(s,i,.4);yield 1;s.l(i,{y:-.03});yield 1;s.l(i);yield 1}yield 3;
    s.c('go',e+.4,-.5);yield 1;for(let q=e+.95;q<s.right+.6;q+=.32){s.c('go',q,0);yield 1}s.c('go',s.right+9,0);yield 6;
    let k=0;const h=x=>-s.ridge(x,.28);
    for(let q=s.left-.5;q<e-.05;q+=.13){const on=q>-.38;s.c('go',q,(on?h(q):0)-(k%2?.035:0),{r:k%2?-1.5:1});k++;s.each(i=>{if(i>=z)return;const t=(q-.34-s.m(i))/.13;if(t>4)this.mess(s,i);else if(t>3)this.mess(s,i,.85);else if(t>2)this.mess(s,i,1.12);else if(t>1)this.mess(s,i,.6);else if(t>0)this.mess(s,i,.25)});yield 1}
    s.c(0,e-.02,-s.h(z)+.01);yield 5;this.still(s);yield 2;s.l(s.dot,{r:0,y:.06});yield 14},
  *poke(s,n){const z=s.dot-1;this.still(s);s.c('wow',s.x,s.y-.16);yield 1;s.c('wow',s.x,s.y+.16);yield 4;if(n){for(let k=0;k<6;k++){s.each(i=>i<z&&s.l(i,{y:k<4?-.1*((i+k)%2):0,r:[-20,17,-14,18][(i+k)%4]*(1-k/6)}));yield 1}s.flat();s.l(z,{r:90,x:-.05,y:.02});s.c('wow',s.x,s.y+.1,{r:8});yield 1;s.c('shy',s.x,-.36);yield 8;s.l(z);s.c('shy',s.x,-s.h(z)+.01);yield 3}
    s.c('shy',s.x,s.y);yield 5;this.still(s);yield 8}},

look:{word:'Looking.',who:'dog',use:'down go up turn shy',k:.0024,room:[.8,.1,.1,0],
  go(s,i,p,o={}){const x=s.m(i)+(o.f?.24:-.24);s.c(p,x,-s.ridge(x,.36)+.01-(o.y||0),o)},
  still(s){s.flat();const i=Math.max(0,s.word.indexOf('o'));s.l(i+1,{y:-.13,r:9});this.go(s,i,'down')},
  *run(s){const a=Math.max(0,s.word.indexOf('o')),n=s.dot-1;yield 3;const lift=function*(i,f){const q=i+(f?-1:1);s.l(q,{y:-.08,r:f?-5:5});yield 1;s.l(q,{y:-.13,r:f?-9:9});yield 6;s.l(q);yield 1}.bind(this);
    s.flat();yield 4;for(let i=a+1;i<n;i++){this.go(s,i,'go',{y:.04});yield 1;this.go(s,i,'down');yield 2;if(i%2){yield*lift(i);yield 2}}
    this.go(s,n,'up');yield 7;this.go(s,n,0);yield 3;for(let i=n-1;i>=a;i--){this.go(s,i,'go',{y:.04,f:1});yield 1;this.go(s,i,'down',{f:1});yield 2;if(i==2){yield*lift(i,1)}}
    this.go(s,a,'turn');yield 5;this.go(s,a,'down');yield 2;this.still(s);yield 6},
  *poke(s,n){s.flat();const x=s.x,y=s.y;s.c('up',x,y-.14);yield 1;s.c('up',x,y);yield 5;if(n)for(let k=0;k<3;k++){s.c(0,x,y,{f:1});yield 1;s.c(0,x,y);yield 1}}},

make:{word:'Making it.',who:'mouse',use:'down wow settle go',k:.0025,room:[.98,.05,.35,0],
  h:(s,i)=>s.ridge(s.m(i),.13),m:(s,i)=>s.m(i)+(i==s.dot?.22:0),
  up:i=>-.09-.05*((i*3)%4),
  still(s){this.r=this.r||0;const k=s.ink[3]??1;s.ink.forEach((i,j)=>s.l(i,{y:j<k?0:j==k?.02:this.up(i),sy:j==k?.84:1,sx:j==k?1.06:1}));s.c('down',this.m(s,s.ink[k]),-this.h(s,s.ink[k])*.84+.02)},
  *run(s,from=4){for(let j=from;j<s.ink.length;j++){const i=s.ink[j],p=s.ink[j-1],y=-this.h(s,i)+this.up(i);if(p!=null)s.l(p,{sy:1.05});s.c('go',(s.x+this.m(s,i))/2,Math.min(s.y,y)-.13);yield 1;s.c('wow',this.m(s,i),y-.05,{sy:1.05});if(p!=null)s.l(p);yield 1;
      s.l(i,{y:.02,sy:.8,sx:1.08});s.c('down',this.m(s,i),-this.h(s,i)*.8+.03,{sy:.88,sx:1.06});yield 1;s.l(i,{});s.c(0,this.m(s,i),-this.h(s,i)+.01);yield 1}
    s.c('settle',s.x,s.y);yield 9;for(const j of s.ink){s.l(j,{y:this.up(j)-.03})}s.c('wow',s.x,s.y+this.up(s.ink.at(-1))-.12);yield 1;for(const j of s.ink)s.l(j,{y:this.up(j)});s.c('wow',s.x,-this.h(s,s.ink.at(-1))+this.up(s.ink.at(-1)));yield 6;
    const a=s.ink.at(-1);for(let j=s.ink.length-2;j>=0;j--){const i=s.ink[j];s.c('go',this.m(s,i),-this.h(s,i)+this.up(i)+.01,{f:1});yield 1}s.c(0,s.x,s.y);yield 3;s.x-=.3;yield*this.run2(s)},
  *run2(s){for(let j=0;j<4&&j<s.ink.length;j++){const i=s.ink[j];s.c('wow',this.m(s,i),-this.h(s,i)+this.up(i)-.12);yield 1;s.l(i,{y:.02,sy:.8,sx:1.08});s.c('down',this.m(s,i),-this.h(s,i)*.8+.03,{sy:.88,sx:1.06});yield 1;s.l(i);s.c(0,this.m(s,i),-this.h(s,i)+.01);yield 1}this.still(s);yield 1},
  *poke(s,n){s.c('wow',s.x,s.y-.16);yield 1;s.c('wow',s.x,s.y+.16);yield 4;for(let k=0;k<(n?2:1);k++){for(let j=0;j<=s.ink.length;j++){s.ink.forEach((i,q)=>s.l(i,{y:q==j?-.2:q==j-1?-.1:0}));s.c('wow',s.x,s.y);yield 1}}s.c(0,s.x,s.y);yield 2;this.still(s)}},

nearly:{word:'Nearly.',who:'cat',use:'up turn down wow shy',k:.0028,room:[.42,0,1,0],
  drop(s,y){s.l(s.dot,{y:-y});s.c(y>.55?'up':y>.24?'turn':'down',s.L[s.dot].x+.86,0,{f:y>.55||y<=.24})},
  still(s){this.drop(s,.13)},
  *run(s){yield 8;this.drop(s,.11);yield 6;this.drop(s,.1);s.c('down',s.x,0,{f:1,sy:.96,sx:1.03});yield 9;this.drop(s,.09);yield 10;
    this.drop(s,.5);s.c('wow',s.x+.02,-.08,{f:1});yield 1;this.drop(s,.86);s.c('wow',s.x+.02,0,{f:1});yield 5;this.drop(s,.86);yield 7;
    for(const[y,t]of[[.8,2],[.7,2],[.58,2],[.46,3],[.36,3],[.27,4],[.2,5],[.16,6]]){this.drop(s,y);yield t}this.drop(s,.13);yield 6},
  *poke(s,n){const x=s.L[s.dot].x+.86;s.c('shy',x-.05,0,{f:1});s.l(s.dot,{sy:.7,sx:1.2});yield 1;s.l(s.dot);yield 6;s.c('wow',x,0,{f:1});for(const y of n?[.3,.7,1.2,2,3,3,3,3,3,1.2,.4]:[.2,.42,.5,.42]){s.l(s.dot,{y:-y});if(y==3)s.c('up',x,0,{f:1});yield 1}
    if(n){s.l(s.dot,{sy:.6,sx:1.25});s.each(i=>i<s.dot&&s.l(i,{y:-.1}));yield 1;s.flat();s.c('turn',x,0);yield 9}this.drop(s,.13);yield 6}},

nothing:{word:'Nothing.',who:'mouse',use:'down shy turn wow settle rest',k:.0025,room:[0,0,.86,0],
  X:s=>s.L[s.dot].x+.72,
  still(s){s.flat();s.c('down',this.X(s),0,{f:1})},
  *run(s){const x=this.X(s),D=s.dot;yield 10;s.c('down',x-.03,0,{f:1,sy:.97});yield 2;s.c('down',x,0,{f:1});yield 5;s.c(0,x,0);yield 6;s.c('turn',x,0);yield 6;s.c('down',x-.05,0,{f:1});yield 2;
    s.l(D,{o:0});s.c('shy',x-.02,0,{f:1,sx:1.08});yield 2;for(let k=0;k<4;k++){s.c('shy',x-.02,0,{f:1,sx:k%2?1.09:1.05,sy:k%2?.96:1});yield 1}s.c('settle',x-.02,0,{sx:1.12});yield 12;
    s.c('settle',x-.02,0,{sx:1.16,sy:.94});yield 2;s.c('wow',x+.02,-.1);s.l(D,{y:-.34,x:.1});yield 1;s.c('wow',x+.02,0);s.l(D,{y:-.4,x:.02});yield 1;s.l(D,{y:-.16});yield 1;s.l(D,{sy:.8,sx:1.1});yield 1;s.l(D);yield 5;this.still(s);yield 12},
  *poke(s,n){const x=this.X(s);s.flat();s.c('wow',x,-.12);yield 1;s.c('wow',x,0);yield 6;if(n){for(let k=0;k<5;k++){s.l(s.dot,{y:k%2?0:-.18});s.c('wow',x,k%2?-.16:0,{f:k%2});yield 1}s.flat();s.c('rest',x,0);yield 10}this.still(s);yield 6}},

done:{word:'Done.',who:'mouse',use:'go settle wow rest turn',k:.0025,room:[0,0,.86,0],once:1,
  X:s=>s.L[s.dot].x+.72,
  still(s){s.flat();s.c('settle',this.X(s),0,{f:1})},
  *run(s){const D=s.dot,x0=s.m(D),far=s.right-x0+.3;s.l(D,{x:far});s.c('go',x0+far+.75,0,{f:1});yield 4;yield*this.push(s,far)},
  *push(s,far){const D=s.dot,x0=s.m(D),gap=.62;let k=0;for(let q=far;q>.05;q-=k%6==5?.02:.12){s.l(D,{x:q});s.c('go',x0+q+gap+(k%2?.03:0),0,{f:1,sx:k%2?.95:1.04,r:k%2?1.5:0});k++;yield k%6==0?4:1}
    s.l(D,{sx:.86});s.c('go',x0+gap,0,{f:1,sx:.94});for(let i=D-1;i>=-1;i--){s.each(j=>j<D&&s.l(j,{x:j==i?-.05:0,r:j==i?-3:0}));if(i==D-2){s.l(D)}yield 1}s.flat();yield 2;s.c(0,this.X(s),0);yield 5;this.still(s);yield 1},
  *poke(s,n){const D=s.dot,x=this.X(s);if(n%2){s.flat();s.c('wow',x-.1,-.3);yield 1;s.c('rest',s.m(D)+.1,-.13,{sy:.9});s.l(D,{sy:.75,sx:1.2});yield 1;s.l(D);s.c('rest',s.m(D)+.1,-.165);yield 18;s.c('wow',x,-.1);yield 1;this.still(s);return}
    const far=s.right-s.m(D)+.3;s.c('wow',x,-.12);s.l(D,{y:-.2,x:.1});yield 1;let k=0;for(let q=.3;q<far;q+=.3){s.l(D,{x:q,y:k++%2?0:-.16});s.c('wow',x,0,{f:q<.7});yield 1}s.c(0,x,0);yield 6;for(let q=x;q<s.right+.8;q+=.24){s.c('go',q,k++%2?0:-.05);yield 1}yield 5;yield*this.push(s,far)}},

broke:{word:'That broke.',who:'dog',use:'shy turn down wow settle',k:.0024,room:[.82,0,0,.1],
  bad(s,q=1){const i=s.dot-3;s.l(i,{y:.2*q,r:24*q,x:.02*q})},
  dog(s,p,o={}){const i=s.dot-2;s.c(p,(s.m(i)+s.m(i+1))/2+.02,-s.ridge((s.m(i)+s.m(i+1))/2+.02,.42)+.01-(o.y||0),o)},
  still(s){s.flat();this.bad(s);this.dog(s,'shy')},
  *run(s){yield 10;this.dog(s,'turn');yield 6;this.dog(s,'down',{f:1});yield 7;this.dog(s,'wow',{y:.1});yield 1;this.dog(s,'settle',{sy:.92});this.bad(s,-.35);s.each(i=>i>s.dot-3&&s.l(i,{sy:.94}));yield 1;s.flat();this.dog(s,0);yield 9;
    this.bad(s,.2);yield 2;s.flat();yield 6;this.bad(s,.5);this.dog(s,'down',{f:1});yield 1;this.bad(s,1.25);yield 1;this.bad(s,.85);yield 1;this.bad(s);yield 6;this.dog(s,'shy');yield 14},
  *poke(s,n){this.dog(s,'wow',{y:.14});yield 1;this.dog(s,'wow');yield 4;if(n){for(let k=1;k<7;k++){s.each((i)=>i<s.dot&&s.ink.includes(i)&&i!=s.dot-2&&i!=s.dot-1&&s.l(i,{y:k>i%3?.16+.05*(i%3):0,r:k>i%3?(i%2?14:-12):0}));yield 1}this.dog(s,'turn');yield 9}this.still(s);yield 6}}
};

/* a very big cat, looking over the edge: live in 3D, watching the pointer. Until it wakes, and where it can't, four pictures of the same clay */
const FACES=['side','front','up','shut'],HEAD=()=>FACES.map((f,i)=>`<img data-f="${f}" ${i?'data-':''}src="${Sign.peek}${f}.webp" width="1384" height="848" alt="" draggable="false">`).join('')+'<span class="sg-3d"></span>';

const seen=typeof IntersectionObserver=='function'?new IntersectionObserver(es=>es.forEach(e=>e.target._sign?._see(e.isIntersecting)),{threshold:.2}):null;
const near=typeof IntersectionObserver=='function'?new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting&&e.target._sign?._build()),{rootMargin:'400px'}):null;
let hooked;

export function Sign(el,opt={}){
  if(typeof el=='string')el=document.querySelector(el);
  el._sign?.destroy();
  const name=S[opt.scene||el.dataset.sign]?opt.scene||el.dataset.sign:'nap',Z=Object.create(S[name]);
  const upright=()=>el.clientHeight>el.clientWidth*1.02;
  let word=opt.word||el.dataset.word||Z.word;const tall=opt.tall||el.dataset.tall,auto=opt.auto!==false,quiet=opt.quiet;
  let clay,inside,set,wordEl,cat,imgs={},letters=[],props=[],board,head,built,film,timer,visible,step,wanted=auto,pokes=0,lost;
  const s={x:0,y:0,o:{},word,L:[],
    each(f){for(let i=0;i<s.n;i++)f(i,s.m(i))},
    g:i=>s.L[Math.max(0,Math.min(s.L.length-1,i))],m:i=>{const g=s.g(i);return g.x+(g.l+g.r)/2},h:i=>{const g=s.g(i);return glyph(g.c).at((g.l+g.r)/2)||g.h},
    top(x){let y=0;for(const g of s.L)if(!g.row&&x>=g.x&&x<g.x+g.w)y=glyph(g.c).at(x-g.x);return y},
    ridge(x,d){let y=0;for(let q=x-d;q<=x+d;q+=.03)y=Math.max(y,s.top(q));return y},
    near(){let b=0;s.each((i,m)=>{if(Math.abs(m-s.x)<Math.abs(s.m(b)-s.x))b=i});return b},
    l(i,o={}){const e=letters[i];if(!e)return;e.style.transform=move(o);e.style.opacity=o.o??1},
    e(i,z){if(letters[i])letters[i].style.zIndex=z},
    flat(){s.each(i=>s.l(i))},
    d(o){const e=letters[s.i]?.children[1];if(e)e.style.transform=move(o)},
    p(i,o){const e=props[i];if(!e)return;if(!o)return e.style.opacity=0;e.style.opacity=o.o??1;const g=glyph(e.textContent);e.style.transform=`translate(${-(g.l+g.r)/2}em,0) `+move(o)},
    all(o={}){set.style.transform=move(o)},
    blank(b){wordEl.style.opacity=b?0:1},
    c(p,x=s.x,y=s.y,o={}){if(p=='go'&&imgs[Z.who+'-go2']&&(step=!step))p='go2';const id=p?Z.who+'-'+p:Z.who;s.x=x;s.y=y;s.o=o;if(!cat)return;
      for(const k in imgs)imgs[k].forEach(e=>e.classList.toggle('on',k==id));
      cat.style.transform=move({x,y,r:o.r,sx:(o.f?-1:1)*(o.sx||1),sy:o.sy})},
    face(f,flip,y,gaze,lid=0){
      if(clay?.live){for(const i of head.children)i.classList.remove('on');clay.gaze=inside?null:gaze;clay.lid=lid>0?-1.02:null;clay.pose(lid<0?'wow':'idle');flip=0}
      else for(const i of head.children)i.classList.toggle('on',(clay?'side':f)==i.dataset.f);
      head.style.transform=`translateY(${y}%) scaleX(${flip?-1:1})`},
    swap(w){s.word=w;text(w);el.dispatchEvent(new CustomEvent('sign',{detail:w,bubbles:true}))}
  };
  function text(w){
    wordEl.textContent='';wordEl.append(Object.assign(make('span','sg-sr'),{textContent:w.replace(/\n/g,' ')}));
    letters=[];s.L=[];s.ink=[];s.i=-1;
    pen||glyph('.');pen.font=`800 ${PX}px Outfit`;
    let row=0,from=0;[...w].forEach((c,i)=>{if(c=='\n'){row++;from=i+1}const end=c=='\n',adv=end?0:pen.measureText(c).width/PX,x=end?0:pen.measureText(w.slice(from,i+1)).width/PX-adv-.035*(i-from),g=glyph(end?' ':c);pen.font=`800 ${PX}px Outfit`;
      s.L.push({c,x,row,w:adv,l:g.l,r:g.r,h:g.h});if(c.trim())s.ink.push(i);
      const e=make(end?'br':'span',end?'':'sg-l');e.setAttribute('aria-hidden','true');
      if(c=='i'&&name=='boing'){s.i=i;e.classList.add('is-i');e.append(Object.assign(make('span'),{textContent:c}),Object.assign(make('span'),{textContent:c}))}else if(!end)e.textContent=c;
      letters.push(e);wordEl.append(e)});
    s.n=letters.length;if(name=='boing'&&s.i<0)s.i=+el.dataset.at||0;const last=s.L[s.n-1];s.rows=row;s.W=Math.max(...s.L.map(g=>g.x+g.r));s.dot=/[.!?]$/.test(w)?s.n-1:s.n;
    if(s.dot==s.n){s.L.push({c:'.',x:last.x+last.w-.035,w:.3,l:.05,r:.25,h:.15})}
    letters.forEach((e,i)=>{const n=s.L[i+1];e.style.width=(i<s.n-1&&n.row==s.L[i].row&&n.c!='\n'?n.x-s.L[i].x:s.L[i].w)+'em'});
    if(Z.door)wordEl.style.left=(s.full-s.W)/2+'em';
  }
  async function build(){
    if(built)return;built=1;near?.unobserve(el);
    try{await document.fonts.load(`800 ${PX}px Outfit`,word)}catch(e){}
    if(lost)return;
    if(tall&&upright())word=s.word=tall;el.textContent='';el.classList.add('sg');el.classList.toggle('sg-edged',!!Z.edged);
    set=make('div','sg-set');wordEl=make('p','sg-word');if(opt.level){wordEl.setAttribute('role','heading');wordEl.ariaLevel=opt.level}
    if(Z.door){board=make('div','sg-board');set.append(board)}
    set.append(wordEl);el.append(set);
    if(Z.door){text(Z.door);s.full=Math.max(s.W,(text(word),s.W))}
    text(word);
    for(const c of Z.prop||[]){const e=make('span','sg-p',c);e.setAttribute('aria-hidden','true');wordEl.after(e);props.push(e)}
    const W=Z.door?s.full:s.W,R=Z.room,cap=Math.max(...s.L.map(g=>g.h)),desc=/[gjpqy,]/.test(word)?.2:0;
    const x0=-R[1],x1=W+R[2],y0=-cap-R[0],y1=Math.max(desc,R[3])+s.rows*.86;if(s.rows)wordEl.classList.add('is-rows');
    const v={cx:(x0+x1)/2,cy:(y0+y1)/2,w:x1-x0,h:y1-y0,cap:Z.k?Math.round(.96/Z.k):900,fw:Z.fw||86,fh:s.rows&&Z.head?52:Z.fh||80,at:s.rows&&Z.head?33:Z.at||50};
    for(const k in v)set.style.setProperty('--'+k,+v[k].toFixed(3));
    if(Z.door){s.W=W;Object.assign(board.style,{left:'-.27em',top:'-.95em',width:W+.54+'em',height:'1.22em'});set.style.transformOrigin=`${W/2}em -4em`}
    s.v=v;
    const tag=quiet?'span':'button',label=`Poke the ${Z.who=='eyes'?'cat':Z.who}`;
    const dress=e=>{if(quiet)e.setAttribute('aria-hidden','true');else{e.type='button';e.setAttribute('aria-label',label)}return e};
    if(Z.head){head=dress(make(tag,'sg-head',HEAD()));el.append(head);sculpt()}
    else{cat=dress(make(tag,'sg-a'));set.append(cat);
      const all=['',...(Z.use||'').split(' ').flatMap(p=>p=='go'&&FEET[Z.who+'-go2']?[p,'go2']:p||[])].map(p=>p?Z.who+'-'+p:Z.who);
      const jobs=all.map(id=>{const f=FEET[id],mid=Z.edged,add=(src,pad)=>{const i=make('img');i.alt='';i.draggable=false;i.decoding='async';i.width=f[0]+pad*2;i.height=f[1]+pad*2;
          Object.assign(i.style,{width:(f[0]+pad*2)*Z.k+'em',height:(f[1]+pad*2)*Z.k+'em',left:-((mid?f[0]/2:f[3])+pad)*Z.k+'em',top:-((mid?f[1]/2:f[2])+pad)*Z.k+'em'});i.src=src;cat.append(i);return i};
        imgs[id]=mid?[add(Sign.edge+id+'.webp',14)]:[];imgs[id].push(add(Sign.base+id+'.webp',0));return imgs[id].at(-1).decode().catch(()=>{})});
      Z.still(s);await Promise.all(jobs)}
    if(lost)return;Z.still(s);el.classList.add('is-ready');api.ready=true;
    el.addEventListener('click',onPress);
    built=2;if(wanted&&visible)start();
  }
  async function sculpt(){
    const flat=()=>{clay=null;head.querySelectorAll('[data-src]').forEach(i=>{i.src=i.dataset.src;i.removeAttribute('data-src')});if(built==2&&!film)Z.still(s)};
    if(still()||navigator.connection?.saveData)return flat();
    el.onpointerenter=()=>{inside=1;if(clay)clay.gaze=null};el.onpointerleave=()=>inside=0;
    try{const{Critter}=await import('../kit/critters3d/critters3d.js');if(lost)return;clay=Critter(head.lastChild,{who:'cat',pad:.12,cut:.6,max:2400})}catch(e){return flat()}
    head.lastChild.addEventListener('critter',()=>Z.still(s),{once:true});setTimeout(()=>{if(!lost&&clay&&!clay.live){clay.destroy();flat()}},9000)
  }
  /* sizes are read when a film starts or a press lands, never while it plays */
  const measure=()=>{const f=parseFloat(getComputedStyle(set).fontSize),w=el.clientWidth/f;s.left=s.v.cx-w/2;s.right=s.v.cx+w/2};
  function* reel(){do{yield*Z.run(s)}while(!Z.once)}
  const tick=()=>{const r=film.next();if(r.done){film=null;timer=0;return}timer=setTimeout(tick,BEAT*(r.value||1))};
  const roll=f=>{clearTimeout(timer);measure();film=f;tick()};
  const halt=()=>{clearTimeout(timer);timer=0};
  function start(){if(built!=2||still()||document.hidden)return;if(film){if(!timer)tick()}else if(!(Z.once&&api.played)){api.played=true;Z.still(s);roll(reel())}}
  const onPress=e=>{if(String(getSelection()))return;api.poke()};
  const api={el,scene:name,
    play(){wanted=true;if(!visible){build();return api}api.played=false;start();return api},
    stop(){wanted=false;halt();return api},
    still(){halt();film=null;if(built==2)Z.still(s);return api},
    poke(){if(built!=2)return api;const n=pokes++;
      if(still()){if(Z.door){s.swap(/^c/i.test(s.word)?'Open.':'Closed.');Z.still(s)}else if(cat)s.c(FEET[Z.who+'-wow']&&Z.use.includes('wow')?'wow':0,s.x,s.y,{f:n%2});else s.face(n%2?'side':'front',0,0);return api}
      roll(function*(){yield*Z.poke(s,n);if(Z.once||!wanted){Z.still(s);return}Z.still(s);yield 6;yield*reel()}());return api},
    destroy(){lost=1;halt();film=null;clay?.destroy();el.onpointerenter=el.onpointerleave=null;seen?.unobserve(el);near?.unobserve(el);el.removeEventListener('click',onPress);el.textContent=word.replace(/\n/g,' ');el.classList.remove('sg','sg-edged','is-ready');delete el._sign},
    _build:build,_see(v){visible=v;if(!v)halt();else if(built==2){if(wanted)start()}else build()},_wake(){if(document.hidden)halt();else if(visible&&wanted)start()},_live:()=>!!timer
  };
  el._sign=api;all.add(new WeakRef(api));
  if(!el.textContent.trim())el.textContent=word.replace(/\n/g,' ');
  if(!hooked){hooked=1;document.addEventListener('visibilitychange',()=>all.forEach(r=>r.deref()?._wake()??all.delete(r)))}
  if(near){near.observe(el);seen.observe(el)}else build();
  return api;
}
const all=new Set;
Sign.base=url('../kit/critters/');Sign.edge=url('edge/');Sign.peek=url('peek/');
Sign.scenes=Object.keys(S);Sign.words=Object.fromEntries(Object.entries(S).map(([k,v])=>[k,v.word]));
Sign.all=(root=document)=>[...root.querySelectorAll('[data-sign]')].map(e=>e._sign||Sign(e));
/* a waiting or empty state in one line: Sign.state(el,'looking') */
const STATES={looking:'look',making:'make',nearly:'nearly',nothing:'nothing',done:'done',broke:'broke',missing:'zero'};
Sign.state=(el,k,o)=>Sign(el,{scene:STATES[k]||k,quiet:k!='missing',...o});
Sign.feet=FEET;globalThis.Sign=Sign;
