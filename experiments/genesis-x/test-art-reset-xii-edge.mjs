import fs from 'node:fs';import http from 'node:http';import assert from 'node:assert/strict';import {chromium} from 'playwright';
const out='xii-boundary-output';fs.mkdirSync(out,{recursive:true});const html='xii-original/roam.html';
const server=http.createServer((q,r)=>{r.setHeader('Content-Type','text/html');r.end(fs.readFileSync(html))});await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
const b=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const report={status:'pending',edges:[],scope:'original XII HTML; exact front-court bounds with trusted touch, not full-map safety'};const save=()=>fs.writeFileSync(out+'/report.json',JSON.stringify(report,null,2));let page;
try{
 page=await b.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,hasTouch:true,isMobile:true});const errors=[];page.on('pageerror',e=>errors.push(String(e)));
 await page.route('**/*',r=>{const u=new URL(r.request().url());return u.hostname==='127.0.0.1'||['data:','blob:'].includes(u.protocol)?r.continue():r.abort()});
 await page.goto('http://127.0.0.1:'+server.address().port+'/?repair=1&stoneHarmony=1&floorCache=1&roam=1&verifyRoam=1');await page.waitForFunction(()=>window.lab?.ready(),null,{timeout:60000});
 const d=await page.context().newCDPSession(page),box=await page.locator('#gardenStick').boundingBox(),x=box.x+box.width*.5,y=box.y+box.height*.5;
 const state=()=>page.evaluate(()=>lab.stats().free);
 const yaw=await page.evaluate(()=>lab.stats().yaw);
 const touch=(type,pts)=>d.send('Input.dispatchTouchEvent',{type,touchPoints:pts});
 async function edge(axis,goal,dx,dz){
   const start=await state(),sx=dx*Math.cos(yaw)-dz*Math.sin(yaw),sy=dx*Math.sin(yaw)+dz*Math.cos(yaw);
   await touch('touchStart',[{x,y,id:1}]);await touch('touchMove',[{x:x+sx*48,y:y+sy*48,id:1}]);
   try{
    await page.waitForFunction(([axis,goal])=>Math.abs(lab.stats().free[axis]-goal)<1e-6,[axis,goal],{timeout:60000});
    const at=await state();await page.waitForTimeout(1000);const held=await state();assert(Math.abs(held[axis]-goal)<1e-6);await touch('touchEnd',[]);await page.waitForTimeout(400);const end=await state();
    assert.deepEqual(end,held);assert(end.audit.every(p=>p.x>=0&&p.x<=1.85&&p.z>=2.2&&p.z<=5.4));assert(end.maxJump<=.15&&end.supportError<=1e-5);
    report.edges.push({axis,goal,start:{x:start.x,z:start.z},at:{x:at.x,z:at.z},held:{x:held.x,z:held.z},end:{x:end.x,z:end.z},moves:end.moves,rejected:end.rejected,maxJump:end.maxJump,supportError:end.supportError});save();
   }finally{await touch('touchEnd',[]).catch(()=>{})}
 }
 await edge('z',5.4,0,1);await edge('x',1.85,1,0);await edge('x',0,-1,0);await edge('z',2.2,0,-1);
 report.final=await state();assert.deepEqual(errors,[]);await page.screenshot({path:out+'/edge.png'});await page.evaluate(()=>lab.dispose());report.status='pass';save();
}catch(e){report.status='failed';report.error=String(e);if(page)report.last=await page.evaluate(()=>lab.stats().free).catch(()=>null);save();throw e}finally{await b.close();server.close()}
