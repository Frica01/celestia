import fs from 'node:fs';import http from 'node:http';import assert from 'node:assert/strict';import {chromium} from 'playwright';
const out='xv-connected-output';fs.mkdirSync(out,{recursive:true});const report={status:'pending',phases:[],scope:'new connected multi-turn round trip on exact XIV published HTML; wide remains experimental'};const save=()=>fs.writeFileSync(out+'/report.json',JSON.stringify(report,null,2));save();
const raw=fs.readFileSync('xiv-exact/art.html'),server=http.createServer((q,r)=>{r.setHeader('Content-Type','text/html');r.end(raw)});await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
const b=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});let page;
try{
 page=await b.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,hasTouch:true,isMobile:true});const errors=[];page.on('pageerror',e=>errors.push(String(e)));
 await page.route('**/*',r=>{const u=new URL(r.request().url());return u.hostname==='127.0.0.1'||['data:','blob:'].includes(u.protocol)?r.continue():r.abort()});
 await page.goto('http://127.0.0.1:'+server.address().port+'/?repair=1&stoneHarmony=1&floorCache=1&roam=1&art=landscape&shore=1&wide=1&verifyRoam=1');await page.waitForFunction(()=>window.lab?.ready(),null,{timeout:60000});
 const state=()=>page.evaluate(()=>({free:lab.stats().free,audio:lab.audioState(),pcm:lab.pcm(),draws:lab.stats().draws,yaw:lab.stats().yaw}));
 const initial=await state();if(initial.audio.state!=='running'||!initial.audio.enabled)await page.locator('#gardenSound').tap();
 await page.waitForFunction(()=>lab.audioState().state==='running'&&lab.audioState().enabled&&lab.pcm().some(v=>Math.abs(v)>1e-6),null,{timeout:30000});
 report.start=await state();const box=await page.locator('#gardenStick').boundingBox(),x=box.x+box.width*.5,y=box.y+box.height*.5,d=await page.context().newCDPSession(page),yaw=report.start.yaw;
 const touch=(type,pts)=>d.send('Input.dispatchTouchEvent',{type,touchPoints:pts});
 async function leg(name,axis,goal,dx,dz){
  const start=await state(),sign=dx||dz,sx=dx*Math.cos(yaw)-dz*Math.sin(yaw),sy=dx*Math.sin(yaw)+dz*Math.cos(yaw),row={name,axis,goal,start,samples:[]};report.phases.push(row);save();
  await touch('touchStart',[{x,y,id:1}]);await touch('touchMove',[{x:x+48*sx,y:y+48*sy,id:1}]);
  try{
   const deadline=Date.now()+35000;
   while(Date.now()<deadline){
    const v=(await state()).free;row.samples.push({x:v.x,z:v.z,moves:v.moves,rejected:v.rejected});row.last=v;save();
    if(sign*(v[axis]-goal)>=-1e-6){row.result='reached';break}
    if(v.rejected>=start.free.rejected+12){row.result='blocked';break}
    await page.waitForTimeout(180);
   }row.result ||= 'timeout';
  }finally{await touch('touchEnd',[])}
  await page.waitForTimeout(500);row.end=await state();await page.waitForTimeout(400);assert.deepEqual((await state()).free,row.end.free);
  assert(row.end.free.maxJump<=.15&&row.end.free.supportError<=1e-5&&row.end.free.audit.every(v=>v.x>=0&&v.x<=2.3&&v.z>=2.2&&v.z<=5.4));
  assert(row.end.audio.enabled&&row.end.audio.state==='running');await page.screenshot({path:out+'/'+name+'.png'});save();return row.result==='reached';
 }
 for(const args of [['north-approach','z',4.25,0,1],['east','x',2.3,1,0],['north-edge','z',5.4,0,1],['west-return','x',.6,-1,0],['south-return','z',2.2,0,-1]]){
  if(!await leg(...args))break;
 }
 report.end=await state();report.roundTrip=report.phases.length===5&&report.phases.every(v=>v.result==='reached');report.status=report.roundTrip?'pass':'measured-incomplete';assert.deepEqual(errors,[]);
 if(report.roundTrip)assert(Math.abs(report.end.free.x-report.start.free.x)<.25&&Math.abs(report.end.free.z-report.start.free.z)<1e-6);
 await page.evaluate(()=>lab.dispose());save();
}catch(e){report.status='failed';report.error=String(e);if(page)report.last=await page.evaluate(()=>lab.stats().free).catch(()=>null);save();throw e}finally{save();await b.close();server.close()}
