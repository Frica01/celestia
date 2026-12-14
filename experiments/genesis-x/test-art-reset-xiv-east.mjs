import fs from 'node:fs';import http from 'node:http';import assert from 'node:assert/strict';import {chromium} from 'playwright';
const out='xiv-east-output';fs.mkdirSync(out,{recursive:true});const report={status:'pending',routes:[],scope:'two new east-strip cross sections; not full-map safety'};
const save=()=>fs.writeFileSync(out+'/report.json',JSON.stringify(report,null,2));
const raw=fs.readFileSync('xiii-exact/art.html'),server=http.createServer((q,r)=>{r.setHeader('Content-Type','text/html');r.end(raw)});await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 for(const z of [3.25,4.25]){
  const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,hasTouch:true,isMobile:true});const errors=[];page.on('pageerror',e=>errors.push(String(e)));
  try{
   await page.route('**/*',r=>{const u=new URL(r.request().url());return u.hostname==='127.0.0.1'||['data:','blob:'].includes(u.protocol)?r.continue():r.abort()});
   await page.goto('http://127.0.0.1:'+server.address().port+'/?repair=1&stoneHarmony=1&floorCache=1&roam=1&wide=1&verifyRoam=1&fixedDt=1&art=landscape');await page.waitForFunction(()=>window.lab?.ready(),null,{timeout:60000});
   const box=await page.locator('#gardenStick').boundingBox(),x=box.x+box.width*.5,y=box.y+box.height*.5,d=await page.context().newCDPSession(page),yaw=await page.evaluate(()=>lab.stats().yaw);
   const state=()=>page.evaluate(()=>lab.stats().free),touch=(type,pts)=>d.send('Input.dispatchTouchEvent',{type,touchPoints:pts});
   const hold=async(dx,dz)=>{const sx=dx*Math.cos(yaw)-dz*Math.sin(yaw),sy=dx*Math.sin(yaw)+dz*Math.cos(yaw);await touch('touchStart',[{x,y,id:1}]);await touch('touchMove',[{x:x+48*sx,y:y+48*sy,id:1}])};
   const stop=()=>touch('touchEnd',[]);
   await hold(0,1);await page.waitForFunction(z=>lab.stats().free.z>=z,z,{timeout:60000});await stop();
   const start=await state();await hold(1,0);
   await page.waitForFunction(n=>lab.stats().free.x>=2.299999||lab.stats().free.rejected>=n+12,start.rejected,{timeout:60000});
   const at=await state();await page.waitForTimeout(700);await stop();const end=await state();await page.waitForTimeout(400);assert.deepEqual(await state(),end);
   assert(end.maxJump<=.15&&end.supportError<=1e-5&&end.audit.every(v=>v.x>=0&&v.x<=2.3&&v.z>=2.2&&v.z<=5.4));assert.deepEqual(errors,[]);
   const reached=end.x>=2.299999;assert(reached||end.rejected>=start.rejected+12);report.routes.push({targetZ:z,start,at,end,reached,blockedSafely:!reached});save();await page.screenshot({path:out+'/row-'+z+'.png'});await page.evaluate(()=>lab.dispose());
  }finally{await page.close()}
 }
 report.status='measured';report.allReached=report.routes.every(v=>v.reached);save()
}catch(e){report.status='failed';report.error=String(e);save();throw e}finally{await browser.close();server.close()}
