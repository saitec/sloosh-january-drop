// usage: node shots.cjs outdir width height route...   full-page screenshots plus overflow, image and console checks
const { chromium } = require('/Users/saitec/Claude/warehouse-ui/shopos-ui-dev/node_modules/.pnpm/playwright-core@1.60.0/node_modules/playwright-core');
const fs=require('fs'),path=require('path');
const base=process.env.HOME+'/Library/Caches/ms-playwright/chromium-1259';
const find=d=>{for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name);if(e.isDirectory()){const r=find(p);if(r)return r}else if(/MacOS\/(Google Chrome for Testing|Chromium)$/.test(p))return p}};
(async()=>{const [,,out,w,h,...routes]=process.argv;fs.mkdirSync(out,{recursive:true});
const b=await chromium.launch({executablePath:find(base),args:['--autoplay-policy=no-user-gesture-required']});
const c=await b.newContext({viewport:{width:+w,height:+h},hasTouch:+w<700,isMobile:+w<700,deviceScaleFactor:1});const p=await c.newPage();
const errs=[];p.on('console',m=>['error','warning'].includes(m.type())&&errs.push(m.text()));p.on('pageerror',e=>errs.push('PAGE '+e.message));p.on('response',r=>r.status()>=400&&errs.push(r.status()+' '+r.url()));
for(const r of routes){await p.goto('http://localhost:4702/#'+r);await p.reload();await p.waitForTimeout(700);
 const H=await p.evaluate(()=>document.body.scrollHeight);for(let y=0;y<H;y+=700){await p.evaluate(y=>scrollTo(0,y),y);await p.waitForTimeout(90)}await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(400);
 const info=await p.evaluate(()=>{const W=document.documentElement.clientWidth;const over=[...document.querySelectorAll('main *,header *')].filter(e=>{const b=e.getBoundingClientRect();if(!b.width||b.right<=W+1&&b.left>=-1)return false;for(let q=e.parentElement;q;q=q.parentElement){const o=getComputedStyle(q).overflowX;if(o!=='visible'&&q!==document.body&&q!==document.documentElement)return false}return true}).slice(0,4).map(e=>e.className||e.tagName);
 const bad=[...document.images].filter(i=>i.complete&&!i.naturalWidth).map(i=>i.src);const v=document.querySelector('video[data-film]');
 const small=[...document.querySelectorAll('main a,main button,header a,header button,.tabs a')].filter(e=>e.offsetWidth&&e.offsetHeight<24).map(e=>(e.textContent.trim()||e.className).slice(0,30)+' '+e.offsetHeight);
 return{sw:document.documentElement.scrollWidth-W,over,bad,film:v&&[v.currentTime.toFixed(1),v.paused,v.error&&v.error.message],h1:document.querySelectorAll('h1').length,font:document.fonts.check('16px Outfit'),small}});
 await p.screenshot({path:`${out}/${r}-${w}.png`,fullPage:true});console.log(r,w,JSON.stringify(info))}
console.log('console:',[...new Set(errs)]);await b.close()})();
