import fs from 'node:fs';import http from 'node:http';import assert from 'node:assert/strict';import {chromium} from 'playwright';import crypto from 'node:crypto';
const world=process.argv[2];assert(['deer','koi','birds'].includes(world));
const out='world-rebirth-vi-output',raw=fs.readFileSync(out+'/art.html'),report={world,status:'pending',bytes:raw.length,sha256:crypto.createHash('sha256').update(raw).digest('hex'),environment:'software Chrome; physical phone pending'};
const save=()=>fs.writeFileSync(out+'/'+world+'.json',JSON.stringify(report,null,2));save();assert(raw.length<=1430000);
const server=http.createServer((q,r)=>{r.setHeader('Content-Type','text/html');r.end(raw)});await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
const b=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});let p;
try{
 p=await b.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,isMobile:true,hasTouch:true});const errors=[];p.on('pageerror',e=>errors.push(String(e)));
 await p.addInitScript(()=>{window.firstTouch=[];for(const phase of [true,false])window.addEventListener('pointerdown',e=>{if(e.isTrusted)firstTouch.push({capture:phase,t:performance.now()})},phase)});
 await p.route('**/*',r=>{const u=new URL(r.request().url());return u.hostname==='127.0.0.1'||['blob:','data:'].includes(u.protocol)?r.continue():r.abort()});
 await p.goto('http://127.0.0.1:'+server.address().port+'/?probe=1&schedule=dirty&world='+world);await p.waitForFunction(()=>window.lab?.ready(),null,{timeout:60000});
 const state=()=>p.evaluate(()=>({free:lab.stats().free,entry:lab.stats().entry,audio:lab.audioState(),draws:lab.stats().draws,yaw:lab.stats().yaw,gpu:lab.stats().gpu,buffer:lab.stats().buffer,audit:lab.stats().audit,triangles:lab.stats().renderTriangles,motion:lab.motionState()}));
 report.initial=await state();assert(report.initial.audio.cold.gestureGranted===false&&!report.initial.audio.cold.installed&&report.initial.audio.music.loops===0&&report.initial.audio.loops===0);assert(['locked','suspended','running'].includes(report.initial.audio.state));assert(report.initial.audit.bindError<=1e-5);assert.deepEqual(report.initial.buffer,[960,540]);
 assert(report.initial.motion.active);report.motionFrames=[];
 for(let i=0;i<3;i++){
  const f=(await state()).motion.frames;await p.waitForFunction(n=>lab.motionState().frames>=n+4,f,{timeout:30000});
  await p.locator('canvas').screenshot({path:out+'/'+world+'-motion-'+i+'.png'});report.motionFrames.push((await state()).motion);
 }
 const m0=report.motionFrames[0],m2=report.motionFrames[2];assert(m2.frames>m0.frames&&m2.time>m0.time);
 const kinds=[world];
 for(const k of kinds){const a=m0.samples.filter(v=>v.kind===k),b=m2.samples.filter(v=>v.kind===k);assert(a.length&&JSON.stringify(a)!==JSON.stringify(b),'unchanged '+k)}
 const expected={deer:2,koi:6,birds:10}[world];assert(report.motionFrames.every(m=>m.counts[world]===expected));
 const animal0=m0.samples.find(v=>v.kind===world).animals,animal2=m2.samples.find(v=>v.kind===world).animals;
 assert(animal0.length===expected&&animal2.every((v,i)=>v.position.every(Number.isFinite)&&Math.hypot(...v.position.map((a,j)=>a-animal0[i].position[j]))>.01));
 if(world==='birds')assert(animal2.some((v,i)=>v.wings.some((a,j)=>Math.abs(a-animal0[i].wings[j])>.01)));
 else assert(animal2.every((v,i)=>v.clip&&Number.isFinite(v.animationTime)&&Math.abs(v.animationTime-animal0[i].animationTime)>1e-5));
 if(world==='koi')assert(animal2.every(v=>Math.abs(v.position[0])>=3.6&&Math.abs(v.position[0])<=7.0&&v.position[1]<-.30&&v.position[2]>-7&&v.position[2]<2.0));
 await p.locator('canvas').screenshot({path:out+'/'+world+'-front.png'});
 await p.evaluate(()=>lab.probeStart());
 const box=await p.locator('#gardenStick').boundingBox(),x=box.x+box.width*.5,y=box.y+box.height*.5,d=await p.context().newCDPSession(p),yaw=report.initial.yaw;
 const touch=(type,pts)=>d.send('Input.dispatchTouchEvent',{type,touchPoints:pts});
 async function move(dx,dz,condition){
  const sx=dx*Math.cos(yaw)-dz*Math.sin(yaw),sy=dx*Math.sin(yaw)+dz*Math.cos(yaw);
  await touch('touchStart',[{x,y,id:1}]);await touch('touchMove',[{x:x+48*sx,y:y+48*sy,id:1}]);
  try{await p.waitForFunction(condition,null,{timeout:60000})}finally{await touch('touchEnd',[])}
  await p.waitForTimeout(700);return state();
 }
 report.walk=await move(0,-1,()=>lab.stats().free.z<.9);assert(report.walk.free.moves>0);
 const events=await p.evaluate(()=>firstTouch);report.firstHandlerMs=events[1].t-events[0].t;assert(report.firstHandlerMs<150);
 await p.waitForFunction(()=>{const a=lab.audioState();return a.cold.installed&&a.state==='running'&&a.loops===4&&a.music.loops===2&&lab.pcm().some(v=>Math.abs(v)>1e-6)},null,{timeout:30000});
 const before=await state();report.side=await move(1,0,()=>lab.stats().free.x>.75);assert(report.side.audio.steps>before.audio.steps);assert(report.side.free.maxJump<=.15&&report.side.free.audit.every(v=>Number.isFinite(v.y)&&v.x>=report.side.free.bounds[0]&&v.x<=report.side.free.bounds[1]&&v.z>=report.side.free.bounds[2]&&v.z<=report.side.free.bounds[3]));
 await p.locator('canvas').screenshot({path:out+'/'+world+'-walk.png'});
 report.destination=await move(0,-1,()=>lab.stats().free.z< -4.5);
 assert(report.destination.free.maxJump<=.15&&report.destination.free.audit.every(v=>Number.isFinite(v.y)));
 await p.locator('canvas').screenshot({path:out+'/'+world+'-destination.png'});
 const prev=await state();await p.mouse.move(650,180);await p.mouse.down();await p.mouse.move(810,200,{steps:4});await p.mouse.up();await p.waitForFunction(a=>lab.stats().yaw!==a,prev.yaw);await p.waitForTimeout(700);
 await p.locator('canvas').screenshot({path:out+'/'+world+'-side.png'});
 await p.evaluate(()=>lab.probeStop());await p.emulateMedia({reducedMotion:'reduce'});await p.waitForFunction(()=>!lab.motionState().active,null,{timeout:10000});
 await p.waitForFunction(()=>lab.stats().gpu.pending===0&&lab.probeData().pending===0,null,{timeout:30000});await p.waitForTimeout(500);
 report.end=await state();report.performance=await p.evaluate(()=>lab.probeData());assert(report.performance.cpu.length>0&&report.performance.raf.length>0&&report.performance.disjoint===0);
 await p.locator('canvas').screenshot({path:out+'/'+world+'-reduced-0.png'});await p.waitForTimeout(650);
 const frozen=await state();assert.equal(frozen.draws,report.end.draws);assert.deepEqual(frozen.motion,report.end.motion);await p.locator('canvas').screenshot({path:out+'/'+world+'-reduced-1.png'});
 // Explicit opt-in can resume; explicit pause stops the new environment while preserving the original scene.
 await p.locator('#worldMotion').tap();await p.waitForFunction(n=>lab.motionState().active&&lab.motionState().frames>=n+3,frozen.motion.frames,{timeout:30000});
 await p.locator('#worldMotion').tap();await p.waitForFunction(()=>!lab.motionState().active&&lab.stats().gpu.pending===0,null,{timeout:30000});
 report.motionToggle=true;report.reducedMotion=true;assert.deepEqual(errors,[]);assert(report.end.audio.cold.gestureGranted&&report.end.audio.cold.installed&&!report.end.audio.cold.workerFailed&&report.end.gpu.failed===0);
 report.pcmPeak=await p.evaluate(()=>Math.max(...lab.pcm().map(Math.abs)));assert(report.pcmPeak>1e-6);
 report.status='pass';await p.evaluate(()=>lab.dispose());save();
}catch(e){report.status='failed';report.error=String(e);if(p)report.last=await p.evaluate(()=>({stats:window.lab?.stats(),audio:window.lab?.audioState(),status:document.querySelector('small')?.textContent})).catch(()=>null);save();throw e}finally{await b.close();server.close()}
