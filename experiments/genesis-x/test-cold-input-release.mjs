import fs from 'node:fs';import http from 'node:http';import assert from 'node:assert/strict';import {chromium} from 'playwright';
const out='cold-release-proof';fs.mkdirSync(out,{recursive:true});
const server=http.createServer((q,r)=>{r.setHeader('Content-Type','text/html');r.end(fs.readFileSync('cold-accepted/art.html'))});
await new Promise(ok=>server.listen(0,'127.0.0.1',ok));const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const report={status:'pending',modes:[]};const save=()=>fs.writeFileSync(out+'/audio-regression.json',JSON.stringify(report,null,2));
try{
 for(const mode of ['landscape']){
  const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,isMobile:true,hasTouch:true});const errors=[];page.on('pageerror',e=>errors.push(String(e)));
  try{
   await page.route('**/*',r=>{const u=new URL(r.request().url());return u.hostname==='127.0.0.1'||['data:','blob:'].includes(u.protocol)?r.continue():r.abort()});
   await page.goto('http://127.0.0.1:'+server.address().port+'/?repair=1&stoneHarmony=1&floorCache=1&roam=1&shore=1&ridge=1&art='+mode);await page.waitForFunction(()=>window.lab?.ready(),null,{timeout:60000});
   await page.evaluate(()=>{window.audioEvents=[];document.querySelector('#gardenSound').addEventListener('click',()=>audioEvents.push('sound click'));});
   const state=()=>page.evaluate(()=>({audio:lab.audioState(),pcm:lab.pcm(),free:lab.stats().free,draws:lab.stats().draws,events:[...audioEvents]}));
   let initial=await state();if(initial.audio.state!=='running'||!initial.audio.enabled)await page.locator('#gardenSound').tap();
   await page.waitForFunction(()=>lab.audioState().state==='running'&&lab.audioState().enabled&&lab.pcm().some(v=>Math.abs(v)>1e-6),null,{timeout:30000});
   const before=await state();assert(before.audio.cold.installed&&!before.audio.cold.workerFailed);const box=await page.locator('#gardenStick').boundingBox(),x=box.x+box.width*.5,y=box.y+box.height*.5,d=await page.context().newCDPSession(page);
   await d.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id:1}]});
   await d.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y+48,id:1}]});
   await page.waitForFunction(z=>lab.stats().free.z>z+.55,before.free.z,{timeout:30000});
   await d.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await page.waitForTimeout(600);
   const after=await state();assert(after.audio.enabled&&after.audio.state==='running');assert(after.pcm.some(v=>Math.abs(v)>1e-6));assert(after.audio.steps>before.audio.steps);assert(after.audio.cold.installed&&after.audio.loops===4&&after.audio.music.loops===2);assert.equal(after.events.length,before.events.length);assert(after.free.maxJump<=.15);assert(after.free.wide===false&&after.free.fast===false);assert.equal(await page.evaluate(()=>lab.stats().artMode),'landscape');assert.equal(await page.evaluate(()=>lab.stats().shore?.triangles),384);assert.equal(await page.evaluate(()=>lab.stats().ridges?.closed),true);assert.equal(await page.evaluate(()=>lab.stats().ridges?.triangles),384);await page.waitForTimeout(500);const idle=await state();assert.deepEqual(idle.free,after.free);assert.equal(idle.draws,after.draws);
   await page.locator('#gardenSound').tap();await page.waitForTimeout(800);const mute=await state();assert(!mute.audio.enabled&&mute.pcm.every(v=>Math.abs(v)<1e-4));
   await page.locator('#gardenSound').tap();await page.waitForFunction(()=>lab.audioState().enabled&&lab.pcm().some(v=>Math.abs(v)>1e-6),null,{timeout:10000});const unmute=await state();
   assert.deepEqual(errors,[]);report.modes.push({mode,before,after,idle,mute,unmute});save();await page.evaluate(()=>lab.dispose());
  }finally{await page.close()}
 }
 report.status='pass';save()
}catch(e){report.status='failed';report.error=String(e);save();throw e}finally{await browser.close();server.close()}
