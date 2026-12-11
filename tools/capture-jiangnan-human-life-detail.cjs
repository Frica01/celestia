'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),out=path.join(root,'evidence-jiangnan-human-life-detail-final');fs.mkdirSync(out,{recursive:true});const lock=JSON.parse(fs.readFileSync(path.join(root,'assets-lock.json')));for(const [n,m] of Object.entries(lock)){const b=fs.readFileSync(path.join(root,n));assert.equal(b.length,m.size,n);assert.equal(crypto.createHash('sha256').update(b).digest('hex'),m.sha256,n)}
const mime={'.html':'text/html','.js':'text/javascript','.json':'application/json','.css':'text/css','.glb':'model/gltf-binary','.txt':'text/plain','.svg':'image/svg+xml'};
const requests=[],requestUrls=[];const server=http.createServer((req,res)=>{const u=new URL(req.url,'http://localhost'),rel=u.pathname.replace(/^\/celestia\//,''),name=rel.endsWith('/')?rel+'index.html':rel||'index.html',file=path.resolve(root,name);requests.push(name);requestUrls.push(u.pathname+u.search);if(u.pathname.endsWith('/favicon.ico')){res.writeHead(204);return res.end()}if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);return res.end()}res.setHeader('Content-Type',mime[path.extname(file)]||'application/octet-stream');fs.createReadStream(file).pipe(res)});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser,page;const report={checks:[],errors:[],snapshots:[],waypoints:[],touch:[],frames:[],requests};try{
browser=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});const context=await browser.newContext({viewport:{width:844,height:390},deviceScaleFactor:2,hasTouch:true,isMobile:true});page=await context.newPage();
page.on('pageerror',e=>report.errors.push(e.message));page.on('console',m=>{if(m.type()==='error')report.errors.push(m.text())});page.on('requestfailed',r=>report.errors.push(r.url()+' '+r.failure()?.errorText));report.httpErrors=[];page.on('response',r=>{if(r.status()>=400){report.httpErrors.push({url:r.url(),status:r.status()});report.errors.push('HTTP '+r.status()+' '+r.url())}});
await page.addInitScript(()=>{window.__touchEvents=[];for(const type of ['pointerdown','pointermove','pointerup','pointercancel'])addEventListener(type,e=>{if(e.isTrusted&&e.pointerType==='touch')window.__touchEvents.push({type,id:e.pointerId,target:e.target?.id,x:e.clientX,y:e.clientY,at:performance.now()})},{capture:true,passive:true})});







const base='http://127.0.0.1:'+server.address().port+'/celestia/',key='celestia:quiet-journal:v1:/celestia/',fixture='{"v":1,"rows":[]}';
async function ready(){await page.waitForFunction(()=>window.jiangnanState?.().frames>4&&document.getElementById('loading').hidden,{}, {timeout:120000});const g=await page.evaluate(()=>jiangnanState());assert(g.webGL===2&&g.glError===0&&g.walkable&&g.playerParts>0);assert(Math.abs(g.position[0]-7)<1e-8&&Math.abs(g.position[1]-(3+1.7*Math.sin(1.4)))<1e-8&&g.camera.mode===0&&g.camera.clear);report.snapshots.push(g);assert(g.envTriangles<65000&&g.meshCount<200);assert(g.safety.radius>=g.safety.bindRadius+.159&&g.safety.clearance.physical>=g.safety.radius&&g.life.shops.length===4&&g.life.tourists.length===2);}
async function shot(name){const b=await page.screenshot({path:path.join(out,name+'.png'),scale:'device'});report.checks.push({image:name+'.png',sha256:crypto.createHash('sha256').update(b).digest('hex')})}
const wait=fn=>page.waitForFunction(fn,{}, {timeout:45000}),state=()=>page.evaluate(()=>jiangnanState());
async function menu(id){await page.locator('#menuOpen').tap();await page.locator('#'+id).tap();if(await page.locator('#settingsMenu').isVisible())await page.locator('#menuClose').tap()}

await page.goto(base+'jiangnan/');await ready();
report.source='f8d376e9395894dea5aeebd951e38679e2ce4cc1';
report.geometry=await page.evaluate(()=>jiangnanGeometry());
report.diagnosticCameras=[];
async function diagnostic(name,position,target){
 const record=await page.evaluate(({position,target})=>{
 const B=BABYLON,scene=B.EngineStore.LastCreatedScene;
 let c=scene.getCameraByName('evidence-only');
 if(!c)c=new B.FreeCamera('evidence-only',B.Vector3.Zero(),scene);
 c.mode=B.Camera.PERSPECTIVE_CAMERA;c.fov=.76;c.minZ=.065;c.maxZ=95;c.position.set(...position);c.setTarget(new B.Vector3(...target));scene.activeCamera=c;
 return {position:c.position.asArray(),target:c.getTarget().asArray(),source:'actual runtime; diagnostic camera, not player camera'};
 },{position,target});
 report.diagnosticCameras.push({name,...record});
 await page.waitForTimeout(350);await shot(name);
}
const signs=await page.evaluate(()=>{const scene=BABYLON.EngineStore.LastCreatedScene;return scene.meshes.filter(m=>m.name.startsWith('shop-sign-painted-')).map(m=>({name:m.name,position:m.position.asArray(),rotation:m.rotation.asArray()}))});report.signs=signs;assert.equal(signs.length,4);
for(const s of signs){const [x,y,z]=s.position;const front=s.rotation[1]>1?-1:1;await diagnostic(s.name,[x+.7,y+.35,z+front*2.5],[x,y-.35,z]);}
const life=(await state()).life;const [ux,uy,uz]=life.umbrella;await diagnostic('umbrella-person',[ux-2.1,1.65,uz+2.2],[ux,.85,uz]);
const boat=(await state()).boat;await diagnostic('boat-people',[boat[0]+1.0,1.65,boat[2]+2.6],[boat[0],.45,boat[2]]);
await diagnostic('bridge-carvings',[2.5,1.15,2.0],[0,.38,0]);
assert.deepEqual(report.errors,[]);report.result='pass';
}catch(e){report.result='fail';report.failure=String(e);report.stack=e.stack;process.exitCode=1;if(page)try{report.failureState=await page.evaluate(()=>({gate:window.celestiaGateState?.(),snow:window.snowState?.(),portal:window.snowPortalState?.(),jiangnan:window.jiangnanState?.(),peachPortal:window.peachPortalState?.()}));await page.screenshot({path:path.join(out,'failure.png')})}catch{}}finally{fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));console.log(JSON.stringify({result:report.result,checks:report.checks,failure:report.failure,stack:report.stack,errors:report.errors}));await browser?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1});
