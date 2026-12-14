import fs from 'node:fs';import http from 'node:http';import assert from 'node:assert/strict';import {chromium} from 'playwright';
const out='art-reset-xii-output',sizes=JSON.parse(fs.readFileSync(out+'/sizes.json')),tree=JSON.parse(fs.readFileSync(out+'/tree-source.json'));
const report={sizes,tree,tracks:{},environment:'system Chrome / SwiftShader software WebGL; no physical mobile GPU claim'};
const server=http.createServer((req,res)=>{const n=new URL(req.url,'http://localhost').pathname.slice(1);if(!['roam','perf','art','baseline'].includes(n)){res.writeHead(404);res.end();return}res.setHeader('Content-Type','text/html');res.end(fs.readFileSync(n==='baseline'?'xi-baseline/mobile.html':out+'/'+n+'.html'))});await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
const b=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const url='http://127.0.0.1:'+server.address().port+'/';const save=()=>fs.writeFileSync(out+'/report.json',JSON.stringify(report,null,2));
function pctl(a,p){const s=[...a].sort((x,y)=>x-y);return s[Math.min(s.length-1,Math.floor(s.length*p))]??null}
async function open(name,qs='',mobile=false){const page=await b.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,hasTouch:mobile,isMobile:mobile});const errors=[];page.on('pageerror',e=>errors.push(String(e)));await page.route('**/*',r=>{const u=new URL(r.request().url());return u.hostname==='127.0.0.1'||['data:','blob:'].includes(u.protocol)?r.continue():r.abort()});await page.goto(url+name+'?repair=1&stoneHarmony=1&floorCache=1&'+qs);await page.waitForFunction(()=>window.lab?.ready(),null,{timeout:60000});return {page,errors}}
async function run(name,fn){try{report.tracks[name]=await fn()}catch(e){report.tracks[name]={status:'failed',error:String(e)};process.exitCode=1}finally{save()}}
try{
 await run('roam',async()=>{
  assert(sizes.roam<=1430000);const {page,errors}=await open('roam','roam=1&verifyRoam=1',true);
  const audit={};try{
   await page.locator('#gardenSound').tap();await page.waitForFunction(()=>lab.audioState().state==='running'&&lab.pcm().some(x=>Math.abs(x)>1e-6),null,{timeout:30000});
   const d=await page.context().newCDPSession(page),box=await page.locator('#gardenStick').boundingBox(),x=box.x+box.width*.48,y=box.y+box.height*.42;
   const touch=(type,points)=>d.send('Input.dispatchTouchEvent',{type,touchPoints:points});
   const start=()=>touch('touchStart',[{x,y,id:1}]);
   const move=(dx,dy)=>touch('touchMove',[{x:x+dx,y:y+dy,id:1}]);
   const stop=()=>touch('touchEnd',[]);
   const state=()=>page.evaluate(()=>lab.stats().free);
   audit.start=await state();await start();await move(0,45);await page.waitForFunction(z=>lab.stats().free.z>z+.35,audit.start.z,{timeout:25000});await stop();
   audit.forward=await state();await page.waitForTimeout(500);assert.deepEqual(await state(),audit.forward);
   await start();await move(45,0);await page.waitForFunction(x=>lab.stats().free.x>x+.25,audit.forward.x,{timeout:25000});await stop();
   audit.side=await state();await start();await move(-45,0);await page.waitForFunction(x=>lab.stats().free.x<x-.20,audit.side.x,{timeout:25000});await touch('touchCancel',[]);
   audit.cancel=await state();await page.waitForTimeout(500);assert.deepEqual(await state(),audit.cancel);
   // Walk into a boundary and confirm bounded coordinates, then release.
   await start();await move(0,45);await page.waitForTimeout(2500);await stop();audit.boundary=await state();
   assert(audit.boundary.x>=0&&audit.boundary.x<=1.85&&audit.boundary.z>=2.2&&audit.boundary.z<=5.4);
   assert(audit.boundary.moves>15&&audit.boundary.maxJump<=.15&&audit.boundary.supportError<=1e-5);
   assert(audit.boundary.audit.every(p=>p.x>=0&&p.x<=1.85&&p.z>=2.2&&p.z<=5.4));
   const oldYaw=await page.evaluate(()=>lab.stats().yaw);await touch('touchStart',[{x:700,y:200,id:2}]);await touch('touchMove',[{x:760,y:210,id:2}]);await stop();assert.notEqual(await page.evaluate(()=>lab.stats().yaw),oldYaw);
   await page.screenshot({path:out+'/roam.png'});audit.audio=await page.evaluate(()=>({state:lab.audioState(),pcm:lab.pcm()}));assert(audit.audio.state.steps>0);
   assert.deepEqual(errors,[]);await page.evaluate(()=>lab.dispose());return {status:'pass',audit,scope:'bounded front court, separate certified corridor, no full-map collision claim'};
  }catch(e){fs.writeFileSync(out+'/roam-partial.json',JSON.stringify({audit,errors,error:String(e),last:await page.evaluate(()=>lab.stats()).catch(()=>null)},null,2));throw e}finally{await page.close()}
 });
 await run('performance',async()=>{
   assert(sizes.perf<=1430000);const rows=[];
   for(const [i,f] of [0,1,0].entries()){
    const {page,errors}=await open('perf','probe=1&fixedDt=1&staticMatrix='+f);
    try{await page.evaluate(()=>lab.probeStart());await page.keyboard.press('w');await page.waitForFunction(()=>{const s=lab.stats().entry;return s.done||s.blocked},null,{timeout:90000});await page.evaluate(()=>lab.probeStop());await page.waitForTimeout(800);
     const {stats,data}=await page.evaluate(()=>({stats:lab.stats(),data:lab.probeData()}));assert(stats.entry.done&&!stats.entry.blocked);assert(stats.entry.steps.every(s=>s.jump<=.15&&s.upperBodyBoxHits===0));assert(data.timer&&data.gpu.length>=5&&data.disjoint===0);assert.deepEqual(errors,[]);
     await page.locator('canvas').screenshot({path:out+'/perf-'+i+'.png'});
     rows.push({f,frozen:stats.frozen,steps:stats.entry.steps,cpuP50:pctl(data.cpu,.5),gpuP50:pctl(data.gpu,.5),gpuP95:pctl(data.gpu,.95),data});
    }finally{await page.close()}
   }
   assert.deepEqual(rows[0].steps,rows[1].steps);assert.deepEqual(rows[0].steps,rows[2].steps);assert(rows[1].frozen>0);
   const a=(rows[0].cpuP50+rows[2].cpuP50)/2,gain=a>0?1-rows[1].cpuP50/a:0;return {status:'measured',rows,gain,adopt:false,reason:'require independent pixel equality and stable meaningful measured gain'};
 });
 for(const mode of ['none','grass','water','tree','none']){
  const name=mode==='none'?(report.tracks.art_none?'art_none_repeat':'art_none'):'art_'+mode;
  await run(name,async()=>{
   if(sizes.art>1430000)return {status:'rejected-html-budget'};
   if(mode==='tree'&&tree.status!=='source-only; visual acceptance pending')return {status:'source-unavailable'};
   const {page,errors}=await open('art','art='+mode);
   try{await page.locator('canvas').screenshot({path:out+'/'+name+'.png'});const stats=await page.evaluate(()=>lab.stats());assert.equal(stats.artMode,mode);assert.deepEqual(errors,[]);if(mode==='tree')assert(stats.tree?.instances===2);return {status:'visual-review-required',stats}}finally{await page.close()}
  });
 }
}finally{save();await b.close();server.close()}
