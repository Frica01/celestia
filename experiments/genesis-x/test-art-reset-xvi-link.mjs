import fs from 'node:fs';import http from 'node:http';import assert from 'node:assert/strict';import {chromium} from 'playwright';import crypto from 'node:crypto';
const out='art-reset-xvi-output',raw=fs.readFileSync(out+'/art.html'),report={status:'pending',bytes:raw.length,sha256:crypto.createHash('sha256').update(raw).digest('hex'),legs:[],scope:'new opt-in continuous connection; actual geometry support and animated body bounds; not full-map proof'};
const save=()=>fs.writeFileSync(out+'/link-report.json',JSON.stringify(report,null,2));save();assert(raw.length<=1430000);
const server=http.createServer((q,r)=>{r.setHeader('Content-Type','text/html');r.end(raw)});await new Promise(ok=>server.listen(0,'127.0.0.1',ok));const b=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});let p;
try{
 p=await b.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,hasTouch:true,isMobile:true});const errors=[];p.on('pageerror',e=>errors.push(String(e)));
 await p.route('**/*',r=>{const u=new URL(r.request().url());return u.hostname==='127.0.0.1'||['data:','blob:'].includes(u.protocol)?r.continue():r.abort()});
 await p.goto('http://127.0.0.1:'+server.address().port+'/?repair=1&stoneHarmony=1&floorCache=1&roam=1&art=landscape&shore=1&ridge=1&link=1&verifyRoam=1&probe=1');await p.waitForFunction(()=>window.lab?.ready(),null,{timeout:60000});
 const state=()=>p.evaluate(()=>({free:lab.stats().free,audio:lab.audioState(),pcm:lab.pcm(),draws:lab.stats().draws,yaw:lab.stats().yaw,target:lab.stats().target}));
 const initial=await state();assert(initial.free.linked);if(initial.audio.state!=='running'||!initial.audio.enabled)await p.locator('#gardenSound').tap();await p.waitForFunction(()=>lab.audioState().state==='running'&&lab.audioState().enabled&&lab.pcm().some(v=>Math.abs(v)>1e-6),null,{timeout:30000});
 const box=await p.locator('#gardenStick').boundingBox(),x=box.x+box.width*.5,y=box.y+box.height*.5,d=await p.context().newCDPSession(p),yaw=initial.yaw;
 const touch=(type,pts)=>d.send('Input.dispatchTouchEvent',{type,touchPoints:pts});
 async function leg(name,axis,goal,dx,dz){
  const start=await state(),sign=dx||dz,sx=dx*Math.cos(yaw)-dz*Math.sin(yaw),sy=dx*Math.sin(yaw)+dz*Math.cos(yaw),row={name,axis,goal,start,samples:[]};report.legs.push(row);save();const profile=name==='enter'||name==='exit';if(profile)await p.evaluate(()=>lab.probeStart());
  await touch('touchStart',[{x,y,id:1}]);await touch('touchMove',[{x:x+48*sx,y:y+48*sy,id:1}]);
  try{
   const deadline=Date.now()+90000;
   while(Date.now()<deadline){
    const v=(await state()).free;row.samples.push({x:v.x,z:v.z,y:v.y,moves:v.moves,rejected:v.rejected,linkRejected:v.linkRejected});row.last=v;save();
    if(sign*(v[axis]-goal)>=-1e-6){row.result='reached';break}
    if(v.rejected>=start.free.rejected+5){row.result='blocked';break}
    await p.waitForTimeout(180);
   }row.result ||= 'timeout';
  }finally{await touch('touchEnd',[]);if(profile)await p.evaluate(()=>lab.probeStop())}
  await p.waitForTimeout(650);row.end=await state();if(profile){row.profile=await p.evaluate(()=>lab.probeData());assert(row.profile.timer&&row.profile.gpu.length>=5&&row.profile.disjoint===0)}await p.waitForTimeout(500);assert.deepEqual((await state()).free,row.end.free);assert(row.end.audio.enabled&&row.end.audio.state==='running');assert(row.end.free.maxJump<=.15);await p.screenshot({path:out+'/link-'+name+'.png'});save();return row;
 }
 report.start=await state();
 const approach=await leg('front','z',3.0,0,1);
 if(approach.result==='reached'){const inside=await leg('enter','z',-1.3,0,-1);if(inside.result==='reached')await leg('exit','z',2.6,0,1)}
 report.end=await state();const f=report.end.free;report.roundTrip=report.legs.length===3&&report.legs.every(v=>v.result==='reached');
 assert(f.linkAudit.every(v=>v.upperBodyBoxHits===0&&v.jump<=.15&&Math.max(...v.sides)-Math.min(...v.sides)<=.15&&v.d<=.038));assert(f.audit.every(v=>v.z>=-1.3&&v.z<=5.4&&v.x>=0&&v.x<=1.85));assert(f.supportError<=1e-5);assert.deepEqual(errors,[]);
 if(report.roundTrip){assert(Math.max(...f.linkAudit.map(v=>v.y))>=.30);assert(f.linkAudit.some((v,i)=>i>0&&v.z<f.linkAudit[i-1].z)&&f.linkAudit.some((v,i)=>i>0&&v.z>f.linkAudit[i-1].z));assert(report.end.audio.steps>report.start.audio.steps);assert(report.end.pcm.some(v=>Math.abs(v)>1e-6));assert.equal(report.end.draws,(await state()).draws)}
 // Negative control: a second real route from the side must not cross the new seam.
 if(report.roundTrip){const side=await leg('misalign','x',1.05,1,0);if(side.result==='reached'){const reject=await leg('reject-off-center','z',1.95,0,-1);report.offCenterBlocked=reject.result==='blocked'&&reject.end.free.z>=2.2&&(reject.end.free.linkRejected['align with ramp']||0)>0;assert(report.offCenterBlocked)}}
 report.status=report.roundTrip&&report.offCenterBlocked?'pass':'measured-incomplete';await p.evaluate(()=>lab.dispose());save();
 if(report.status!=='pass')process.exitCode=1;
}catch(e){report.status='failed';report.error=String(e);if(p)report.last=await p.evaluate(()=>lab.stats().free).catch(()=>null);save();throw e}finally{save();await b.close();server.close()}
