import {patchColdAudio} from './patch-cold-audio.mjs';import fs from 'node:fs';import assert from 'node:assert/strict';import {spawnSync} from 'node:child_process';
const root='experiments/genesis-x/',garden=root+'art-reset-iii-garden.js',entry=root+'art-reset-v-entry.js',original=fs.readFileSync(garden,'utf8'),originalEntry=fs.readFileSync(entry,'utf8');
const out='world-rebirth-vi-output';fs.mkdirSync(out,{recursive:true});
let s=original,e=originalEntry;
function patch(a,b){assert.equal(s.split(a).length,2,a);s=s.replace(a,b)}
function ep(a,b){assert.equal(e.split(a).length,2,a);e=e.replace(a,b)}
// Exact accepted X idle patches, kept separate from previous experiment.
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
const x=s;
function build(name){fs.writeFileSync(garden,s);fs.writeFileSync(entry,e);const p=spawnSync(process.execPath,[root+'build-art-reset-iii.mjs'],{stdio:'inherit'});assert.equal(p.status,0);const f=out+'/'+name+'.html';fs.copyFileSync('art-reset-iii-output/three.html',f);return fs.statSync(f).size}
const sizes={};
function prepareWorldAudio(source){
 const edit=(a,b)=>{assert.equal(source.split(a).length,2,a);source=source.replace(a,b)};
 edit('let worker=null,workerURL=null,installed=false','let gestureGranted=false,worker=null,workerURL=null,installed=false');
 edit('unlocking=true;unlockStart=performance.now();','gestureGranted=true;unlocking=true;unlockStart=performance.now();');
 edit("enabled&&(!ctx||ctx.state!=='running'))void unlock()","enabled&&(!installed||!ctx||ctx.state!=='running'))void unlock()");
 edit("if(enabled&&(!ctx||ctx.state!=='running')){void unlock();return}","if(enabled&&(!installed||!ctx||ctx.state!=='running')){void unlock();return}");
 edit("else if(enabled)void unlock();refresh()","else if(enabled&&gestureGranted)void unlock();refresh()");
 edit("running?(installed?'声音 · 开':'声音准备中'):'开启声音'","!gestureGranted?'开启声音':running?(installed?'声音 · 开':'声音准备中'):'开启声音'");
 edit('refresh();return {update,reset,chime','if(AC){try{create()}catch(e){try{ctx?.close().catch(()=>{})}catch{}ctx=null;createMs=0}}refresh();return {update,reset,chime');
 edit('cold:{mode:"worker",installed,','cold:{mode:"worker",gestureGranted,installed,');
 return source
}

