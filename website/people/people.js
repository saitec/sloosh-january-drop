/* Two pages: render('#school') and render('#hire') give a <main> with .destroy(). Needs kit/core.css, ui/ui.css, signs.css, people.css.
   People.base is the folder this file lives in. Presses that a host may want: 'people:apply', 'people:ask' (detail = the form), 'people:open'. */
import {Sign} from './signs.js';
export const People={base:new URL('./',import.meta.url).href};
const BEAT=125,calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const I={eye:'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z|M12 9a3 3 0 100 6 3 3 0 000-6z',next:'M5 12h14|M13 6l6 6-6 6',down:'M12 5v14|M6 13l6 6 6-6',hand:'M20 21v-2a5 5 0 00-5-5H9a5 5 0 00-5 5v2|M12 3a4 4 0 100 8 4 4 0 000-8z',send:'M4 12l16-8-6 16-3-7z',again:'M4 12a8 8 0 102.5-5.8L4 8.5|M4 3.5v5h5',star:'M12 4l2 6 6 2-6 2-2 6-2-6-6-2 6-2z'};
const icon=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[k].split('|').map(d=>`<path d="${d}"/>`).join('')}</svg>`;
const btn=(k,t,a='',v='default')=>`<button type="button" data-slot="button" data-variant="${v}" data-size="lg" ${a}>${icon(k)}${t}</button>`;
const sign=(scene,word,o='')=>`<div data-sign="${scene}" data-word="${word}" ${o}></div>`;
const band=(ground,cls,html,a='')=>`<section class="pp-band ${cls}" data-theme="${ground}" ${a}>${html}</section>`;

/* ---------------- School ---------------- */
const ROUNDS=[
  ['idea','a jar of cream and a gingerbread man','One idea.','One picture hugs you. The other shouts six things at once.'],
  ['calm','a sapphire on stone','A light hand.','Turn everything up and nothing stands out. The stone was already blue.'],
  ['light','a burger held in two hands','Light.','Light makes you hungry. Grey makes you scroll.'],
  ['crop','a white backpack','The crop.','Show the whole bag, and we know what it is. Half a bag is a guess.'],
  ['prod','a woman with a bottle of serum','The thing you sell.','Both are nice portraits. Only one lets you see the bottle.'],
  ['moment','a bowl of ramen','The moment.','Noodles in the air. A second later, it is just soup.']
];
const ENDS=[['Still sleepy.','Good. That is what a school is for.'],['Half awake.','You feel it before you can say why. We teach the why.'],['Wide open.','You see it. Now learn to make it, ship it and count it.']];
const EYE='<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48" fill="#fff"/><g data-p><circle cx="50" cy="50" r="24" fill="#0A0A0A"/><circle cx="59" cy="41" r="7" fill="#fff"/></g><g data-top><path d="M-4-60H104V50Q50 62-4 50z" fill="var(--lid)"/></g><g data-low><path d="M-4 160H104V96Q50 108-4 96z" fill="var(--lid)"/></g></svg>';

function school(){return band('yellow','pp-hero',sign('boing','Train your eye.',`data-tall="Train${'\n'}your${'\n'}eye." data-level="1"`))
+band('dark','pp-say',`<h2 class="t-head">Sloosh School turns creatives into creative engineers.</h2>${btn('eye','Test your eye','data-go="test"')}`)
+band('light','pp-verbs',`<h2 class="pp-sr">What you learn</h2>`+[['boing','Pick.','Know what is good, and say why.'],['make','Make.','Make it with any agent. Yours, ours, next year’s.'],['chase','Ship.','Get it live inside a real brand.'],['mine','Count.','Know what it cost, and what it earned.']].map(([s,w,t])=>`<div class="pp-verb">${sign(s,w,'data-level="3"')}<p class="t-title">${t}</p></div>`).join(''))
+band('dark','pp-test',`<div class="pp-eyes" data-eyes>${EYE+EYE}</div><h2 class="t-head" data-q tabindex="-1">Which one would you ship?</h2><div class="pp-pair" data-pair></div><div class="pp-why"><p data-why aria-live="polite"><b class="t-title">Six pairs.</b><span class="t-body">Pick one each time. Go with your gut.</span></p><div data-act></div></div>`,'id="test"')
+band('light','pp-who',`<h2 class="t-shout">For people who notice.</h2><div class="pp-cols"><p class="t-title">You design, edit, write, shoot or direct.</p><p class="t-title">You move the logo two pixels, then move it back.</p><p class="t-title">You want to make more, and keep it good.</p></div>`)
+band('yellow','pp-how',`<h2 class="t-shout">One cohort at a time.</h2><ol class="pp-steps"><li><b class="t-head">Look.</b><span class="t-body">Take good work apart until you can say why it works.</span></li><li><b class="t-head">Build.</b><span class="t-body">Work on real briefs, with agents, next to each other.</span></li><li><b class="t-head">Go live.</b><span class="t-body">Finish with work a brand has really used.</span></li></ol>`)
+band('dark','pp-say pp-after',`<h2 class="t-shout">Then you go to work.</h2><p class="t-title">Inside great companies, as the person who makes AI pay for itself.</p>${btn('next','See where you’d work','data-route="#hire"','outline')}`)
+band('yellow','pp-end',sign('nearly','Nearly.','data-level="2"')+`<div class="pp-row"><p class="t-title" data-applied role="status">School is almost open. Get in line.</p>${btn('star','Apply to School','data-apply')}</div>`,'id="apply"')}

function eyes(box){
  const list=[...box.children].map(e=>({p:e.querySelector('[data-p]'),t:e.querySelector('[data-top]'),l:e.querySelector('[data-low]')}));let open=.4,x=0,y=10,timers=[];
  const put=(o=open)=>list.forEach(e=>{e.p.style.transform=`translate(${x}px,${y*Math.min(1,1.5-o)}px)`;e.t.style.transform=`translateY(${-o*56+6}px)`;e.l.style.transform=`translateY(${(1-o)*-14}px)`});
  const film=(steps)=>{timers.forEach(clearTimeout);timers=[];if(calm()){steps.at(-1)();return}steps.forEach((f,i)=>timers.push(setTimeout(f,i*BEAT)))};
  put();return{look(a,b){x=a;y=b;put()},set(o){open=o;put()},stop(){timers.forEach(clearTimeout)},
    yes(o){film([()=>put(0),()=>{open=1;put()},()=>put(),()=>put(),()=>put(),()=>put(0),()=>{open=o;put()}])},
    no(){const h=open;film([()=>put(.22),()=>{x=-16;put(.22)},()=>{x=16;put(.22)},()=>{x=-16;put(.22)},()=>{x=0;put(.22)},()=>put(.22),()=>put(h)])}}
}
function test(root){
  const $=q=>root.querySelector(q),box=$('#test'),pair=$('[data-pair]'),why=$('[data-why]'),act=$('[data-act]'),E=eyes($('[data-eyes]'));
  let n=0,good=0,done=false,order=ROUNDS.map(()=>Math.random()<.5);if(order.every(v=>v==order[0]))order[2]=!order[2];
  const tell=(a,b)=>{why.innerHTML=`<b class="t-title">${a}</b><span class="t-body">${b}</span>`};
  const src=(k,v)=>`${People.base}eye/${k}-${v}.webp`;
  function round(focus){
    const[k,alt]=ROUNDS[n],two=order[n]?['a','b']:['b','a'];done=false;act.innerHTML='';E.look(0,10);
    pair.innerHTML=two.map((v,i)=>`<button type="button" class="pp-pic" data-v="${v}" aria-label="${i?'Right':'Left'} picture: ${alt}"><img src="${src(k,v)}" width="640" height="800" alt="" draggable="false" ${n?'':'loading="lazy"'}></button>`).join('');
    if(focus)pair.firstChild.focus({preventScroll:true});
    if(ROUNDS[n+1]&&n)for(const v of'ab')new Image().src=src(ROUNDS[n+1][0],v);
  }
  function pick(b){
    if(done||!b)return;done=true;const right=b.dataset.v=='a',left=b==pair.firstChild;good+=right;
    [...pair.children].forEach(c=>{c.dataset.state=c.dataset.v=='a'?'ship':'skip';c.setAttribute('aria-pressed',c==b);c.setAttribute('aria-disabled','true')});
    E.look(left?-18:18,14);right?E.yes(.4+good*.1):E.no();
    const[,,a,t]=ROUNDS[n];tell((right?'Yes. ':'Not that one. ')+a,t);
    act.innerHTML=btn(n<5?'next':'eye',n<5?'Next pair':'See your eye','data-next');act.firstChild.focus({preventScroll:true});
  }
  function end(){
    const e=ENDS[good<3?0:good<5?1:2],o=.4+good*.1;box.classList.add('is-end');pair.innerHTML='';$('[data-q]').textContent=e[0];tell('',e[1]);E.look(0,0);
    act.innerHTML=btn('star','Apply to School','data-go="apply"');E.set(.1);const up=[.1,.1,.1,.24,.24,.1,o*.7,o*.7,o,o+.06,o];if(calm())E.set(o);else up.forEach((v,i)=>root._t.push(setTimeout(()=>E.set(v),i*BEAT)));
    $('[data-q]').focus({preventScroll:true});
  }
  box.addEventListener('click',e=>{const p=e.target.closest('.pp-pic');if(p)return pick(p);if(e.target.closest('[data-next]')){if(++n<ROUNDS.length)round(true);else end()}});
  box.addEventListener('keydown',e=>{if(e.key=='ArrowLeft'||e.key=='ArrowRight'){const b=pair.children[e.key=='ArrowLeft'?0:1];if(b){e.preventDefault();b.focus()}}});
  const peek=e=>{const p=e.target.closest?.('.pp-pic');if(p&&!done)E.look(p==pair.firstChild?-16:16,12)};box.addEventListener('pointerover',peek,{passive:true});box.addEventListener('focusin',peek);
  round();return()=>E.stop();
}

/* ---------------- Hire ---------------- */
const LANES=['Ads that sell','Product pages','Launch films','Stop paying'];
const SPEND=[['ad hooks',0],['size chart',1],['spare seat',3],['teaser',2],['ad test',0],['same again',3],['how to',1],['film cut',2],['old plan',3],['new ads',0],['pack shot',1],['trailer',2]];
function hire(){return band('yellow','pp-hero',sign('peek','Borrow our eyes.',`data-tall="Borrow${'\n'}our eyes." data-level="1"`))
+band('dark','pp-say',`<h2 class="t-head">A creative engineer from Sloosh School joins your team.</h2>${btn('hand','Ask for one','data-go="ask"')}`)
+band('light','pp-three',[['Run the workshops.','Your team learns by making real work.'],['Set up your whole AI stack.','The tools, the logins, the agents, your brand in all of them.'],['Make every token pay.','Each thing you spend on has a job. Or it goes.']].map(([a,b])=>`<div><h2 class="t-head">${a}</h2><p class="t-title">${b}</p></div>`).join(''))
+band('dark','pp-tokens',`<h2 class="t-shout">Every token earns its keep.</h2><div class="pp-why"><p data-tell role="status"><b class="t-title">This is AI spend with nobody watching.</b><span class="t-body">An example, to show the idea.</span></p><div data-bring>${btn('hand','Bring one in')}</div></div><div class="pp-fall" data-fall aria-hidden="true"><i class="pp-floor"></i><div class="pp-yard" data-theme="yellow"><div class="pp-run"><img data-dog alt="" width="100" height="100"></div><div class="pp-lanes">${LANES.map(l=>`<div><b>${l}</b><u></u></div>`).join('')}</div></div><div class="pp-bits"></div></div>`,'id="tokens"')
+`<section class="pp-both"><h2 class="pp-sr">Get the tool. Or get the people.</h2><div data-theme="light"><p class="t-shout">Get the tool.</p><p class="t-title">Sloosh. You make it.</p>${btn('eye','Open Sloosh','data-open','outline')}</div><div data-theme="yellow"><p class="t-shout">Or get the people.</p><p class="t-title">A creative engineer. Made with you.</p>${btn('hand','Ask for one','data-go="ask"')}</div><div data-theme="dark"><p class="t-head">Or both.</p><p class="t-title">They set it up in Sloosh. You keep it when they go.</p></div></section>`
+band('light','pp-ask',`<h2 class="t-shout">What needs fixing?</h2><form novalidate><div data-slot="field"><label data-slot="field-label" for="pp-n">Your name</label><input data-slot="input" id="pp-n" name="name" autocomplete="name" required></div><div data-slot="field"><label data-slot="field-label" for="pp-e">Work email</label><input data-slot="input" id="pp-e" name="email" type="email" autocomplete="email" required></div><div data-slot="field"><label data-slot="field-label" for="pp-f">What should we fix first?</label><textarea data-slot="textarea" id="pp-f" name="fix" rows="4" required></textarea></div><p class="t-body" data-sent role="status"></p><button type="submit" data-slot="button" data-variant="default" data-size="lg">${icon('send')}Ask for a creative engineer</button></form>`,'id="ask"')}

function tokens(root){
  const box=root.querySelector('[data-fall]'),bits=box.querySelector('.pp-bits'),yard=box.querySelector('.pp-yard'),dog=box.querySelector('[data-dog]'),lanes=[...box.querySelectorAll('.pp-lanes>div')],tell=root.querySelector('[data-tell]'),bring=root.querySelector('[data-bring]');
  let mode='waste',anims=[],timers=[],on=false,g;
  const pose=p=>{const id=p?'dog-'+p:'dog';dog.src=Sign.base+id+'.webp';dog.style.height=Sign.feet[id][1]/384*86+'%'};
  const stand=(x,y=0,f=0,q='')=>dog.style.transform=`translate(-50%) translate(${x}px,${y}px) scaleX(${f?-1:1}) ${q}`;
  const later=(f,t)=>timers.push(setTimeout(f,t));
  const clear=()=>{timers.forEach(clearTimeout);timers=[];anims.forEach(a=>a.cancel());anims=[];bits.textContent=''};
  const size=()=>{const b=box.getBoundingClientRect(),r=yard.querySelector('.pp-run');g={w:b.width,h:b.height,run:yard.offsetTop+r.offsetHeight,dh:r.offsetHeight*.86,floor:yard.offsetTop,lanes:lanes.map(l=>({x:l.offsetLeft+l.offsetParent.offsetLeft,w:l.offsetWidth,y:yard.offsetTop+l.parentNode.offsetTop+l.lastChild.offsetTop+8}))}};
  const bit=t=>{const e=document.createElement('span');e.textContent=t;bits.append(e);return e};
  function waste(){
    clear();size();box.dataset.mode='waste';
    if(calm()){SPEND.slice(0,8).forEach(([t],i)=>{const e=bit(t),low=i%2;e.style.transform=`translate(${g.w*(.04+.23*(i>>1))}px,${low?g.floor+30+i*9:40+i*22}px) rotate(${i*13%30-15}deg)`;e.style.opacity=low?.35:1});return}
    SPEND.forEach(([t],i)=>{const e=bit(t),lap=g.w<760?2:4,x=g.w/lap*((i*3)%lap+.68)-e.offsetWidth/2,r=(i*47)%24-12;
      anims.push(e.animate([{transform:`translate(${x}px,-40px) rotate(${r}deg)`},{transform:`translate(${x}px,${g.h+20}px) rotate(${-r}deg)`}],{duration:3600,easing:'cubic-bezier(.4,0,.8,.7)',delay:-i*300,iterations:Infinity}))});
  }
  function slot(e,l,k){e.classList.add('is-in');e.style.opacity=1;e.style.transform=`translate(${g.lanes[l].x+(l?g.w<760?11:14:0)}px,${g.lanes[l].y+k*(g.w<760?24:36)}px)`}
  const words=()=>{tell.innerHTML='<b class="t-title">Now every token has a job.</b><span class="t-body">The rest, you stop paying for. An example, to show the idea.</span>';bring.innerHTML=btn('again','Watch it again','','outline')};
  function sorted(){
    clear();size();box.dataset.mode='sort';const k=[0,0,0,0];
    const at=(l,p,y=0,f=0,q='')=>{pose(p);stand(Math.min(g.w-g.dh*.55,g.lanes[l].x+g.lanes[l].w/2),-y*g.dh/146,f,q)};
    if(calm()){SPEND.forEach(([t,l])=>slot(bit(t),l,k[l]++));at(1,'');mode='done';words();return}
    let T=5*BEAT,now=0;const go=(f,d=1)=>{later(f,T);T+=BEAT*d};
    for(let i=-2;i<0;i++)go(()=>{pose('go');stand((i+1.5)*g.dh*.7,i%2?-8:0)});
    go(()=>at(0,'wow'),4);
    SPEND.forEach(([t,l],i)=>{const back=l<now,from=now;now=l;
      later(()=>{const e=bit(t),x=Math.min(g.w-90,g.lanes[l].x+g.lanes[l].w*.25),y=g.run-g.dh*1.12;e.style.opacity=0;const a=e.animate([{transform:`translate(${x}px,-50px) rotate(${i%2?14:-14}deg)`,opacity:1},{transform:`translate(${x}px,${y}px) rotate(0)`,opacity:1}],{duration:BEAT*5,easing:'cubic-bezier(.4,0,.9,.7)',fill:'forwards'});anims.push(a);
        later(()=>{a.cancel();slot(e,l,k[l]++)},BEAT*5)},T-BEAT*2);
      if(from!=l){go(()=>at((from+l)/2|0,'go',10,back));go(()=>at(l,'go',0,back))}else{go(()=>at(l,''));go(()=>at(l,'down'))}
      go(()=>at(l,'up',0,back,'scale(1.04,.94)'));go(()=>at(l,'wow',22,back));go(()=>at(l,l==3?'shy':'down',0,back,'scale(1.06,.92)'));if(i%4==3)go(()=>at(l,'',0,back),3)});
    go(()=>at(1,'go',8,1));go(()=>at(1,'settle'),3);go(()=>{at(1,'rest');mode='done';words()});
  }
  bring.addEventListener('click',()=>{if(mode=='sort')return;mode='sort';bring.firstChild.setAttribute('aria-busy','true');for(const p of['','-go','-up','-wow','-down','-shy','-settle','-rest'])new Image().src=Sign.base+'dog'+p+'.webp';
    tell.innerHTML='<b class="t-title">Hold on. Let me look at that.</b><span class="t-body">Good things go in a lane. The rest gets stopped.</span>';sorted()});
  const see=new IntersectionObserver(([e])=>{const was=on;on=e.isIntersecting&&!document.hidden;if(on==was)return;if(mode=='waste'){if(!on)anims.forEach(a=>a.pause());else if(anims.length)anims.forEach(a=>a.play());else waste()}else if(!on&&mode=='sort'){clear();mode='done';final()}},{threshold:.05});
  const final=()=>{size();const k=[0,0,0,0];clear();box.dataset.mode='sort';SPEND.forEach(([t,l])=>slot(bit(t),l,k[l]++));pose('rest');stand(g.lanes[1].x+g.lanes[1].w/2);words()};
  const hide=()=>{if(document.hidden)anims.forEach(a=>a.pause());else if(on)anims.forEach(a=>a.play())};
  let rt,lastW=0;const size2=new ResizeObserver(([e])=>{const w=e.contentRect.width;if(lastW&&w!=lastW){clearTimeout(rt);rt=setTimeout(()=>{if(mode=='waste'){if(on)waste()}else{mode='done';final()}},150)}lastW=w});
  see.observe(box);size2.observe(box);document.addEventListener('visibilitychange',hide);
  return()=>{clear();clearTimeout(rt);see.disconnect();size2.disconnect();document.removeEventListener('visibilitychange',hide)};
}
function ask(root){
  const f=root.querySelector('form'),sent=f.querySelector('[data-sent]'),all=[...f.elements].filter(e=>e.name);
  const check=e=>{const bad=!e.checkValidity();e.setAttribute('aria-invalid',bad);return bad};
  f.addEventListener('input',e=>{if(e.target.ariaInvalid=='true')check(e.target);sent.textContent=''});
  f.addEventListener('submit',e=>{e.preventDefault();const bad=all.filter(check);if(bad[0]){sent.textContent=bad[0].type=='email'&&bad[0].value?'That email looks off. Try again?':'One more thing. Fill in the empty box.';bad[0].focus();return}
    sent.innerHTML='<b>Not sent.</b> This form isn’t connected yet, so nothing left this page. Your words are still here.';f.dispatchEvent(new CustomEvent('people:ask',{bubbles:true,detail:Object.fromEntries(new FormData(f))}))});
}

export function render(route='#school'){
  const el=document.createElement('main'),isHire=/hire/.test(route);el.className='pp';el._t=[];
  el.innerHTML=isHire?hire():school();
  const signs=[...el.querySelectorAll('[data-sign]')].map(e=>Sign(e,{level:e.dataset.level}));
  const ends=isHire?[tokens(el),ask(el)]:[test(el)];
  const go=id=>el.querySelector('#'+id)?.scrollIntoView({behavior:calm()?'auto':'smooth'});
  const fire=(n,d)=>el.dispatchEvent(new CustomEvent(n,{bubbles:true,cancelable:true,detail:d}));
  el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
    if(d.go)go(d.go);else if('apply'in d){if(fire('people:apply'))el.querySelector('[data-applied]').textContent='Applications open soon. Nothing was sent, so come back.'}
    else if('open'in d)fire('people:open');else if(d.route)location.hash=d.route});
  el.destroy=()=>{signs.forEach(s=>s.destroy());ends.forEach(f=>f?.());el._t.forEach(clearTimeout);el.remove()};
  return el;
}
People.render=render;globalThis.People=People;
