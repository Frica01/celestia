'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),out=path.join(root,'evidence-peach-fox-welcome-release-i');fs.mkdirSync(out,{recursive:true});const lock=JSON.parse(fs.readFileSync(path.join(root,'assets-lock.json')));for(const [n,m] of Object.entries(lock)){const b=fs.readFileSync(path.join(root,n));assert.equal(b.length,m.size,n);assert.equal(crypto.createHash('sha256').update(b).digest('hex'),m.sha256,n)}
const mime={'.html':'text/html','.js':'text/javascript','.json':'application/json','.css':'text/css','.glb':'model/gltf-binary','.txt':'text/plain','.svg':'image/svg+xml'};
const requests=[],requestUrls=[];const server=http.createServer((req,res)=>{const u=new URL(req.url,'http://localhost'),rel=u.pathname.replace(/^\/celestia\//,''),name=rel.endsWith('/')?rel+'index.html':rel||'index.html',file=path.resolve(root,name);requests.push(name);requestUrls.push(u.pathname+u.search);if(u.pathname.endsWith('/favicon.ico')){res.writeHead(204);return res.end()}if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);return res.end()}res.setHeader('Content-Type',mime[path.extname(file)]||'application/octet-stream');fs.createReadStream(file).pipe(res)});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser,page;const report={checks:[],errors:[],snapshots:[],waypoints:[],touch:[],frames:[],requests};try{
browser=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});const context=await browser.newContext({viewport:{width:844,height:390},deviceScaleFactor:2,hasTouch:true,isMobile:true});page=await context.newPage();
page.on('pageerror',e=>report.errors.push(e.message));page.on('console',m=>{if(m.type()==='error')report.errors.push(m.text())});page.on('requestfailed',r=>report.errors.push(r.url()+' '+r.failure()?.errorText));report.httpErrors=[];page.on('response',r=>{if(r.status()>=400){report.httpErrors.push({url:r.url(),status:r.status()});report.errors.push('HTTP '+r.status()+' '+r.url())}});
await page.addInitScript(()=>{window.__touchEvents=[];for(const type of ['pointerdown','pointermove','pointerup','pointercancel'])addEventListener(type,e=>{if(e.isTrusted&&e.pointerType==='touch')window.__touchEvents.push({type,id:e.pointerId,target:e.target?.id,x:e.clientX,y:e.clientY,at:performance.now()})},{capture:true,passive:true})});






const base='http://127.0.0.1:'+server.address().port+'/celestia/',states={home:'celestiaState',peach:'peachState',snow:'snowState'},key='celestia:quiet-journal:v1:/celestia/',handoff='celestia:union:travel:v2:/celestia/';
const read=()=>page.evaluate(()=>window.celestiaGateState());
const raw=()=>page.evaluate(k=>localStorage.getItem(k),key);
const entries=[{id:'000000000000000000000001',world:'home',sky:'dusk',at:1700000000000,note:'云山无尽'},{id:'000000000000000000000002',world:'peach',sky:'night',at:1700000001000,note:'花开有时'},{id:'000000000000000000000003',world:'snow',sky:'day',at:1700000002000,note:'雪落无声'}];
const fixture=JSON.stringify({v:1,rows:entries});
async function ready(kind){await page.waitForFunction(k=>window.celestiaGateState?.().ready&&window.celestiaGateState().kind===k,kind,{timeout:120000});await page.waitForFunction(()=>!window.celestiaGateState().passage.visible,{},{timeout:15000});const s=await page.evaluate(k=>window[k](),states[kind]);assert.equal(s.glError,0);assert(s.walkable);assert.deepEqual(s.position,kind==='home'?[0,2.45]:[0,4.55]);const g=await read(),meta=await page.evaluate(k=>({engines:BABYLON.EngineStore.Instances.length,scenes:BABYLON.EngineStore.LastCreatedScene.getEngine().scenes.length,receipt:sessionStorage.getItem(k)}),handoff);assert.deepEqual(meta,{engines:1,scenes:1,receipt:null});assert(!g.journal.open&&!g.journal.visible);report.snapshots.push({kind,gate:g,meta,position:s.position,glError:s.glError});return g}
async function shot(name){const b=await page.screenshot({path:path.join(out,name+'.png'),scale:'device'});report.checks.push({image:name+'.png',sha256:crypto.createHash('sha256').update(b).digest('hex')})}

const wait=fn=>page.waitForFunction(fn,{}, {timeout:45000}),state=()=>page.evaluate(()=>peachState());
async function menu(id){await page.locator('#menuOpen').tap();await page.locator('#'+id).tap();if(await page.locator('#settingsMenu').isVisible())await page.locator('#menuClose').tap()}

await page.goto(base+'peach/');await ready('peach');await menu('quality');if((await state()).joystick!=='fixed')await menu('joystickMode');await wait(()=>peachState().joystick==='fixed');
const pad=await page.locator('#pad').boundingBox(),cx=pad.x+pad.width/2,cy=pad.y+pad.height/2,r=pad.width/2-23;const settle=()=>wait(()=>Math.hypot(...window.peachState().velocity)<.035);
async function go(x,z,tol=.13,power=.75){await page.mouse.move(cx,cy);await page.mouse.down();const trace=[];try{const started=Date.now();for(let i=0;i<450&&Date.now()-started<50000;i++){const s=await state(),dx=x-s.position[0],dz=z-s.position[1],d=Math.hypot(dx,dz);if(d<tol)return;const k=Math.min(power,d<.60?.26:power,.12+.88*Math.min(1,d/.8)),vx=dx/d*k,vz=dz/d*k;await page.mouse.move(cx+r*(vx*Math.cos(s.angle)-vz*Math.sin(s.angle)),cy+r*(vx*Math.sin(s.angle)+vz*Math.cos(s.angle)));await page.waitForFunction(f=>window.peachState().frames>f,s.frames,{timeout:10000});if(i%10===0)trace.push({p:s.position,d,stick:s.stick})}throw Error('waypoint timeout '+x+','+z)}catch(e){report.waypointFailure={target:[x,z],last:await state(),trace};throw e}finally{await page.mouse.up()}}
const waypoint=async(x,z,name,tol=.13,power=.75)=>{
const attempts=[];let s;report.parkingAttempts=report.parkingAttempts||[];report.parkingAttempts.push({target:[x,z],tol,attempts});
for(let i=0;i<3;i++){await go(x,z,tol,i===0?power:Math.min(power,.28));await settle();s=await state();const distance=Math.hypot(s.position[0]-x,s.position[1]-z);attempts.push({attempt:i+1,position:s.position,velocity:s.velocity,distance,walkable:s.walkable});assert(s.walkable,'unsafe parking');if(distance<tol+.08)break;}
assert(s.walkable&&Math.hypot(s.position[0]-x,s.position[1]-z)<tol+.08,'parking target '+JSON.stringify({target:[x,z],tol,attempts}));
report.waypoints.push({name,target:[x,z],state:s});if(name)await shot(name);
};







const sample=()=>page.evaluate(()=>{const q=peachState(),s=BABYLON.EngineStore.LastCreatedScene;return {clock:q.clock,env:q.envTriangles,position:q.position,walkable:q.walkable,life:q.life,head:s.getTransformNodeByName('TAOTAO_HEAD').rotation.asArray(),tail:s.getTransformNodeByName('TAOTAO_TAIL').rotation.asArray(),fish:peachFishState().gatherEnabled,ripple:peachRippleState().enabled,reduced:matchMedia('(prefers-reduced-motion: reduce)').matches}});
function verify(q){const l=q.life,w=l.welcome,t=q.reduced?0:q.clock,expected=(l.state==='sniff'?.26+.06*Math.sin(t*5):-.05)+.16*w.blend*Math.pow(Math.max(0,Math.sin(t*2.8)),2),tail=(l.goodbye?.57:.20+.30*w.blend)*Math.sin(t*(l.goodbye?8:2.4));assert(q.walkable&&q.env===44922&&q.fish&&q.ripple&&l.blink.enabled&&l.pawY.every(v=>Math.abs(v)<.04));if(l.near&&!l.goodbye)assert(Math.abs(q.head[0]-expected)<1e-8);assert(Math.abs(q.tail[1]-tail)<1e-8&&q.head.every((v,i)=>v===w.headRotation[i]));}
async function route(){await waypoint(-4.8,3,null,.10,.55);await waypoint(-4.8,2,null,.10,.45);await waypoint(-4.8,-.31,null,.06,.38);assert((await state()).bridge);await waypoint(-4.8,-2,null,.08,.45);}

async function closeView(){await page.locator('#viewReset').tap();await wait(()=>Math.abs(peachState().zoom-1)<.02);
const canvas=await page.locator('#view').boundingBox();await page.mouse.move(canvas.x+canvas.width*.65,canvas.y+canvas.height*.45);await page.mouse.wheel(0,-600);await wait(()=>peachState().targetZoom>1.5);await page.mouse.wheel(0,-600);await wait(()=>peachState().targetZoom>=2.39&&peachState().zoom>2.2);
await menu('panMode');const projected=await page.evaluate(()=>{const B=BABYLON,s=B.EngineStore.LastCreatedScene,c=s.activeCamera,e=s.getEngine(),h=s.getTransformNodeByName('TAOTAO_HEAD').getAbsolutePosition(),p=B.Vector3.Project(h,B.Matrix.Identity(),s.getTransformMatrix(),c.viewport.toGlobal(e.getRenderWidth(),e.getRenderHeight())),r=document.getElementById('view').getBoundingClientRect();return {x:r.left+p.x*r.width/e.getRenderWidth(),y:r.top+p.y*r.height/e.getRenderHeight(),cx:r.left+r.width/2,cy:r.top+r.height/2}});
const ax=canvas.x+canvas.width*.5,ay=canvas.y+canvas.height*.5;await page.mouse.move(ax,ay);await page.mouse.down();await page.mouse.move(ax+projected.cx-projected.x,ay+projected.cy-projected.y,{steps:12});await page.mouse.up();
await wait(()=>peachState().viewPointers===0&&peachState().zoom>2.2);return state()}
await page.evaluate(([k,v])=>localStorage.setItem(k,v),[key,fixture]);await route();await wait(()=>peachState().life.welcome.blend>.95);report.cameraNew=await closeView();
await wait(()=>peachState().life.welcome.headRotation[0]>.09);report.nod=await sample();verify(report.nod);await shot('fox-close-nod');
await page.waitForFunction(()=>Math.abs(BABYLON.EngineStore.LastCreatedScene.getTransformNodeByName('TAOTAO_TAIL').rotation.y)>.44,{}, {timeout:15000});report.tail=await sample();verify(report.tail);await shot('fox-close-tail');
report.frames=[];for(let i=0;i<36;i++){const q=await sample();verify(q);report.frames.push(q);await page.waitForTimeout(45)}
assert(report.frames.some(q=>q.head[0]>.08)&&report.frames.some(q=>Math.abs(q.tail[1])>.44));
assert.equal(await raw(),fixture);
await page.locator('#viewReset').tap();await wait(()=>Math.abs(peachState().zoom-1)<.02);await page.locator('#foxTalk').tap();await wait(()=>peachState().life.dialog&&peachState().life.welcome.blend<.02);await page.locator('#foxYes').tap();await wait(()=>peachState().life.together);report.together=await sample();verify(report.together);await page.locator('#foxClose').tap();await wait(()=>!peachState().life.dialog);
await page.locator('#foxTalk').tap();await page.locator('#foxNo').tap();await wait(()=>peachState().life.goodbye);report.goodbye=await sample();verify(report.goodbye);await shot('fox-goodbye');
await waypoint(-4.8,-.31,null,.06,.38);await waypoint(-4.8,3,null,.10,.45);await wait(()=>peachState().life.welcome.blend<.01);report.leave=await sample();verify(report.leave);assert(!report.leave.life.near);assert.equal(await raw(),fixture);
async function dispose(kind){await page.evaluate(()=>{const s=BABYLON.EngineStore.LastCreatedScene,e=s.getEngine();window.__exit={scene:0,engine:0};s.onDisposeObservable.add(()=>__exit.scene++);e.onDisposeObservable.add(()=>__exit.engine++);window.dispatchEvent(new PageTransitionEvent('pagehide'))});await page.waitForFunction(k=>window[k+'Disposed'],kind,{timeout:15000});const d=await page.evaluate(()=>__exit);assert.deepEqual(d,{scene:1,engine:1});return d}
report.disposalNew=await dispose('peach');await page.goto(base+'peach/?foxWelcome=0');await ready('peach');await menu('quality');if((await state()).joystick!=='fixed')await menu('joystickMode');await route();report.cameraOld=await closeView();
report.controlFrames=[];for(let i=0;i<30;i++){const q=await sample();verify(q);assert(!q.life.welcome.enabled&&q.life.welcome.blend===0);report.controlFrames.push(q);await page.waitForTimeout(45)}
report.control=await sample();await shot('fox-close-control');assert(Math.abs(report.cameraNew.angle-report.cameraOld.angle)<.02&&Math.abs(report.cameraNew.pitch-report.cameraOld.pitch)<.02&&Math.abs(report.cameraNew.zoom-report.cameraOld.zoom)<.05);assert.equal(await raw(),fixture);report.disposalControl=await dispose('peach');
await page.goto(base+'snow/');await ready('snow');report.snow=await page.evaluate(()=>({rabbit:typeof snowRabbitState==='function'?snowRabbitState():null,world:snowState()}));assert(report.snow.rabbit?.listen?.enabled===true&&report.snow.rabbit?.blink?.enabled===true);assert.equal(await raw(),fixture);await shot('snow-retained');report.disposalSnow=await dispose('snow');
assert.deepEqual(report.errors,[]);assert.deepEqual(report.httpErrors,[]);assert(requestUrls.includes('/celestia/peach/world.js?v=peach-fox-welcome-i'));assert(requestUrls.includes('/celestia/snow/rabbit.js?v=snow-rabbit-listen-i'));report.result='pass';
}catch(e){report.result='fail';report.failure=String(e);report.stack=e.stack;process.exitCode=1;if(page)try{report.failureState=await page.evaluate(()=>({gate:window.celestiaGateState?.(),snow:window.snowState?.(),portal:window.snowPortalState?.(),peach:window.peachState?.(),peachPortal:window.peachPortalState?.()}));await page.screenshot({path:path.join(out,'failure.png')})}catch{}}finally{fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));console.log(JSON.stringify({result:report.result,checks:report.checks,failure:report.failure,stack:report.stack,errors:report.errors}));await browser?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1});
