import fs from 'node:fs';import http from 'node:http';import assert from 'node:assert/strict';import {chromium} from 'playwright';
const out='art-reset-xi-output',sizes=JSON.parse(fs.readFileSync(out+'/sizes.json')),tree=JSON.parse(fs.readFileSync(out+'/tree-report.json'));
const result={sizes,tree,tracks:{},environment:'software SwiftShader; not physical mobile GPU'};
const server=http.createServer((req,res)=>{const n=new URL(req.url,'http://localhost').pathname.slice(1);if(!['perf','tree','mobile','baseline'].includes(n)){res.writeHead(404);res.end();return}res.setHeader('Content-Type','text/html');res.end(fs.readFileSync(n==='baseline'?'xi-baseline/candidate.html':out+'/'+n+'.html'))});
await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
const b=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
const url='http://127.0.0.1:'+server.address().port+'/';
function save(){fs.writeFileSync(out+'/report.json',JSON.stringify(result,null,2))}
function med(a){const v=[...a].sort((a,b)=>a-b);return v[Math.floor(v.length/2)]??null}
async function open(name,qs='',mobile=false){const page=await b.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,hasTouch:mobile,isMobile:mobile});const errors=[];page.on('pageerror',e=>errors.push(String(e)));await page.route('**/*',r=>{const u=new URL(r.request().url());return u.hostname==='127.0.0.1'||['data:','blob:'].includes(u.protocol)?r.continue():r.abort()});await page.goto(url+name+'?repair=1&stoneHarmony=1&'+qs);await page.waitForFunction(()=>window.lab?.ready(),{},{timeout:60000});return {page,errors}}
async function run(name,fn){try{result.tracks[name]=await fn()}catch(e){result.tracks[name]={status:'failed',error:String(e)};process.exitCode=1}finally{save()}}
try{
 await run('performance',async()=>{
  assert(sizes.perf<=1430000);const rows=[];
  for(const [i,cache] of [0,1,0].entries()){
   const {page,errors}=await open('perf','probe=1&fixedDt=1&floorCache='+cache);
   try{await page.evaluate(()=>lab.probeStart());await page.keyboard.press('w');await page.waitForFunction(()=>{const s=lab.stats().entry;return s.done||s.blocked},{},{timeout:90000});await page.evaluate(()=>lab.probeStop());await page.waitForTimeout(800);
   const {entry,data}=await page.evaluate(()=>({entry:lab.stats().entry,data:lab.probeData()}));
   assert(entry.done&&!entry.blocked);assert(entry.steps.every(s=>s.jump<=.15&&s.upperBodyBoxHits===0));assert.deepEqual(errors,[]);
   assert(data.timer&&data.gpu.length>=5&&data.disjoint===0&&data.tickCpu.length>=100);
   await page.locator('canvas').screenshot({path:out+'/perf-'+i+'.png'});
   rows.push({cache,entry,medianTickMs:med(data.tickCpu),medianGpuMs:med(data.gpu),data});
   }finally{await page.close()}
  }
  assert.deepEqual(rows[0].entry.steps,rows[1].entry.steps);assert.deepEqual(rows[0].entry.steps,rows[2].entry.steps);
  const baseline=(rows[0].medianTickMs+rows[2].medianTickMs)/2,gain=baseline>0?1-rows[1].medianTickMs/baseline:0;
  return {status:'measured',rows,gain,adopt:rows[1].entry.floorHits>0&&gain>=.10};
 });
 await run('tree',async()=>{
  if(!tree.chosen)return {status:'rejected-budget-or-silhouette'};
  if(sizes.tree>1430000)return {status:'rejected-html-budget'};
  const {page,errors}=await open('tree');
  try{await page.locator('canvas').screenshot({path:out+'/tree-garden.png'});assert.deepEqual(errors,[]);return {status:'visual-review-required',chosen:tree.chosen,bytes:sizes.tree}}finally{await page.close()}
 });
 await run('mobile',async()=>{
  if(sizes.mobile>1430000)return {status:'rejected-html-budget'};
  const {page,errors}=await open('mobile','',true);
  try{
   await page.locator('#gardenSound').tap();
   await page.waitForFunction(()=>lab.audioState().state==='running',null,{timeout:30000});
   await page.waitForTimeout(800);
   const audio=await page.evaluate(()=>({state:lab.audioState(),pcm:lab.pcm()}));
   assert(audio.pcm.some(x=>Math.abs(x)>1e-6));
   const d=await page.context().newCDPSession(page),box=await page.locator('#corridorWalk').boundingBox();
   await d.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:box.x+box.width/2,y:box.y+box.height/2}]});
   await page.waitForFunction(()=>lab.stats().entry.z<1.5,null,{timeout:20000});
   await d.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
   await page.waitForTimeout(400);const stopped=await page.evaluate(()=>lab.stats().entry.z);
   await page.waitForTimeout(500);assert.equal(await page.evaluate(()=>lab.stats().entry.z),stopped);
   await d.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:box.x+box.width/2,y:box.y+box.height/2}]});
   await page.waitForFunction(()=>{const e=lab.stats().entry;return e.done||e.blocked},null,{timeout:90000});
   await d.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
   const end=await page.evaluate(()=>({entry:lab.stats().entry,audio:lab.audioState()}));
   assert(end.entry.done&&!end.entry.blocked&&end.entry.steps.every(s=>s.jump<=.15&&s.upperBodyBoxHits===0));
   assert.deepEqual(errors,[]);
   await page.screenshot({path:out+'/mobile.png'});await page.evaluate(()=>lab.dispose());
   return {status:'corridor-touch-and-audio-pass',audio,end,stopped,scope:'one-direction certified corridor, not full joystick/free roam'};
  }finally{await page.close()}
 });
}finally{save();await b.close();server.close()}
