import fs from 'node:fs';import assert from 'node:assert/strict';import {spawnSync} from 'node:child_process';
const root='experiments/genesis-x/',garden=root+'art-reset-iii-garden.js',entry=root+'art-reset-v-entry.js',original=fs.readFileSync(garden,'utf8'),originalEntry=fs.readFileSync(entry,'utf8');
const out='art-reset-xii-fix-output';fs.mkdirSync(out,{recursive:true});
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
const audioPath=root+'horizon-audio-xii.js',audioOriginal=fs.readFileSync(audioPath,'utf8');let audioSource=audioOriginal;
for(const [a,b] of [['function createIslandAudio(button){','function createIslandAudio(button,onUnlocked=()=>{}){'],["error='';setMaster(.68)","error='';setMaster(.68);onUnlocked()"]]){assert.equal(audioSource.split(a).length,2,a);audioSource=audioSource.replace(a,b)}
try{
 fs.writeFileSync(audioPath,audioSource);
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
 patch('const dt=last?', 'const dt=q.get("fixedDt")==="1"?1/60:last?');
 // Original static geometry only: exclude avatar group, lights and camera. Preserve all transforms.
 patch('camera();await r.compileAsync(scene,cam);','scene.updateMatrixWorld(true);let frozen=0;if(q.get("staticMatrix")==="1")for(const o of scene.children){if(o.isMesh&&!o.isSkinnedMesh){o.updateMatrix();o.updateMatrixWorld(true);o.matrixAutoUpdate=false;o.matrixWorldAutoUpdate=false;frozen++}}camera();await r.compileAsync(scene,cam);');
 patch('stats:()=>({entry:', 'stats:()=>({frozen,entry:');
 sizes.perf=build('perf');
 s=baseS;e=baseE;
 // Lightweight isolated art surface candidate, without GLTFLoader.
 s="import {surfaceArt} from './art-reset-xii-surfaces.js';\n"+s;
 patch('await load();const audit=build();','await load();const audit=build();await surfaceArt(T,scene,geo,mats,tex,q,null,null);');
 patch('stats:()=>({entry:', 'stats:()=>({artMode:scene.userData.artMode,entry:');
 sizes.art=build('art');
 s=baseS;e=baseE;
 // Lightweight static glTF subset, source materials and node matrices preserved.
 s="import {addOak} from './art-reset-xii-oak-runtime.js';import {oakData} from './art-reset-xii-oak-data.js';\n"+s;
 patch('await load();const audit=build();','await load();const audit=build();if(q.get("art")==="tree")await addOak(T,scene,geo,mats,tex,oakData);');
 patch('stats:()=>({entry:', 'stats:()=>({tree:scene.userData.tree,entry:');
 sizes.tree=build('tree');

}finally{fs.writeFileSync(garden,original);fs.writeFileSync(entry,originalEntry);fs.writeFileSync(audioPath,audioOriginal)}
fs.writeFileSync(out+'/sizes.json',JSON.stringify(sizes,null,2));
