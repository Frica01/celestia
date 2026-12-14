import fs from 'node:fs';import http from 'node:http';import assert from 'node:assert/strict';import {chromium} from 'playwright';
const out='xiv-east-final-output';fs.mkdirSync(out,{recursive:true});const report={status:'pending',routes:[],scope:'two previously unmeasured east cross sections; exact XIII candidate; actual time-step touch; no full-map claim'};
const save=()=>fs.writeFileSync(out+'/report.json',JSON.stringify(report,null,2));
const raw=fs.readFileSync('xiii-exact/art.html'),server=http.createServer((q,r)=>{r.setHeader('Content-Type','text/html');r.end(raw)});await new Promise(ok=>server.listen(0,'127.0.0.1',ok));const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 for(const targetZ of [3.25,4.25]){
  const row={targetZ,status:'pending',phases:[]};report.routes.push(row);save();
  const p=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,hasTouch:true,isMobile:true}),errors=[];p.on('pageerror',e=>errors.push(String(e)));
  const state=()=>p.evaluate(()=>({free:lab.stats().free,yaw:lab.stats().yaw,draws:lab.stats().draws,gpu:lab.stats().gpu}));
  try{
   await p.route('**/*',r=>{const u=new URL(r.request().url());return u.hostname==='127.0.0.1'||['data:','blob:'].includes(u.protocol)?r.continue():r.abort()});
   await p.goto('http://127.0.0.1:'+server.address().port+'/?repair=1&stoneHarmony=1&floorCache=1&roam=1&wide=1&verifyRoam=1&art=landscape');await p.waitForFunction(()=>window.lab?.ready(),null,{timeout:60000});
   const box=await p.locator('#gardenStick').boundingBox(),x=box.x+box.width*.5,y=box.y+box.height*.5,d=await p.context().newCDPSession(p),yaw=await p.evaluate(()=>lab.stats().yaw);
   const touch=(type,pts)=>d.send('Input.dispatchTouchEvent',{type,touchPoints:pts});
   await p.evaluate(()=>{window.stickEvents=[];for(const t of ['pointerdown','pointermove','pointerup','pointercancel','lostpointercapture'])document.querySelector('#gardenStick').addEventListener(t,e=>{if(stickEvents.length<200)stickEvents.push({type:t,x:e.clientX,y:e.clientY,id:e.pointerId})})});
   async function drive(axis,goal,dx,dz){
    const start=(await state()).free,sx=dx*Math.cos(yaw)-dz*Math.sin(yaw),sy=dx*Math.sin(yaw)+dz*Math.cos(yaw);
    const phase={axis,goal,start,samples:[]};row.phases.push(phase);save();
    await touch('touchStart',[{x,y,id:1}]);await touch('touchMove',[{x:x+48*sx,y:y+48*sy,id:1}]);
    try{
     const deadline=Date.now()+30000;
     while(Date.now()<deadline){
      const v=(await state()).free;phase.samples.push({x:v.x,z:v.z,moves:v.moves,rejected:v.rejected,supportError:v.supportError,maxJump:v.maxJump});
      phase.last=v;save();
      if(v[axis]>=goal-1e-6){phase.result='reached';break}
      if(v.rejected>=start.rejected+12){phase.result='rejected';break}
      await p.waitForTimeout(250);
     }
     phase.result ||= 'timeout';
    }finally{await touch('touchEnd',[])}
    await p.waitForTimeout(500);phase.end=(await state()).free;await p.waitForTimeout(500);
    assert.deepEqual((await state()).free,phase.end);
    assert(phase.end.audit.every(v=>v.x>=0&&v.x<=2.3&&v.z>=2.2&&v.z<=5.4));assert(phase.end.maxJump<=.15);
    save();return phase;
   }
   const approach=await drive('z',targetZ,0,1);
   if(approach.result!=='reached'){row.status='approach-'+approach.result;row.diagnostic='No east crossing proven; retain old boundary';}
   else{
    const crossing=await drive('x',2.3,1,0);row.status=crossing.result;
    if(crossing.end.supportError>1e-5)row.status='support-rejected';
    row.reached=row.status==='reached';row.blockedSafely=row.status==='rejected'&&crossing.end.supportError<=1e-5;
    if(row.blockedSafely)assert(crossing.end.rejected>=crossing.start.rejected+12);
   }
   row.events=await p.evaluate(()=>window.stickEvents);row.errors=errors;row.final=(await state()).free;
   assert.deepEqual(errors,[]);await p.screenshot({path:out+'/row-'+targetZ+'.png'});await p.evaluate(()=>lab.dispose());save();
  }catch(e){row.status='failed';row.error=String(e);row.final=await state().catch(()=>null);save()}finally{await p.close()}
 }
 report.status='measured';report.allReached=report.routes.every(v=>v.reached);report.allConclusive=report.routes.every(v=>v.reached||v.blockedSafely);save();
 if(!report.allConclusive)process.exitCode=1;
}finally{save();await browser.close();server.close()}