const audioPath=root+'horizon-audio-xii.js',audioOriginal=fs.readFileSync(audioPath,'utf8');let audioSource=audioOriginal;
for(const [a,b] of [['function createIslandAudio(button){','function createIslandAudio(button,onUnlocked=()=>{}){'],["error='';setMaster(.68)","error='';setMaster(.68);onUnlocked()"]]){assert.equal(audioSource.split(a).length,2,a);audioSource=audioSource.replace(a,b)}
try{
 fs.writeFileSync(audioPath,prepareWorldAudio(patchColdAudio(audioSource)));
 // Exact coordinate memoization within one simulation tick. No quantization, no changed support surface.
 ep('function floor(x,z){ray.set','let floorCalls=0,floorHits=0;const cache=new Map(),useCache=new URLSearchParams(location.search).get("floorCache")==="1";function floorRaw(x,z){ray.set');
 ep('return hit?hit.point.y:0}','return hit?hit.point.y:0}function floor(x,z){floorCalls++;if(!useCache)return floorRaw(x,z);const key=x+","+z;if(cache.has(key)){floorHits++;return cache.get(key)}const value=floorRaw(x,z);cache.set(key,value);return value}');
 ep('if(!active||done||blocked)return false;const nz=','if(!active||done||blocked)return false;cache.clear();const nz=');
 ep('stats:()=>({cut,','stats:()=>({floorCalls,floorHits,cut,');
 patch('const dt=last?','const dt=q.get("fixedDt")==="1"?1/60:last?');
 patch('if(traversal.tick(dt))dirty=true;else walking=false;','const tickStart=performance.now();if(traversal.tick(dt)){dirty=true;if(measuring)tickCpu.push(performance.now()-tickStart)}else walking=false;');
 patch('pending=[],cpu=[],gpuTimes=[]','pending=[],cpu=[],tickCpu=[],gpuTimes=[]');
 patch('cpu.length=gpuTimes.length=','tickCpu.length=cpu.length=gpuTimes.length=');
 patch('return {cpu:[...cpu],gpu:','return {tickCpu:[...tickCpu],cpu:[...cpu],gpu:');
 // Reuse original scene audio and corridor support, not unrestricted roaming.
 s=x;
 s="import {createIslandAudio} from './horizon-audio-xii.js';\n"+s;
 ep('tick,start(){active=true},stats:','tick,start(){active=true},stop(){active=false},stats:');
 patch('let wake=()=>{},walking=false;','let wake=()=>{},walking=false,audio=null,controls=null,lastZ=1.8;');
 patch('const audit=build();if(frustumProbe)','const audit=build();const hud=document.createElement("div");hud.style.cssText="position:fixed;left:14px;bottom:16px;display:flex;gap:10px;z-index:2;touch-action:none";const walk=document.createElement("button"),sound=document.createElement("button");walk.id="corridorWalk";walk.textContent="按住前行";sound.id="gardenSound";for(const b of [walk,sound]){b.style.cssText="position:static;padding:12px;border:0;border-radius:12px";hud.append(b)}document.body.append(hud);audio=createIslandAudio(sound,()=>audio.update(.1,[.6,lastZ],yaw,0,false,"day",false));const stop=()=>{traversal.stop();walking=false;dirty=true;wake()};walk.onpointerdown=ev=>{if(!ready)return;walk.setPointerCapture(ev.pointerId);traversal.start();walking=true;wake()};walk.onpointerup=walk.onpointercancel=walk.onlostpointercapture=stop;window.addEventListener("blur",stop);controls={hud,stop};if(frustumProbe)');
 patch('if(traversal.tick(dt))dirty=true;else walking=false;','if(traversal.tick(dt)){dirty=true;const st=traversal.stats(),distance=Math.abs(st.z-lastZ);lastZ=st.z;audio.update(dt,[.6,st.z],yaw,distance,distance>0,"day",false)}else walking=false;');
 patch('stats:()=>({entry:','audioState:()=>audio.inspect(),pcm:()=>audio.pcm(),stats:()=>({entry:');
 patch('closed=true;cancelAnimationFrame(raf);','closed=true;audio?.dispose();controls?.hud.remove();if(controls)window.removeEventListener("blur",controls.stop);cancelAnimationFrame(raf);');

 // XII: keep accepted XI source as common parent, build opt-in isolated tracks.
 const baseS=s,baseE=e;
 // Bounded free movement in front court; preserve certified W/hold corridor separately.
 ep('let z=1.8,y=0,clock=0,active=false,done=false,blocked=\'\',steps=[];', 'let z=1.8,y=0,clock=0,active=false,done=false,blocked="",steps=[],freeX=.6,freeZ=2.2,freeY=.0775,freeMoves=0,freeRejects=0,freeMaxJump=0,freeSupportError=0,freeAudit=[];const wide=new URLSearchParams(location.search).get("wide")==="1",fast=new URLSearchParams(location.search).get("roamFast")==="1",pathRows=Array.from({length:6},(_,i)=>6.2-i),freeTimes=[],reusedEnvelope=new T.Box3();const obstacles=[],freeTriangles=[];if(new URLSearchParams(location.search).get("roam")==="1"){for(let i=0;i<(ix?.length||pa.count);i+=3){a.fromBufferAttribute(pa,ix?ix[i]:i).applyMatrix4(pav.matrixWorld);b.fromBufferAttribute(pa,ix?ix[i+1]:i+1).applyMatrix4(pav.matrixWorld);c.fromBufferAttribute(pa,ix?ix[i+2]:i+2).applyMatrix4(pav.matrixWorld);const bb=new T.Box3().setFromPoints([a,b,c]);if(bb.max.z>=1.75&&bb.min.z<=5.85&&bb.max.x>=-.45&&bb.min.x<=(wide?2.75:2.30)&&bb.max.y>=.16&&bb.min.y<=1.9)freeTriangles.push({bb,t:new T.Triangle(a.clone(),b.clone(),c.clone())})}}scene.updateMatrixWorld(true);for(const ob of scene.children){if(ob.isInstancedMesh){ob.geometry.computeBoundingBox();for(let j=0;j<ob.count;j++){const m=new T.Matrix4();ob.getMatrixAt(j,m);obstacles.push(ob.geometry.boundingBox.clone().applyMatrix4(m.premultiply(ob.matrixWorld)))}}else if(ob.isMesh&&ob.geometry.type===\"CircleGeometry\"){ob.geometry.computeBoundingBox();obstacles.push(ob.geometry.boundingBox.clone().applyMatrix4(ob.matrixWorld))}};');
 ep('function tick(dt){','if(new URLSearchParams(location.search).get("roam")==="1"){body.position.set(freeX,freeY+.045,freeZ);body.updateMatrixWorld(true)}function tick(dt){');
 ep('return {tick,start(){active=true},stop(){active=false},stats:', 'function roam(dx,dz,dt){const begin=performance.now();if(active||!Number.isFinite(dx+dz+dt))return 0;const len=Math.hypot(dx,dz);if(len<.01)return 0;const speed=1.65*Math.min(1,len),h=Math.min(dt,.05),nx=Math.max(0,Math.min(wide?2.3:1.85,freeX+dx/len*speed*h)),nz=Math.max(2.2,Math.min(5.4,freeZ+dz/len*speed*h));if(Math.hypot(nx-freeX,nz-freeZ)<1e-8)return 0;const pathHeight=(x,z)=>Math.abs(x-.6)<=.825&&(fast?pathRows:Array.from({length:6},(_,i)=>6.2-i)).some(v=>Math.abs(z-v)<=.385)?.0775:0;const ny=pathHeight(nx,nz);if(new URLSearchParams(location.search).get("verifyRoam")==="1"){const surfaces=scene.children.filter(o=>o.isMesh&&(o.geometry.type==="PlaneGeometry"||o.geometry.type==="BoxGeometry"&&Math.abs(o.position.y-.04)<1e-8));ray.set(new T.Vector3(nx,.85,nz),up);ray.far=.86;const hit=ray.intersectObjects(surfaces,false)[0];const err=Math.abs((hit?.point.y||0)-ny);freeSupportError=Math.max(freeSupportError,err);if(err>1e-5){freeRejects++;return 0}}if(obstacles.some(b=>nx+.43>b.min.x&&nx-.43<b.max.x&&nz+.43>b.min.z&&nz-.43<b.max.z)){freeRejects++;return 0}const envelope=fast?reusedEnvelope:new T.Box3();envelope.min.set(nx-.43,ny+.16,nz-.43);envelope.max.set(nx+.43,ny+1.75,nz+.43);if(freeTriangles.some(v=>envelope.intersectsBox(v.bb)&&envelope.intersectsTriangle(v.t))){freeRejects++;return 0}if(Math.abs(ny-freeY)>.15){freeRejects++;return 0}const d=Math.hypot(nx-freeX,nz-freeZ);freeMaxJump=Math.max(freeMaxJump,Math.abs(ny-freeY));freeX=nx;freeZ=nz;freeY=ny;body.rotation.y=Math.atan2(dx,dz);body.position.set(freeX,freeY+.045,freeZ);body.updateMatrixWorld(true);clock+=h;rig.pose(h,d,clock,true,pathHeight);freeMoves++;if(freeTimes.length<2000)freeTimes.push(performance.now()-begin);if(freeAudit.length<2000)freeAudit.push({x:freeX,z:freeZ,y:freeY});return d}return {tick,roam,freeState:()=>({x:freeX,z:freeZ,y:freeY,moves:freeMoves,rejected:freeRejects,maxJump:freeMaxJump,supportError:freeSupportError,audit:freeAudit,times:freeTimes,wide,fast}),start(){active=true},stop(){active=false},stats:');
 // Keep free roam and certified corridor mutually exclusive; original controls are preserved on default query.
 patch('let wake=()=>{},walking=false,audio=null,controls=null,lastZ=1.8;', 'let wake=()=>{},walking=false,audio=null,controls=null,lastZ=1.8,stickX=0,stickY=0,stickId=null;const roaming=q.get("roam")==="1";');
 patch('const stop=()=>{traversal.stop();walking=false;dirty=true;wake()};walk.onpointerdown=ev=>{if(!ready)return;walk.setPointerCapture(ev.pointerId);traversal.start();walking=true;wake()};walk.onpointerup=walk.onpointercancel=walk.onlostpointercapture=stop;', 'const stop=()=>{traversal.stop();walking=false;stickX=stickY=0;stickId=null;dirty=true;wake()};if(roaming){walk.id="gardenStick";walk.textContent="";walk.setAttribute("aria-label","移动摇杆");walk.style.cssText="position:fixed;left:0;bottom:0;width:clamp(112px,24vw,180px);height:clamp(108px,40vh,180px);background:transparent;border:0;touch-action:none";sound.style.marginLeft="clamp(112px,24vw,180px)";const full=document.createElement("button");full.id="gardenFull";full.textContent="全屏";full.style.cssText="position:static;padding:12px;border:0;border-radius:12px";hud.append(full);full.onclick=async()=>{try{if(document.fullscreenElement||document.webkitFullscreenElement){await (document.exitFullscreen||document.webkitExitFullscreen)?.call(document);screen.orientation?.unlock?.()}else{const req=document.documentElement.requestFullscreen||document.documentElement.webkitRequestFullscreen;if(req){await req.call(document.documentElement);try{await screen.orientation?.lock?.("landscape")}catch{}}}}catch{}full.dataset.native=String(!!(document.fullscreenElement||document.webkitFullscreenElement))};const knob=document.createElement("span");knob.style.cssText="display:none;position:fixed;width:52px;height:52px;border-radius:50%;background:#ffffff80;border:2px solid white;pointer-events:none;transform:translate(-50%,-50%)";walk.append(knob);let sx=0,sy=0;const end=()=>{knob.style.display="none";stop()};walk.onpointerdown=ev=>{if(!ready||stickId!==null)return;stickId=ev.pointerId;sx=ev.clientX;sy=ev.clientY;walk.setPointerCapture(ev.pointerId);knob.style.left=sx+"px";knob.style.top=sy+"px";knob.style.display="block"};walk.onpointermove=ev=>{if(ev.pointerId!==stickId)return;const dx=ev.clientX-sx,dy=ev.clientY-sy,n=Math.max(42,Math.hypot(dx,dy));stickX=dx/n;stickY=dy/n;knob.style.left=sx+stickX*42+"px";knob.style.top=sy+stickY*42+"px";walking=Math.hypot(stickX,stickY)>.06;wake()};walk.onpointerup=walk.onpointercancel=walk.onlostpointercapture=end;document.addEventListener("visibilitychange",()=>{if(document.hidden)end()});}else{walk.onpointerdown=ev=>{if(!ready)return;walk.setPointerCapture(ev.pointerId);traversal.start();walking=true;wake()};walk.onpointerup=walk.onpointercancel=walk.onlostpointercapture=stop;}');
 patch('if(e.key===\'w\'||e.key===\'W\'){traversal.start();walking=true;wake()}', 'if(!roaming&&(e.key==="w"||e.key==="W")){traversal.start();walking=true;wake()}');
 patch('if(traversal.tick(dt)){dirty=true;const st=traversal.stats(),distance=Math.abs(st.z-lastZ);lastZ=st.z;audio.update(dt,[.6,st.z],yaw,distance,distance>0,"day",false)}else walking=false;', 'if(roaming){if(walking){const prev=traversal.freeState(),dx=stickX*Math.cos(yaw)+stickY*Math.sin(yaw),dz=-stickX*Math.sin(yaw)+stickY*Math.cos(yaw),d=traversal.roam(dx,dz,dt),p=traversal.freeState();target.x+=p.x-prev.x;target.z+=p.z-prev.z;dirty=dirty||d>0;audio.update(dt,[p.x,p.z],yaw,d,d>0,"day",false)}}else if(traversal.tick(dt)){dirty=true;const st=traversal.stats(),distance=Math.abs(st.z-lastZ);lastZ=st.z;audio.update(dt,[.6,st.z],yaw,distance,distance>0,"day",false)}else walking=false;');
 patch('stats:()=>({entry:', 'stats:()=>({free:traversal.freeState(),entry:');
 // Combine the accepted roaming source with opt-in art only. Original corridor remains intact.
 s="import {surfaceArt} from './art-reset-xiii-surfaces.js';import {addShore} from './art-reset-xiv-shore.js';import {addRidges} from './art-reset-xv-ridges-final.js';\n"+s;
 patch('await load();const audit=build();','await load();const audit=build();await surfaceArt(scene,geo,mats,tex,q);if(q.get("shore")==="1")addShore(scene,geo,mats);if(q.get("ridge")==="1")addRidges(scene,geo,mats);');
 patch('const dt=last?', 'const dt=q.get("fixedDt")==="1"?1/60:last?');
 patch('stats:()=>({free:', 'stats:()=>({artMode:scene.userData.artMode,shore:scene.userData.shore,ridges:scene.userData.ridges,tree:scene.userData.tree,free:');

// Keep the accepted B input/audio/render runtime; replace only the world builder.
s="import {buildNewWorld,loadAnimals} from './world-rebirth-vi-scenes.js';\n"+s;
const begin=s.indexOf('function build(){'),end=s.indexOf('let wake=',begin);assert(begin>0&&end>begin);
s=s.slice(0,begin)+'function build(){const result=buildNewWorld(scene,geo,mats,models,q.get("world")||"deer",sun);traversal=result.traversal;document.querySelector("header").firstChild.textContent="CELESTIA · "+result.name;return {name:result.name,decor:result.decor,bindError:result.bindError}}\n'+s.slice(end);
patch('const roaming=q.get("roam")==="1";','const roaming=true;');
patch('await surfaceArt(scene,geo,mats,tex,q);if(q.get("shore")==="1")addShore(scene,geo,mats);if(q.get("ridge")==="1")addRidges(scene,geo,mats);','');
patch('audio=createIslandAudio(sound,()=>audio.update(.1,[.6,lastZ],yaw,0,false,"day",false));','audio=createIslandAudio(sound,()=>{const p=traversal.freeState();audio.update(.1,[p.x,p.z],yaw,0,false,q.get("world")==="birds"?"night":"day",false)});');
patch('audio.update(dt,[p.x,p.z],yaw,d,d>0,"day",false)','audio.update(dt,[p.x,p.z],yaw,d,d>0,q.get("world")==="birds"?"night":"day",false)');
patch('status.textContent=\'Drag / pinch · CC0 garden study\'','status.textContent=\'拖动镜头 · 双指缩放\'');
 patch('target.z+=p.z-prev.z;dirty=dirty||d>0;', 'target.z+=p.z-prev.z;target.y+=p.y-prev.y;dirty=dirty||d>0;');

 // New worlds only: bounded 30Hz environment updates, render when GPU queue allows, reduced-motion and hidden-tab pause.
 patch('controls={hud,stop};if(frustumProbe)', 'const motionButton=document.createElement("button");motionButton.id="worldMotion";motionButton.style.cssText="position:static;padding:12px;border:0;border-radius:12px";hud.append(motionButton);const motion=traversal.motion,mq=matchMedia("(prefers-reduced-motion: reduce)");const setMotion=v=>{motion.setEnabled(v);motionButton.textContent=v?"动态 · 开":"动态 · 关";motionButton.setAttribute("aria-pressed",String(v));dirty=true;wake()};const syncMotion=()=>setMotion(q.get("motion")!=="0"&&!mq.matches);const motionWake=()=>{motion.suspend();if(!document.hidden)wake()};motionButton.onclick=()=>setMotion(!motion.active);mq.addEventListener("change",syncMotion);document.addEventListener("visibilitychange",motionWake);syncMotion();controls={hud,stop,mq,syncMotion,motionWake};if(frustumProbe)');
 patch('if(roaming){if(walking){','if(ready&&!document.hidden&&queue.canDraw()&&traversal.motion.advance(t))dirty=true;if(roaming){if(walking){');
 patch('if(dirty||!ready||walking||measuring||queue.stats().pending||pending.length)raf=requestAnimationFrame(loop)','if(dirty||!ready||walking||measuring||queue.stats().pending||pending.length||(!document.hidden&&traversal.motion.active))raf=requestAnimationFrame(loop)');
 patch('stats:()=>({artMode:', 'motionState:()=>traversal.motion.stats(),stats:()=>({artMode:');
 patch('if(controls)window.removeEventListener("blur",controls.stop);','if(controls){window.removeEventListener("blur",controls.stop);controls.mq.removeEventListener("change",controls.syncMotion);document.removeEventListener("visibilitychange",controls.motionWake)}');
 patch('await load();const audit=build();','await load();await loadAnimals(q.get("world")||"deer");const audit=build();');
 sizes.art=build('art');

}finally{fs.writeFileSync(garden,original);fs.writeFileSync(entry,originalEntry);fs.writeFileSync(audioPath,audioOriginal)}
fs.writeFileSync(out+'/sizes.json',JSON.stringify(sizes,null,2));
