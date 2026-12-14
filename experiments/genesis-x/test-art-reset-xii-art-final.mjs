import fs from 'node:fs';import http from 'node:http';import assert from 'node:assert/strict';import {chromium} from 'playwright';import crypto from 'node:crypto';
const out='art-reset-xii-art-final-output',candidate=out+'/art.html',base='xii-original/roam.html';
const report={bytes:fs.statSync(candidate).size,sha256:crypto.createHash('sha256').update(fs.readFileSync(candidate)).digest('hex'),views:[],status:'pending'};const save=()=>fs.writeFileSync(out+'/art-report.json',JSON.stringify(report,null,2));save();
if(report.bytes>1430000){report.status='rejected-budget';save();process.exit(0)}
const server=http.createServer((q,r)=>{r.setHeader('Content-Type','text/html');r.end(fs.readFileSync(q.url.startsWith('/base')?base:candidate))});await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
const b=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 for(const mode of ['base','none','grass','water','tree','all','none-repeat']){
  const page=await b.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,hasTouch:true,isMobile:true});const errors=[];page.on('pageerror',e=>errors.push(String(e)));
  try{
   await page.route('**/*',r=>{const u=new URL(r.request().url());return u.hostname==='127.0.0.1'||['data:','blob:'].includes(u.protocol)?r.continue():r.abort()});
   await page.goto('http://127.0.0.1:'+server.address().port+'/'+(mode==='base'?'base':'art')+'?repair=1&stoneHarmony=1&floorCache=1&roam=1&art='+ (mode==='none-repeat'?'none':mode));await page.waitForFunction(()=>window.lab?.ready(),null,{timeout:60000});
   await page.waitForTimeout(500);const first=await page.evaluate(()=>lab.stats());await page.locator('canvas').screenshot({path:out+'/'+mode+'-front.png'});
   await page.mouse.move(650,200);await page.mouse.down();await page.mouse.move(790,210,{steps:4});await page.mouse.up();await page.waitForFunction(y=>lab.stats().yaw!==y,first.yaw);await page.waitForTimeout(700);
   const second=await page.evaluate(()=>lab.stats());await page.locator('canvas').screenshot({path:out+'/'+mode+'-side.png'});
   assert.deepEqual(errors,[]);assert(second.gpu.failed===0);
   if(mode==='tree'||mode==='all'){assert(second.tree?.instances===2);assert(second.tree.triangles===196);assert(second.tree.locations.every(p=>p.contactError<1e-5))}
   if(mode==='all'){await page.locator('#gardenSound').tap();await page.waitForFunction(()=>lab.audioState().state==='running'&&lab.pcm().some(x=>Math.abs(x)>1e-6),null,{timeout:30000});const d=await page.context().newCDPSession(page),box=await page.locator('#gardenStick').boundingBox(),x=box.x+box.width*.5,y=box.y+box.height*.5;await d.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id:1}]});await d.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y+42,id:1}]});await page.waitForFunction(z=>Math.hypot(lab.stats().free.x-z.x,lab.stats().free.z-z.z)>.15,second.free,{timeout:20000});await d.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});report.integration={free:await page.evaluate(()=>lab.stats().free),audio:await page.evaluate(()=>({state:lab.audioState(),pcm:lab.pcm()}))}}
   report.views.push({mode,first,second});save();await page.evaluate(()=>lab.dispose())
  }finally{await page.close()}
 }
 report.status='visual-review-required';save();
}catch(e){report.status='failed';report.error=String(e);save();throw e}finally{await b.close();server.close()}
