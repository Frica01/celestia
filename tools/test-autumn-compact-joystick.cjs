'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),out=path.join(root,'evidence-autumn-compact-joystick');fs.mkdirSync(out,{recursive:true});const lock=JSON.parse(fs.readFileSync(path.join(root,'assets-lock.json')));for(const [n,m] of Object.entries(lock)){const b=fs.readFileSync(path.join(root,n));assert.equal(b.length,m.size);assert.equal(crypto.createHash('sha256').update(b).digest('hex'),m.sha256)}
const mime={'.html':'text/html','.js':'text/javascript','.json':'application/json','.css':'text/css','.glb':'model/gltf-binary','.txt':'text/plain','.svg':'image/svg+xml'},requests=[];
const server=http.createServer((req,res)=>{const u=new URL(req.url,'http://localhost'),rel=u.pathname.replace(/^\/celestia\//,''),name=rel.endsWith('/')?rel+'index.html':rel,file=path.resolve(root,name);requests.push(u.pathname+u.search);if(u.pathname.endsWith('/favicon.ico')){res.writeHead(204);return res.end()}if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);return res.end()}res.setHeader('Content-Type',mime[path.extname(file)]||'application/octet-stream');fs.createReadStream(file).pipe(res)});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser,page;const report={id:'autumn',errors:[],checks:[],samples:[],waypoints:[],requests};try{
browser=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});const context=await browser.newContext({viewport:{width:844,height:390},deviceScaleFactor:2,hasTouch:true,isMobile:true});page=await context.newPage();page.on('pageerror',e=>report.errors.push(e.message));page.on('console',m=>{if(m.type()==='error')report.errors.push(m.text())});page.on('response',r=>{if(r.status()>=400)report.errors.push('HTTP '+r.status()+' '+r.url())});
const url='http://127.0.0.1:'+server.address().port+'/celestia/autumn/',state=()=>page.evaluate(()=>realmState()),wait=(f,a)=>page.waitForFunction(f,a,{timeout:45000});
async function ready(){await wait(()=>window.realmState?.().frames>4&&document.getElementById('loading').hidden);const g=await state();assert(g.webGL===2&&g.glError===0&&g.walkable&&g.playerParts===15&&g.envTriangles<65000&&g.meshCount<200);assert.deepEqual(g.position,[0,6]);return g}
async function shot(name){const b=await page.screenshot({path:path.join(out,name+'.png'),scale:'device'});report.checks.push({image:name+'.png',sha256:crypto.createHash('sha256').update(b).digest('hex')})}
async function menu(id){await page.locator('#menuOpen').tap();await page.locator('#'+id).tap();if(await page.locator('#settingsMenu').isVisible())await page.locator('#menuClose').tap()}
await page.goto(url);report.initial=await ready();report.geometry=await page.evaluate(()=>realmGeometry());assert(report.geometry.every(g=>g.finite&&g.valid));assert.equal(report.geometry.reduce((a,x)=>a+x.triangles,0),report.initial.envTriangles);
await shot('01-arrival');await menu('quality');

const cdp=await context.newCDPSession(page);
async function touch(type,pts){await cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts.map(([x,y],id)=>({x,y,id}))})}
async function point(x,y){const s=await state(),b=await page.locator('#stage').boundingBox();return s.layout.rotation===90?[b.x+b.width-y,b.y+x]:s.layout.rotation===-90?[b.x+y,b.y+b.height-x]:[b.x+x,b.y+y]}
async function dispatch(type,pts){await touch(type,await Promise.all(pts.map(p=>point(...p))))}
async function rest(){await wait(()=>Math.hypot(...realmState().velocity)<.035&&Math.hypot(...realmState().stick)<.001&&realmState().viewPointers===0)}
async function checkLayout(name){
 const s=await state(),w=s.layout.width,h=s.layout.height,limitX=Math.min(w*.32,220),limitY=Math.max(58,h-Math.min(h*.48,200));assert.equal(s.joystick,'floating');
 const before=await state(),x=Math.min(80,limitX*.5),y=Math.min(h-55,limitY+Math.min(70,(h-limitY)*.5));
 await dispatch('touchStart',[[x,y]]);await dispatch('touchMove',[[x+25,y-32]]);
 await wait(()=>Math.hypot(...realmState().stick)>.30);const active=await state();assert.equal(active.viewPointers,0);await shot(name+'-floating');
 await dispatch('touchMove',[[limitX+25,Math.max(65,limitY-40)]]);await wait(()=>Math.hypot(...realmState().stick)>.85);const outside=await state();assert.equal(outside.viewPointers,0);
 await dispatch('touchEnd',[]);await rest();const moved=await state();assert(Math.hypot(moved.position[0]-before.position[0],moved.position[1]-before.position[1])>.015);assert.equal(moved.targetAngle,before.targetAngle);
 const cases=[];
 for(const [label,ox,oy] of [['upper-left',x,Math.max(65,limitY-55)],['right-of-zone',Math.min(w-70,limitX+Math.max(9,Math.min(35,w*.04))),y]]){
  const a=await state();await dispatch('touchStart',[[ox,oy]]);await dispatch('touchMove',[[ox+35,oy]]);await wait(angle=>realmState().viewPointers===1&&Math.abs(realmState().targetAngle-angle)>.1,a.targetAngle);const b=await state();assert(Math.hypot(...b.stick)<.001&&Math.abs(b.targetAngle-a.targetAngle+.28)<.04);await dispatch('touchEnd',[]);await rest();const c=await state();assert(Math.hypot(c.position[0]-a.position[0],c.position[1]-a.position[1])<.002);cases.push({label,a,b,c})
 }
 const a=await state(),mx=w*.68,my=h*.45;await dispatch('touchStart',[[mx-26,my],[mx+26,my]]);await dispatch('touchMove',[[mx-45,my+12],[mx+65,my+12]]);await dispatch('touchEnd',[]);await rest();const b=await state();assert(b.targetZoom>a.targetZoom*1.2&&Math.hypot(...b.targetPan.map((v,i)=>v-a.targetPan[i]))>.05);assert(Math.hypot(b.position[0]-a.position[0],b.position[1]-a.position[1])<.002);await shot(name+'-camera');
 await dispatch('touchStart',[[x,y]]);await dispatch('touchMove',[[x+25,y-20]]);await wait(()=>Math.hypot(...realmState().stick)>.2);await dispatch('touchCancel',[]);await rest();assert(!(await page.locator('#pad').evaluate(el=>el.classList.contains('engaged'))));
 report.waypoints.push({name,layout:s.layout,limitX,limitY,active,outside,moved,cases,pinch:{a,b},cancel:await state()});
 await page.locator('#viewReset').tap();await wait(()=>Math.abs(realmState().zoom-1)<.02&&Math.hypot(...realmState().pan)<.03);
}
await checkLayout('landscape');
await menu('joystickMode');const fixedBefore=await state();assert.equal(fixedBefore.joystick,'fixed');const f=await page.locator('#pad').boundingBox(),fx=f.x+f.width/2,fy=f.y+f.height/2;await touch('touchStart',[[fx,fy]]);await touch('touchMove',[[fx,fy-34]]);await wait(()=>Math.hypot(...realmState().stick)>.2);await shot('fixed');await touch('touchEnd',[]);await rest();report.fixed={before:fixedBefore,after:await state()};assert(Math.hypot(report.fixed.after.position[0]-fixedBefore.position[0],report.fixed.after.position[1]-fixedBefore.position[1])>.015);await menu('joystickMode');
await page.setViewportSize({width:390,height:844});await wait(()=>realmState().layout.height>realmState().layout.width);if(await page.locator('#rotatePrompt').isVisible())await page.locator('#portraitContinue').tap();await checkLayout('portrait');
await menu('rotateToggle');await wait(()=>realmState().layout.rotation!==0&&realmState().layout.width>realmState().layout.height);await checkLayout('manual-landscape');
assert.deepEqual(report.errors,[]);assert(requests.includes('/celestia/autumn/world.js?v=autumn-compact-joystick-i'));report.result='pass';
}catch(e){report.result='fail';report.failure=String(e);report.stack=e.stack;process.exitCode=1;if(page)try{report.failureState=await page.evaluate(()=>window.realmState?.());await page.screenshot({path:path.join(out,'failure.png')})}catch{}}finally{fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));console.log(JSON.stringify({result:report.result,checks:report.checks,failure:report.failure,errors:report.errors}));await browser?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1});
