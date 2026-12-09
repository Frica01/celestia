'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),out=path.join(root,'evidence-world-union-offline-final');fs.mkdirSync(out,{recursive:true});const lock=JSON.parse(fs.readFileSync(path.join(root,'assets-lock.json')));for(const [n,m] of Object.entries(lock)){const b=fs.readFileSync(path.join(root,n));assert.equal(b.length,m.size,n);assert.equal(crypto.createHash('sha256').update(b).digest('hex'),m.sha256,n)}
const mime={'.html':'text/html','.js':'text/javascript','.json':'application/json','.css':'text/css','.glb':'model/gltf-binary','.txt':'text/plain','.svg':'image/svg+xml'};
const requests=[],requestUrls=[],refused=[],sockets=new Set();let cut=false;
const server=http.createServer((req,res)=>{const u=new URL(req.url,'http://localhost');if(cut){refused.push({path:u.pathname+u.search,method:req.method,at:Date.now()});req.socket.destroy();return}const rel=u.pathname.replace(/^\/celestia\//,''),name=rel.endsWith('/')?rel+'index.html':rel||'index.html',file=path.resolve(root,name);requests.push(name);requestUrls.push(u.pathname+u.search);if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);return res.end()}res.setHeader('Cache-Control','no-store');res.setHeader('Content-Type',mime[path.extname(file)]||'application/octet-stream');fs.createReadStream(file).pipe(res)});
server.on('connection',s=>{sockets.add(s);s.on('close',()=>sockets.delete(s))});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser,page;const report={checks:[],errors:[],snapshots:[],waypoints:[],touch:[],frames:[],requests};try{
browser=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});const context=await browser.newContext({viewport:{width:844,height:390},deviceScaleFactor:2,hasTouch:true,isMobile:true});page=await context.newPage();
page.on('pageerror',e=>report.errors.push(e.message));page.on('console',m=>{if(m.type()==='error')report.errors.push(m.text())});page.on('requestfailed',r=>report.errors.push(r.url()+' '+r.failure()?.errorText));report.httpErrors=[];page.on('response',r=>{if(r.status()>=400){report.httpErrors.push({url:r.url(),status:r.status()});report.errors.push('HTTP '+r.status()+' '+r.url())}});
await page.addInitScript(()=>{window.__touchEvents=[];for(const type of ['pointerdown','pointermove','pointerup','pointercancel'])addEventListener(type,e=>{if(e.isTrusted&&e.pointerType==='touch')window.__touchEvents.push({type,id:e.pointerId,target:e.target?.id,x:e.clientX,y:e.clientY,at:performance.now()})},{capture:true,passive:true})});


const base='http://127.0.0.1:'+server.address().port+'/celestia/';
await page.goto(base);await page.waitForFunction(()=>window.celestiaGateState?.().ready&&window.celestiaState?.().frames>15,{},{timeout:120000});
await page.waitForFunction(()=>!!navigator.serviceWorker.controller,{},{timeout:30000});
report.initial=await page.evaluate(()=>({state:window.celestiaState(),gate:window.celestiaGateState(),scope:navigator.serviceWorker.controller.scriptURL,engines:BABYLON.EngineStore.Instances.length}));assert.equal(report.initial.engines,1);assert.equal(report.initial.scope,base+'sw.js');assert.equal(report.initial.state.glError,0);
const shell='celestia-shell-world-union-i-v1',targets=['peach','snow'].map(child=>base+child+'/?union-offline-probe=1');
report.before=await page.evaluate(async({shell,targets})=>{const c=await caches.open(shell);return Promise.all(targets.map(async url=>({url,cached:!!(await c.match(url))})))},{shell,targets});assert(report.before.every(x=>!x.cached));
const probe=await context.newPage();await context.setOffline(true);
try{
 await page.locator('#menuOpen').tap();await page.locator('#gateMenu-snow').tap();await page.waitForFunction(()=>!document.getElementById('worldGateNotice').hidden,{},{timeout:10000});assert.equal(page.url(),base);
 report.offline={blockedAt:page.url(),notice:await page.locator('#worldGateNotice').textContent(),online:await page.evaluate(()=>navigator.onLine),probes:[]};assert.equal(report.offline.online,false);
 await page.screenshot({path:path.join(out,'01-offline-gate.png'),scale:'device'});
 // Browser offline emulation proved the UI guard above, but may not affect SW fetch.
 // Re-enable browser networking and physically sever every connection at the HTTP origin.
 // This isolates real SW network-failure behavior from Chromium's emulation.
 await context.setOffline(false);cut=true;for(const s of sockets)s.destroy();
 const servedCount=requestUrls.length;
 report.originCut={at:Date.now(),servedCount,browserOnline:await page.evaluate(()=>navigator.onLine)};
 for(const [i,url] of targets.entries()){
  const res=await probe.goto(url,{waitUntil:'domcontentloaded',timeout:20000}),body=await probe.locator('body').innerText(),raw=await res.body();
  const name=(i===0?'peach':'snow')+'-response.bin';fs.writeFileSync(path.join(out,name),raw);
  const row={url,actual:probe.url(),status:res.status(),body,fromServiceWorker:res.fromServiceWorker(),stage:await probe.locator('#stage').count(),runtimes:await probe.evaluate(()=>['celestiaState','peachState','snowState'].filter(k=>typeof window[k]==='function')),sha256:crypto.createHash('sha256').update(raw).digest('hex'),size:raw.length,file:name};
  report.offline.probes.push(row);await probe.screenshot({path:path.join(out,(i===0?'02-peach':'03-snow')+'-offline.png'),scale:'device'});
  assert.equal(row.actual,url);assert.equal(row.status,503);assert(row.fromServiceWorker);assert(body.includes('云路暂歇'));assert.equal(row.stage,0);assert.deepEqual(row.runtimes,[]);assert.deepEqual(raw,Buffer.from('云路暂歇，请联网后重试。','utf8'));assert(refused.some(x=>x.path===new URL(url).pathname+new URL(url).search),'origin did not observe and sever probe '+url);
 }
 report.originCut.refused=refused;report.originCut.servedAfterCut=requestUrls.slice(servedCount);assert.equal(requestUrls.length,servedCount,'origin served traffic after cutoff');
 report.after=await page.evaluate(async({shell,targets})=>{const c=await caches.open(shell);return Promise.all(targets.map(async url=>({url,cached:!!(await c.match(url))})))},{shell,targets});assert(report.after.every(x=>!x.cached));
}finally{cut=false;await context.setOffline(false);await probe.close()}
assert.deepEqual(report.errors,[]);assert.deepEqual(report.httpErrors,[]);report.checks.push('explicit shared browser context; origin socket cutoff with zero successful origin responses; actual controlled SW refuses two uncached child navigations offline, HTTP503 not root substitution, raw response bytes, no game stage/runtime, no cached failure; portal remains on root');report.result='pass';
}catch(e){report.result='fail';report.failure=String(e);report.stack=e.stack;process.exitCode=1;if(page)try{await page.screenshot({path:path.join(out,'failure.png')})}catch{}}finally{fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));console.log(JSON.stringify({result:report.result,offline:report.offline,originCut:report.originCut,failure:report.failure,stack:report.stack,errors:report.errors}));await browser?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1});
