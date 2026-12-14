import fs from 'node:fs';import http from 'node:http';import assert from 'node:assert/strict';import {chromium} from 'playwright';
const out='art-reset-xi-mobile-fix-output',size=fs.statSync(out+'/mobile.html').size;assert(size<=1430000);
const server=http.createServer((req,res)=>{res.setHeader('Content-Type','text/html');res.end(fs.readFileSync(out+'/mobile.html'))});await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
const b=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const report={size,environment:'software WebGL with trusted CDP touch',status:'pending'};const save=()=>fs.writeFileSync(out+'/report.json',JSON.stringify(report,null,2));let page;
try{
 page=await b.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,hasTouch:true,isMobile:true});
 const errors=[];page.on('pageerror',e=>errors.push(String(e)));
 await page.addInitScript(()=>{const raf=window.requestAnimationFrame.bind(window);window.__frames=0;window.requestAnimationFrame=cb=>raf(t=>{window.__frames++;cb(t)})});
 await page.route('**/*',r=>{const u=new URL(r.request().url());return u.hostname==='127.0.0.1'||['data:','blob:'].includes(u.protocol)?r.continue():r.abort()});
 await page.goto('http://127.0.0.1:'+server.address().port+'/?repair=1&stoneHarmony=1&floorCache=1');await page.waitForFunction(()=>window.lab?.ready(),null,{timeout:60000});
 await page.waitForTimeout(500);const frames=await page.evaluate(()=>window.__frames);
 await page.locator('#gardenSound').tap();
 await page.waitForFunction(()=>lab.audioState().state==='running'&&lab.pcm().some(x=>Math.abs(x)>1e-6),null,{timeout:30000});
 await page.waitForTimeout(1000);
 report.idleAudio=await page.evaluate(()=>({state:lab.audioState(),pcm:lab.pcm(),frames:window.__frames}));save();
 assert(report.idleAudio.frames-frames<=2,'sound startup must not resume idle rendering');
 const d=await page.context().newCDPSession(page),box=await page.locator('#corridorWalk').boundingBox();
 const hold=()=>d.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:box.x+box.width/2,y:box.y+box.height/2}]});const release=()=>d.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 await hold();await page.waitForFunction(()=>lab.stats().entry.z<1.5,null,{timeout:20000});await release();await page.waitForTimeout(400);report.stopped=await page.evaluate(()=>lab.stats().entry.z);await page.waitForTimeout(500);assert.equal(await page.evaluate(()=>lab.stats().entry.z),report.stopped);
 await hold();await page.waitForFunction(()=>{const e=lab.stats().entry;return e.done||e.blocked},null,{timeout:90000});await release();
 report.end=await page.evaluate(()=>({entry:lab.stats().entry,audio:lab.audioState(),pcm:lab.pcm()}));save();
 assert(report.end.entry.done&&!report.end.entry.blocked);assert(report.end.entry.floorHits>0);assert(report.end.entry.steps.every(s=>s.jump<=.15&&s.upperBodyBoxHits===0));assert(report.end.audio.steps>0);
 await page.screenshot({path:out+'/mobile.png'});await page.locator('#gardenSound').tap();await page.waitForTimeout(700);
 report.mute=await page.evaluate(()=>({state:lab.audioState(),pcm:lab.pcm()}));assert(!report.mute.state.enabled&&report.mute.pcm.every(x=>Math.abs(x)<1e-4));
 await page.locator('#gardenSound').tap();await page.waitForFunction(()=>lab.audioState().enabled&&lab.pcm().some(x=>Math.abs(x)>1e-5),null,{timeout:10000});report.unmute=await page.evaluate(()=>({state:lab.audioState(),pcm:lab.pcm()}));assert.deepEqual(errors,[]);await page.evaluate(()=>lab.dispose());report.status='pass';save()
}catch(e){report.status='failed';report.error=String(e);if(page){try{report.diagnostic=await page.evaluate(()=>({state:lab.audioState(),pcm:lab.pcm(),entry:lab.stats().entry}))}catch{}}save();throw e}finally{await b.close();server.close()}
