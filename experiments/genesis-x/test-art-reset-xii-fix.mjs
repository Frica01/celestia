import fs from 'node:fs';import http from 'node:http';import assert from 'node:assert/strict';import {chromium} from 'playwright';
const out='art-reset-xii-fix-output',sizes=JSON.parse(fs.readFileSync(out+'/sizes.json')),tree=JSON.parse(fs.readFileSync(out+'/tree-source.json'));
const report={sizes,tree,tracks:{},environment:'system Chrome / SwiftShader software WebGL; no physical mobile GPU claim'};
const server=http.createServer((req,res)=>{const n=new URL(req.url,'http://localhost').pathname.slice(1);if(!['perf','art','tree','baseline'].includes(n)){res.writeHead(404);res.end();return}res.setHeader('Content-Type','text/html');res.end(fs.readFileSync(n==='baseline'?'xi-baseline/mobile.html':out+'/'+n+'.html'))});await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
const b=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const url='http://127.0.0.1:'+server.address().port+'/';const save=()=>fs.writeFileSync(out+'/report.json',JSON.stringify(report,null,2));
function pctl(a,p){const s=[...a].sort((x,y)=>x-y);return s[Math.min(s.length-1,Math.floor(s.length*p))]??null}
async function open(name,qs='',mobile=false){const page=await b.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,hasTouch:mobile,isMobile:mobile});const errors=[];page.on('pageerror',e=>errors.push(String(e)));await page.route('**/*',r=>{const u=new URL(r.request().url());return u.hostname==='127.0.0.1'||['data:','blob:'].includes(u.protocol)?r.continue():r.abort()});await page.goto(url+name+'?repair=1&stoneHarmony=1&floorCache=1&'+qs);await page.waitForFunction(()=>window.lab?.ready(),null,{timeout:60000});return {page,errors}}
async function run(name,fn){try{report.tracks[name]=await fn()}catch(e){report.tracks[name]={status:'failed',error:String(e)};process.exitCode=1}finally{save()}}
try{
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
   fs.writeFileSync(out+'/matrix-raw.json',JSON.stringify(rows,null,2));assert.deepEqual(rows[0].steps,rows[1].steps);assert.deepEqual(rows[0].steps,rows[2].steps);assert(rows[1].frozen>0);
   const a=(rows[0].cpuP50+rows[2].cpuP50)/2,gain=a>0?1-rows[1].cpuP50/a:0;return {status:'measured',rows,gain,adopt:false,reason:'require independent pixel equality and stable meaningful measured gain'};
 });
 for(const mode of ['none','grass','water','tree','none']){
  const name=mode==='none'?(report.tracks.art_none?'art_none_repeat':'art_none'):'art_'+mode;
  await run(name,async()=>{
   if((mode==='tree'?sizes.tree:sizes.art)>1430000)return {status:'rejected-html-budget'};
   if(mode==='tree'&&tree.status!=='source-only')return {status:'source-unavailable'};
   const {page,errors}=await open(mode==='tree'?'tree':'art','art='+mode);
   try{await page.locator('canvas').screenshot({path:out+'/'+name+'.png'});const stats=await page.evaluate(()=>lab.stats());if(mode!=='tree')assert.equal(stats.artMode,mode);assert.deepEqual(errors,[]);if(mode==='tree'){assert(stats.tree?.instances===2);assert(stats.tree.sourceSha256===tree.sha256);assert(stats.tree.locations.every(p=>p.contactError<1e-5))}return {status:'visual-review-required',stats}}finally{await page.close()}
  });
 }
}finally{save();await b.close();server.close()}
