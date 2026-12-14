import fs from 'node:fs';import http from 'node:http';import assert from 'node:assert/strict';import {chromium} from 'playwright';import crypto from 'node:crypto';
const out='cold-input-output',baseline=fs.readFileSync('cold-baseline/art.html'),candidate=fs.readFileSync(out+'/art.html'),sha=b=>crypto.createHash('sha256').update(b).digest('hex');
assert.equal(sha(baseline),'eae166c2c120bbaa3999dd7b942cbb05c347083ffb1bb6db796595d1b40e0e2b');assert(candidate.length<=1430000);
const report={status:'pending',baseline:{sha256:sha(baseline),bytes:baseline.length},candidate:{sha256:sha(candidate),bytes:candidate.length},runs:[],environment:'system Chrome / SwiftShader; GPU completion is not physical presentation; no phone claim'};
const save=()=>fs.writeFileSync(out+'/cold-report.json',JSON.stringify(report,null,2));save();
const server=http.createServer((q,r)=>{r.setHeader('Content-Type','text/html');r.end(q.url.startsWith('/a?')?baseline:candidate)});await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
const b=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const pct=(a,p)=>{const s=[...a].sort((x,y)=>x-y);return s[Math.min(s.length-1,Math.floor(s.length*p))]??null};
try{
 for(const gesture of ['joystick','camera'])for(const [i,mode] of ['a','b','a'].entries()){
  const row={gesture,i,mode,status:'pending'};report.runs.push(row);save();
  const p=await b.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,isMobile:true,hasTouch:true}),errors=[];p.on('pageerror',e=>errors.push(String(e)));
  try{
   await p.addInitScript(()=>{
    const trace=window.__cold={events:[],longTasks:[],raf:[],base:null,firstDraw:null,firstMove:null,armed:false,bufferCount:0};
    const buffers=window.__coldBuffers=[],proto=window.BaseAudioContext?.prototype;
    if(proto){const native=proto.createBuffer;proto.createBuffer=function(...a){const v=native.apply(this,a);buffers.push(v);trace.bufferCount=buffers.length;return v}}
    try{new PerformanceObserver(l=>{for(const e of l.getEntries())trace.longTasks.push({start:e.startTime,duration:e.duration})}).observe({type:'longtask',buffered:true})}catch{}
    for(const type of ['pointerdown','pointermove','pointerup'])for(const phase of ['capture','bubble'])window.addEventListener(type,e=>{if(trace.armed&&e.isTrusted)trace.events.push({type,phase,t:performance.now(),event:e.timeStamp})},phase==='capture');
    const native=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=cb=>native(t=>{
     cb(t);if(!trace.armed||!window.lab||!trace.base)return;
     const s=lab.stats(),now=performance.now();if(trace.raf.length<500)trace.raf.push({t:now,draws:s.draws,submitted:s.gpu.submitted,completed:s.gpu.completed});
     const moved=Math.hypot(s.free.x-trace.base.x,s.free.z-trace.base.z)>1e-6||Math.abs(s.yaw-trace.base.yaw)>1e-6;
     if(moved&&!trace.firstMove)trace.firstMove=now;
     if(moved&&s.draws>trace.base.draws&&!trace.firstDraw)trace.firstDraw={t:now,frame:s.gpu.submitted};
     if(trace.firstDraw&&!trace.firstComplete&&s.gpu.completed>=trace.firstDraw.frame)trace.firstComplete=s.gpu.events.find(v=>v.id===trace.firstDraw.frame)?.complete??now;
    });
   });
   await p.route('**/*',r=>{const u=new URL(r.request().url());return u.hostname==='127.0.0.1'||['data:','blob:'].includes(u.protocol)?r.continue():r.abort()});
   const url='http://127.0.0.1:'+server.address().port+'/'+mode+'?repair=1&stoneHarmony=1&floorCache=1&roam=1&art=landscape&shore=1&ridge=1';
   await p.goto(url);await p.waitForFunction(()=>window.lab?.ready(),null,{timeout:60000});
   row.before=await p.evaluate(()=>({audio:lab.audioState(),free:lab.stats().free,firstReady:lab.stats().firstReady,draws:lab.stats().draws,yaw:lab.stats().yaw,gpu:lab.stats().gpu}));
   assert.equal(row.before.audio.state,'locked');assert.equal(row.before.audio.music.loops,0);
   await p.evaluate(()=>{const s=lab.stats();__cold.base={x:s.free.x,z:s.free.z,yaw:s.yaw,draws:s.draws};__cold.armed=true;__cold.armedAt=performance.now()});
   const box=gesture==='joystick'?await p.locator('#gardenStick').boundingBox():{x:600,y:160,width:100,height:100},x=box.x+box.width*.5,y=box.y+box.height*.5,d=await p.context().newCDPSession(p);
   const begin=performance.now();await d.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id:1}]});row.cdpDownMs=performance.now()-begin;
   await d.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:gesture==='camera'?x+65:x,y:gesture==='joystick'?y+48:y,id:1}]});
   await p.waitForFunction(()=>__cold.firstDraw&&__cold.firstComplete,null,{timeout:30000});await d.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
   row.trace=await p.evaluate(()=>{__cold.armed=false;return __cold});const down=row.trace.events.find(v=>v.type==='pointerdown'&&v.phase==='capture'),end=row.trace.events.find(v=>v.type==='pointerdown'&&v.phase==='bubble'),move=row.trace.events.find(v=>v.type==='pointermove'&&v.phase==='capture');assert(down&&end&&move);
   row.latency={downHandler:end.t-down.t,eventQueue:down.t-down.event,downToFirstDraw:row.trace.firstDraw.t-down.t,downToGPUComplete:row.trace.firstComplete-down.t,moveToFirstDraw:row.trace.firstDraw.t-move.t};
   await p.waitForFunction(()=>{const a=lab.audioState();return a.state==='running'&&a.enabled&&a.music.loops===2&&a.loops===4&&lab.pcm().some(v=>Math.abs(v)>1e-6)},null,{timeout:40000});
   row.audio=await p.evaluate(()=>lab.audioState());row.pcm=await p.evaluate(()=>lab.pcm());
   row.pcmHashes=await p.evaluate(async()=>{const rows=[];for(const b of __coldBuffers){const a=b.getChannelData(0);const h=await crypto.subtle.digest('SHA-256',new Uint8Array(a.buffer,a.byteOffset,a.byteLength));rows.push({rate:b.sampleRate,length:b.length,sha256:Array.from(new Uint8Array(h),v=>v.toString(16).padStart(2,'0')).join('')})}return rows});
   assert.equal(row.pcmHashes.length,18);assert(row.pcm.some(v=>Math.abs(v)>1e-6));
   if(gesture==='joystick'){const s=await p.evaluate(()=>lab.stats());assert(s.free.moves>0&&s.free.maxJump<=.15)}
   if(gesture==='camera'){await p.evaluate(()=>lab.reset());await p.waitForTimeout(700);await p.locator('canvas').screenshot({path:out+'/camera-'+i+'.png'})}
   await p.waitForFunction(()=>lab.stats().gpu.pending===0,null,{timeout:30000});await p.waitForTimeout(750);await p.waitForFunction(()=>lab.stats().gpu.pending===0,null,{timeout:30000});const stopped=await p.evaluate(()=>lab.stats().draws);await p.waitForTimeout(500);assert.equal(await p.evaluate(()=>lab.stats().draws),stopped);row.idle={before:stopped,after:await p.evaluate(()=>lab.stats().draws)};
   await p.locator('#gardenSound').tap();await p.waitForTimeout(800);const mute=await p.evaluate(()=>({s:lab.audioState(),pcm:lab.pcm()}));assert(!mute.s.enabled&&mute.pcm.every(v=>Math.abs(v)<1e-4));
   await p.locator('#gardenSound').tap();await p.waitForFunction(()=>lab.audioState().enabled&&lab.pcm().some(v=>Math.abs(v)>1e-6),null,{timeout:10000});row.mute=mute;row.unmute=await p.evaluate(()=>lab.pcm());assert.deepEqual(errors,[]);
   row.status='pass';await p.evaluate(()=>lab.dispose());save();
  }catch(e){row.status='failed';row.error=String(e);row.diagnostic=await p.evaluate(()=>({trace:window.__cold,audio:window.lab?.audioState()})).catch(()=>null);save();throw e}finally{await p.close()}
 }
 const original=report.runs[0].pcmHashes;assert(report.runs.every(v=>JSON.stringify(v.pcmHashes)===JSON.stringify(original)),'original 18 PCM buffers differ');
 report.pcmExact=true;report.summary={};
 for(const g of ['joystick','camera']){const [a,w,c]=report.runs.filter(v=>v.gesture===g);const mean=(key)=>(a.latency[key]+c.latency[key])/2;
 report.summary[g]={baselineHandler:mean('downHandler'),workerHandler:w.latency.downHandler,baselineGPU:mean('downToGPUComplete'),workerGPU:w.latency.downToGPUComplete,handlerGain:1-w.latency.downHandler/mean('downHandler'),gpuGain:1-w.latency.downToGPUComplete/mean('downToGPUComplete'),baselineReady:(a.before.firstReady+c.before.firstReady)/2,workerReady:w.before.firstReady};}
 report.status='measured';save();
}catch(e){report.status='failed';report.error=String(e);save();throw e}finally{save();await b.close();server.close()}
