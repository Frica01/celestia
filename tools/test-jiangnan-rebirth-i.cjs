'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),out=path.join(root,'evidence-jiangnan-rebirth-ii');fs.mkdirSync(out,{recursive:true});const lock=JSON.parse(fs.readFileSync(path.join(root,'assets-lock.json')));for(const [n,m] of Object.entries(lock)){const b=fs.readFileSync(path.join(root,n));assert.equal(b.length,m.size,n);assert.equal(crypto.createHash('sha256').update(b).digest('hex'),m.sha256,n)}
const mime={'.html':'text/html','.js':'text/javascript','.json':'application/json','.css':'text/css','.glb':'model/gltf-binary','.txt':'text/plain','.svg':'image/svg+xml'};
const requests=[],requestUrls=[];const server=http.createServer((req,res)=>{const u=new URL(req.url,'http://localhost'),rel=u.pathname.replace(/^\/celestia\//,''),name=rel.endsWith('/')?rel+'index.html':rel||'index.html',file=path.resolve(root,name);requests.push(name);requestUrls.push(u.pathname+u.search);if(u.pathname.endsWith('/favicon.ico')){res.writeHead(204);return res.end()}if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);return res.end()}res.setHeader('Content-Type',mime[path.extname(file)]||'application/octet-stream');fs.createReadStream(file).pipe(res)});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser,page;const report={checks:[],errors:[],snapshots:[],waypoints:[],touch:[],frames:[],requests};try{
browser=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});const context=await browser.newContext({viewport:{width:844,height:390},deviceScaleFactor:2,hasTouch:true,isMobile:true});page=await context.newPage();
page.on('pageerror',e=>report.errors.push(e.message));page.on('console',m=>{if(m.type()==='error')report.errors.push(m.text())});page.on('requestfailed',r=>report.errors.push(r.url()+' '+r.failure()?.errorText));report.httpErrors=[];page.on('response',r=>{if(r.status()>=400){report.httpErrors.push({url:r.url(),status:r.status()});report.errors.push('HTTP '+r.status()+' '+r.url())}});
await page.addInitScript(()=>{window.__touchEvents=[];for(const type of ['pointerdown','pointermove','pointerup','pointercancel'])addEventListener(type,e=>{if(e.isTrusted&&e.pointerType==='touch')window.__touchEvents.push({type,id:e.pointerId,target:e.target?.id,x:e.clientX,y:e.clientY,at:performance.now()})},{capture:true,passive:true})});







const base='http://127.0.0.1:'+server.address().port+'/celestia/',key='celestia:quiet-journal:v1:/celestia/',fixture='{"v":1,"rows":[]}';
async function ready(){await page.waitForFunction(()=>window.jiangnanState?.().frames>4&&document.getElementById('loading').hidden,{}, {timeout:120000});const g=await page.evaluate(()=>jiangnanState());assert(g.webGL===2&&g.glError===0&&g.walkable&&g.playerParts>0);assert(Math.abs(g.position[0]-7)<1e-8&&Math.abs(g.position[1]-(3+1.7*Math.sin(1.4)))<1e-8&&g.camera.mode===0&&g.camera.clear);report.snapshots.push(g);assert(g.envTriangles<65000&&g.meshCount<200);}
async function shot(name){const b=await page.screenshot({path:path.join(out,name+'.png'),scale:'device'});report.checks.push({image:name+'.png',sha256:crypto.createHash('sha256').update(b).digest('hex')})}
const wait=fn=>page.waitForFunction(fn,{}, {timeout:45000}),state=()=>page.evaluate(()=>jiangnanState());
async function menu(id){await page.locator('#menuOpen').tap();await page.locator('#'+id).tap();if(await page.locator('#settingsMenu').isVisible())await page.locator('#menuClose').tap()}

await page.goto(base+'jiangnan/');await ready();await menu('quality');if((await state()).joystick!=='fixed')await menu('joystickMode');await wait(()=>jiangnanState().joystick==='fixed');
const pad=await page.locator('#pad').boundingBox(),cx=pad.x+pad.width/2,cy=pad.y+pad.height/2,r=pad.width/2-23;const settle=()=>wait(()=>Math.hypot(...window.jiangnanState().velocity)<.035);
async function go(x,z,tol=.13,power=.75){await page.mouse.move(cx,cy);await page.mouse.down();const trace=[];try{const started=Date.now();for(let i=0;i<450&&Date.now()-started<50000;i++){const s=await state(),dx=x-s.position[0],dz=z-s.position[1],d=Math.hypot(dx,dz);if(d<tol)return;const k=Math.min(power,d<.60?.26:power,.12+.88*Math.min(1,d/.8)),vx=dx/d*k,vz=dz/d*k;await page.mouse.move(cx+r*(vx*Math.cos(s.angle)-vz*Math.sin(s.angle)),cy+r*(vx*Math.sin(s.angle)+vz*Math.cos(s.angle)));await page.waitForFunction(f=>window.jiangnanState().frames>f,s.frames,{timeout:10000});const q=await state();report.frames.push({position:q.position,surface:q.surface,playerY:q.playerY,bridge:q.bridge,walkable:q.walkable,glError:q.glError,envTriangles:q.envTriangles});assert(q.walkable&&q.glError===0&&Math.abs(q.playerY-q.surface-.045)<1e-6&&q.camera.clear);if(i%10===0)trace.push({p:s.position,d,stick:s.stick})}throw Error('waypoint timeout '+x+','+z)}catch(e){report.waypointFailure={target:[x,z],last:await state(),trace};throw e}finally{await page.mouse.up()}}
const waypoint=async(x,z,name,tol=.13,power=.75)=>{
const attempts=[];let s;report.parkingAttempts=report.parkingAttempts||[];report.parkingAttempts.push({target:[x,z],tol,attempts});
for(let i=0;i<3;i++){await go(x,z,tol,i===0?power:Math.min(power,.28));await settle();s=await state();const distance=Math.hypot(s.position[0]-x,s.position[1]-z);attempts.push({attempt:i+1,position:s.position,velocity:s.velocity,distance,walkable:s.walkable});assert(s.walkable,'unsafe parking');if(distance<tol+.08)break;}
assert(s.walkable&&Math.hypot(s.position[0]-x,s.position[1]-z)<tol+.08,'parking target '+JSON.stringify({target:[x,z],tol,attempts}));
report.waypoints.push({name,target:[x,z],state:s});if(name)await shot(name);
};









await page.evaluate(([k,v])=>localStorage.setItem(k,v),[key,fixture]);
report.geometry=await page.evaluate(()=>jiangnanGeometry());assert(report.geometry.every(g=>g.finite&&g.valid));assert(report.geometry.reduce((n,g)=>n+g.triangles,0)<65000);
report.probes=await page.evaluate(()=>{let p=[];for(let x=-10;x<=10;x+=.25)for(let z=-6;z<=6;z+=.25)p.push(jiangnanProbe(x,z));return p});assert(report.probes.filter(p=>p.walkable).every(p=>Math.abs(p.x)<=8.65&&p.q>=-4.35&&p.q<=4.45&&!p.house&&(Math.abs(p.q)>=p.half+.30||p.bridge)));
await shot('01-arrival');report.arrival=await state();assert(report.arrival.camera.clear&&report.arrival.camera.mode===0);
await waypoint(4,3.20,'02-quay',.13,.65);await wait(()=>jiangnanState().ripples.blend>.8);report.quay=await state();assert(report.quay.rain.count===112&&report.quay.rain.enabled);await waypoint(2,3.0,null,.10,.65);await waypoint(0,2.7,null,.10,.65);await waypoint(0,0,'03-bridge',.10,.55);report.bridge=await state();assert(report.bridge.bridge&&report.bridge.surface>.7&&Math.abs(report.bridge.playerY-report.bridge.surface-.045)<1e-6);
await waypoint(0,-2.8,'04-waterfront',.10,.6);await waypoint(-3,-3.1,'05-lane',.13,.7);await menu('skyMode');await wait(()=>jiangnanState().sky==='dusk');await shot('06-dusk');await menu('skyMode');await wait(()=>jiangnanState().sky==='night');await shot('07-night');
const cv=await page.locator('#view').boundingBox();await page.mouse.move(cv.x+cv.width*.65,cv.y+cv.height*.45);await page.mouse.wheel(0,-600);await wait(()=>jiangnanState().targetZoom>1.2);if((await state()).targetZoom<=1.7)await page.mouse.wheel(0,-600);await wait(()=>jiangnanState().zoom>1.7);await shot('08-detail');report.detail=await state();await page.locator('#viewReset').tap();await wait(()=>Math.abs(jiangnanState().zoom-1)<.03);
// Actual trusted two-touch input in Chromium mobile emulation, not direct state injection.
const cdp=await context.newCDPSession(page);const mx=cv.x+cv.width*.62,my=cv.y+cv.height*.52;
const touch=async(type,points)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:points.map(([x,y],id)=>({x,y,id}))});
await touch('touchStart',[[mx-32,my],[mx+32,my]]);await touch('touchMove',[[mx-65,my],[mx+65,my]]);await touch('touchEnd',[]);await wait(()=>jiangnanState().zoom>1.5);report.pinch=await state();report.touch=await page.evaluate(()=>window.__touchEvents);assert(report.touch.some(e=>e.type==='pointermove')&&report.touch.filter(e=>e.type==='pointerdown').length>=2);await page.locator('#viewReset').tap();await wait(()=>Math.abs(jiangnanState().zoom-1)<.03);await menu('dreamMode');assert((await state()).dream);await shot('09-quiet');await page.locator('#dreamExit').tap();assert(!(await state()).dream);
const getRaw=()=>page.evaluate(k=>localStorage.getItem(k),key);assert.equal(await getRaw(),fixture);
await page.evaluate(()=>{const s=BABYLON.EngineStore.LastCreatedScene,e=s.getEngine();window.__exit={scene:0,engine:0};s.onDisposeObservable.add(()=>__exit.scene++);e.onDisposeObservable.add(()=>__exit.engine++);window.dispatchEvent(new PageTransitionEvent('pagehide'))});await wait(()=>window.jiangnanDisposed);report.disposal=await page.evaluate(()=>__exit);assert.deepEqual(report.disposal,{scene:1,engine:1});
await page.emulateMedia({reducedMotion:'reduce'});await page.goto(base+'jiangnan/');await ready();const a=await state();await page.waitForTimeout(700);const b=await state();assert(a.reduced&&!a.rain.enabled&&JSON.stringify(a.boat)===JSON.stringify(b.boat));await shot('10-reduced');assert.equal(await getRaw(),fixture);
await page.setViewportSize({width:390,height:844});await wait(()=>!document.getElementById('rotatePrompt').hidden);await page.locator('#portraitContinue').tap();await wait(()=>document.getElementById('rotatePrompt').hidden);await shot('11-portrait');report.portrait=await state();
assert.deepEqual(report.errors,[]);assert.deepEqual(report.httpErrors,[]);assert(requestUrls.includes('/celestia/jiangnan/world.js?v=jiangnan-rebirth-ii'));report.result='pass';
}catch(e){report.result='fail';report.failure=String(e);report.stack=e.stack;process.exitCode=1;if(page)try{report.failureState=await page.evaluate(()=>({gate:window.celestiaGateState?.(),snow:window.snowState?.(),portal:window.snowPortalState?.(),jiangnan:window.jiangnanState?.(),peachPortal:window.peachPortalState?.()}));await page.screenshot({path:path.join(out,'failure.png')})}catch{}}finally{fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));console.log(JSON.stringify({result:report.result,checks:report.checks,failure:report.failure,stack:report.stack,errors:report.errors}));await browser?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1});
