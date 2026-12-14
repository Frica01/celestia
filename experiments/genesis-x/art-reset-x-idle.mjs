import fs from 'node:fs';
import http from 'node:http';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {chromium} from 'playwright';
const file='experiments/genesis-x/art-reset-iii-garden.js',original=fs.readFileSync(file,'utf8');
const out='art-reset-x-idle-output';fs.mkdirSync(out,{recursive:true});
let source=original;
function patch(a,b){assert.equal(source.split(a).length,2,'patch anchor: '+a);source=source.replace(a,b)}
patch('let yaw=.13','let wake=()=>{},walking=false;let yaw=.13');
patch('target.set(0,1.4,-.4);dirty=true}','target.set(0,1.4,-.4);dirty=true;wake()}');
patch('inputs.shift();dirty=true};','inputs.shift();dirty=true;wake()};');
patch('cam.updateProjectionMatrix();dirty=true});','cam.updateProjectionMatrix();dirty=true;wake()});');
patch("if(e.key==='w'||e.key==='W')traversal.start()","if(e.key==='w'||e.key==='W'){traversal.start();walking=true;wake()}");
patch('function loop(t){if(closed)return;','function loop(t){raf=0;if(closed)return;');
patch('if(traversal.tick(dt))dirty=true;','if(traversal.tick(dt))dirty=true;else walking=false;');
patch('dirty=false}raf=requestAnimationFrame(loop)}window.lab=','dirty=false}if(dirty||!ready||walking||measuring||queue.stats().pending||pending.length)raf=requestAnimationFrame(loop)}wake=()=>{if(!closed&&!raf){last=0;raf=requestAnimationFrame(loop)}};window.lab=');
patch('disjoint=0;measuring=true;dirty=true},probeStop','disjoint=0;measuring=true;dirty=true;wake()},probeStop');
patch('return true}};raf=requestAnimationFrame(loop)}main()','return true}};wake()}main()');
try{
 fs.writeFileSync(file,source);
 const p=spawnSync(process.execPath,['experiments/genesis-x/build-art-reset-iii.mjs'],{stdio:'inherit'});
 assert.equal(p.status,0);
 fs.copyFileSync('art-reset-iii-output/three.html',out+'/candidate.html');
}finally{fs.writeFileSync(file,original)}
const baseline='ix-baseline/three.html';
assert(fs.statSync(out+'/candidate.html').size<=1430000);
const server=http.createServer((req,res)=>{
 res.setHeader('Content-Type','text/html');
 res.end(fs.readFileSync(req.url.startsWith('/candidate')?out+'/candidate.html':baseline));
});
await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
const browser=await chromium.launch({headless:true,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const results=[];
try{
 for(const [i,mode] of ['baseline','candidate','baseline'].entries()){
  const page=await browser.newPage({viewport:{width:960,height:540}});
  const errors=[];page.on('pageerror',e=>errors.push(String(e)));
  await page.addInitScript(()=>{
   const raf=window.requestAnimationFrame.bind(window);
   window.__frames=0;window.requestAnimationFrame=cb=>raf(t=>{window.__frames++;cb(t)});
  });
  await page.goto('http://127.0.0.1:'+server.address().port+'/'+mode+'?repair=1&stoneHarmony=1');
  await page.waitForFunction(()=>window.lab?.ready(),{},{timeout:60000});
  await page.waitForTimeout(500);
  const a=await page.evaluate(()=>({frames:window.__frames,stats:lab.stats()}));
  await page.locator('canvas').screenshot({path:out+'/'+i+'-idle.png'});
  await page.waitForTimeout(1800);
  const b=await page.evaluate(()=>({frames:window.__frames,stats:lab.stats()}));
  const dragTime=await page.evaluate(()=>performance.now());
  await page.mouse.move(450,270);await page.mouse.down();await page.mouse.move(510,280,{steps:3});await page.mouse.up();
  await page.waitForFunction(n=>lab.stats().seq>n&&lab.stats().gpu.lastCompletedInput>=lab.stats().seq,b.stats.seq,{timeout:10000});
  const c=await page.evaluate(()=>({now:performance.now(),stats:lab.stats()}));
  assert.notEqual(c.stats.yaw,b.stats.yaw);
  await page.setViewportSize({width:800,height:450});
  await page.waitForFunction(()=>lab.stats().buffer[0]===800&&lab.stats().gpu.pending===0,{},{timeout:10000});
  await page.locator('button').click();
  await page.waitForFunction(()=>lab.stats().dist===12&&lab.stats().gpu.pending===0,{},{timeout:10000});
  await page.keyboard.press('w');
  await page.waitForFunction(()=>lab.stats().entry.done||lab.stats().entry.blocked,{},{timeout:90000});
  const entry=await page.evaluate(()=>lab.stats().entry);
  assert(entry.done&&!entry.blocked);
  assert(entry.steps.every(s=>s.jump<=.15&&s.upperBodyBoxHits===0));
  assert.equal(await page.evaluate(()=>lab.stats().gpu.failed),0);
  assert.deepEqual(errors,[]);
  results.push({mode,rafIdle:b.frames-a.frames,idleDraws:b.stats.draws-a.stats.draws,dragLatencyMs:c.now-dragTime,traversalSamples:entry.steps.length});
  await page.evaluate(()=>lab.dispose());await page.close();
  fs.writeFileSync(out+'/report.json',JSON.stringify({results,environment:'SwiftShader software WebGL; idle scheduling not GPU FPS'},null,2));
 }
 assert(results[1].rafIdle<=2&&results[0].rafIdle>20&&results[2].rafIdle>20);
 assert(results.every(x=>x.idleDraws===0));
}finally{await browser.close();server.close()}
