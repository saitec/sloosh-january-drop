// Which files does the site really use?
const fs=require('fs'),path=require('path');global.window={};require('../site/data.js');const D=window.SLOOSH_DATA,u=new Set();
const w=o=>u.add(o+'.webp');
D.spaces.forEach(s=>{s.out.forEach(o=>{if(s.video){u.add(o+'-loop.mp4');w(o)}else{w(o);w(o+'-s')}});if(s.video)u.add(s.out[0]+'.mp4');if(s.shots)s.shots.forEach((_,i)=>w(s.k+'-'+(i+1)))});
D.lessons.forEach(l=>{w(l.cover);l.steps.forEach(x=>w(x.q[2].replace(/-s$/,'')))});
const have=fs.readdirSync(__dirname+'/../site/media');console.log('unused',have.filter(f=>!u.has(f)).join(' '));console.log('missing',[...u].filter(f=>!have.includes(f)).join(' '));console.log(JSON.stringify([...u].sort()));
