import fs from 'node:fs';import http from 'node:http';import assert from 'node:assert/strict';import {chromium} from 'playwright';import crypto from 'node:crypto';
const world=process.argv[2];assert(['galaxy','dragon','skycity'].includes(world));
const out='world-rebirth-iv-output',raw=fs.readFileSync(out+'/art.html'),report={world,status:'pending',bytes:raw.length,sha256:crypto.createHash('sha256').update(raw).digest('hex'),environment:'software Chrome; physical phone pending'};
const save=()=>fs.writeFileSync(out+'/'+world+'.json',JSON.stringify(report,null,2));save();assert(raw.length<=1430000);
const server=http.createServer((q,r)=>{r.setHeader('Content-Type','text/html');r.end(raw)});await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
const b=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});let p;
try{
 p=await b.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,isMobile:true,hasTouch:true});const errors=[];p.on('pageerror',e=>errors.push(String(e)));
 await p.addInitScript(()=>{window.firstTouch=[];for(const phase of [true,false])window.addEventListener('pointerdown',e=>{if(e.isTrusted)firstTouch.push({capture:phase,t:performance.now()})},phase)});
 await p.route('**/*',r=>{const u=new URL(r.request().url());return u.hostname==='127.0.0.1'||['blob:','data:'].includes(u.protocol)?r.continue():r.abort()});
 await p.goto('http://127.0.0.1:'+server.address().port+'/?world='+world);await p.waitForFunction(()=>window.lab?.ready(),null,{timeout:60000});
 const state=()=>p.evaluate(()=>({free:lab.stats().free,entry:lab.stats().entry,audio:lab.audioState(),draws:lab.stats().draws,yaw:lab.stats().yaw,gpu:lab.stats().gpu,buffer:lab.stats().buffer,audit:lab.stats().audit,triangles:lab.stats().renderTriangles}));
 report.initial=await state();assert(report.initial.audio.cold.gestureGranted===false&&!report.initial.audio.cold.installed&&report.initial.audio.music.loops===0&&report.initial.audio.loops===0);assert(['locked','suspended','running'].includes(report.initial.audio.state));assert(report.initial.audit.bindError<=1e-5);assert.deepEqual(report.initial.buffer,[960,540]);
 await p.locator('canvas').screenshot({path:out+'/'+world+'-front.png'});
 const box=await p.locator('#gardenStick').boundingBox(),x=box.x+box.width*.5,y=box.y+box.height*.5,d=await p.context().newCDPSession(p),yaw=report.initial.yaw;
 const touch=(type,pts)=>d.send('Input.dispatchTouchEvent',{type,touchPoints:pts});
 async function move(dx,dz,condition){
  const sx=dx*Math.cos(yaw)-dz*Math.sin(yaw),sy=dx*Math.sin(yaw)+dz*Math.cos(yaw);
  await touch('touchStart',[{x,y,id:1}]);await touch('touchMove',[{x:x+48*sx,y:y+48*sy,id:1}]);
  try{await p.waitForFunction(condition,null,{timeout:60000})}finally{await touch('touchEnd',[])}
  await p.waitForTimeout(700);await p.waitForFunction(()=>lab.stats().gpu.pending===0,null,{timeout:30000});return state();
 }
 report.walk=await move(0,-1,()=>lab.stats().free.z<.9);assert(report.walk.free.moves>0);
 const events=await p.evaluate(()=>firstTouch);report.firstHandlerMs=events[1].t-events[0].t;assert(report.firstHandlerMs<150);
 await p.waitForFunction(()=>{const a=lab.audioState();return a.cold.installed&&a.state==='running'&&a.loops===4&&a.music.loops===2&&lab.pcm().some(v=>Math.abs(v)>1e-6)},null,{timeout:30000});
 const before=await state();report.side=await move(1,0,()=>lab.stats().free.x>.75);assert(report.side.audio.steps>before.audio.steps);assert(report.side.free.maxJump<=.15&&report.side.free.audit.every(v=>Number.isFinite(v.y)&&v.x>=report.side.free.bounds[0]&&v.x<=report.side.free.bounds[1]&&v.z>=report.side.free.bounds[2]&&v.z<=report.side.free.bounds[3]));
 await p.locator('canvas').screenshot({path:out+'/'+world+'-walk.png'});
 report.destination=world==='galaxy'?await move(1,0,()=>lab.stats().free.x>2.7):await move(0,-1,()=>lab.stats().free.z< -4.5);
 assert(report.destination.free.maxJump<=.15&&report.destination.free.audit.every(v=>Number.isFinite(v.y)));
 await p.locator('canvas').screenshot({path:out+'/'+world+'-destination.png'});
 const prev=await state();await p.mouse.move(650,180);await p.mouse.down();await p.mouse.move(810,200,{steps:4});await p.mouse.up();await p.waitForFunction(a=>lab.stats().yaw!==a,prev.yaw);await p.waitForTimeout(700);await p.waitForFunction(()=>lab.stats().gpu.pending===0,null,{timeout:30000});
 report.end=await state();await p.locator('canvas').screenshot({path:out+'/'+world+'-side.png'});await p.waitForTimeout(500);assert.equal((await state()).draws,report.end.draws);assert.deepEqual(errors,[]);assert(report.end.audio.cold.gestureGranted&&report.end.audio.cold.installed&&!report.end.audio.cold.workerFailed&&report.end.gpu.failed===0);
 report.pcmPeak=await p.evaluate(()=>Math.max(...lab.pcm().map(Math.abs)));assert(report.pcmPeak>1e-6);
 report.status='pass';await p.evaluate(()=>lab.dispose());save();
}catch(e){report.status='failed';report.error=String(e);if(p)report.last=await p.evaluate(()=>({stats:window.lab?.stats(),audio:window.lab?.audioState(),status:document.querySelector('small')?.textContent})).catch(()=>null);save();throw e}finally{await b.close();server.close()}
