'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const dir='seamless/',manifest={},pcm=[];
for(const k of ['jiangnan','moonsea']){
 const raw=fs.readFileSync(k+'/world.js','utf8'),rain=k==='jiangnan';let s=raw;
 const line=(name)=>{const a=raw.split('\n').filter(l=>l.startsWith('function '+name+'('));assert.equal(a.length,1,k+name);return a[0]};
 pcm.push(line(rain?'rainBuffer':'noiseBuffer'));
 function one(a,b){assert.equal(s.split(a).length,2,k+': '+a);s=s.replace(a,b)}
 function lineReplace(prefix,body){const a=s.split('\n').filter(l=>l.startsWith(prefix));assert.equal(a.length,1,k+prefix);one(a[0],body)}
 one("(async()=>{'use strict';","export default async function createRealm(sharedEngine,signal,scope,canvas,platform,sound,initialClock,checkpoint){'use strict';\nlet active=false;const api={};const listen=(target,type,fn,options={})=>target.addEventListener(type,e=>{if(active)fn(e)},{...options,signal});");
 one("const B=BABYLON,$=id=>document.getElementById(id),canvas=$('view'),platform=window.CELESTIA_PLATFORM,V=", "const B=BABYLON,$=id=>id==='stage'?scope:id==='view'?canvas:scope.querySelector('#'+id),V=");
 one("engine=new B.Engine(canvas,true,{alpha:true,antialias:true,preserveDrawingBuffer:true,stencil:true,premultipliedAlpha:false},false);","engine=sharedEngine;");
 one("restore(window.CELESTIA_CLOCK_HANDOFF);","restore(initialClock);");

 // Explicit construction-only boundaries. Never yield inside an input callback or render loop.
 const check="if(checkpoint.due())await checkpoint.yield();";
 const markers=rain?["// True curved canal","// Hero stone bridge","// Weathered masonry","// Uneven roofline","// Secondary courtyard","// Wispy willow","// Continuous layered hill","// A quiet oil-paper","// Fixed original local","// Small procedural sign","// Exact existing GLB","let pos=[...startPos]"]:["// Broad horizon","// Exact sampleable","// Rich open-water","// Three asymmetric","// A moon that","// Hand-shaped luminous","// Long-coast landmarks","// A faint broad","// Separate actual scene","// Original seamless surf","// FREEDOM I","// A modest fishing","// Two tiny shore","// Exact existing GLB","let pos=[...startPos]"];
 const loops=rain?["for(let i=0;i<51;i++){","for(const [i,a] of houses.entries()){","for(const [i,row] of [[-22,1,4.6","for(const [x,side,scale] of [[10.5","for(const [key,g] of groups){","for(const spec of shopSigns){"]:["for(let k=0;k<horizonIsles.length;k++){","for(let i=0;i<20;i++){","for(let i=0;i<9;i++){const rows=","for(const b of benches){","for(let i=0;i<18;i++){","for(let i=0;i<12;i++){","for(const [key,g] of groups){"];
 for(const prefix of markers){const l=s.split('\n').filter(l=>l.startsWith(prefix));assert.equal(l.length,1,k+prefix);one(l[0],check+'\n'+l[0])}
 for(const prefix of loops){const l=s.split('\n').filter(l=>l.startsWith(prefix));assert.equal(l.length,1,k+prefix);const at=l[0].indexOf('){')+2;assert(at>1);one(l[0],l[0].slice(0,at)+check+l[0].slice(at))}
 one("const result=await B.SceneLoader.ImportMeshAsync","if(checkpoint.due())await checkpoint.yield();const result=await B.SceneLoader.ImportMeshAsync");
 one("const loaded=result.meshes.filter","if(checkpoint.due())await checkpoint.yield();const loaded=result.meshes.filter");
 one("frames++;raf=requestAnimationFrame(frame)","frames++;platform.frame?.(t,performance.now(),lastMS);raf=requestAnimationFrame(frame)");


 one("const raw=platform.raw,dv=new DataView(raw.buffer),d=JSON.parse(new TextDecoder().decode(raw.subarray(20,20+dv.getUint32(12,true))));","const raw=platform.raw,metaStart=performance.now(),dv=new DataView(raw.buffer),d=platform.modelMetadata||JSON.parse(new TextDecoder().decode(raw.subarray(20,20+dv.getUint32(12,true))));platform.profile('metadata',metaStart);");
 one("const result=await B.SceneLoader.ImportMeshAsync","const importStart=performance.now();const result=await B.SceneLoader.ImportMeshAsync");
 one("for(const n of d.nodes){","platform.profile('glbImport',importStart);for(const n of d.nodes){");
 one("frames++;platform.frame?.(t,performance.now(),lastMS);raf=requestAnimationFrame(frame)","frames++;platform.frame?.(t,performance.now(),lastMS,frames);raf=requestAnimationFrame(frame)");

 // Replace only per-realm global diagnostic exports with instance-owned APIs.
 s=s.replace(/window\.([a-zA-Z]+)\s*=/g,'api.$1=');
 if(rain){
  lineReplace("async function unlockRain(","async function unlockRain(e){if(e?.isTrusted&&active)await sound.unlock(e)}");
  lineReplace("function rainAudioState(","function rainAudioState(){return sound.sample()}");
  lineReplace("$('rainSound').onclick","$('rainSound').onclick=e=>{if(e.isTrusted&&active){sound.toggle(e);$('rainSound').textContent=sound.muted()?'关闭':'开启'}};");
  lineReplace("document.addEventListener('visibilitychange',()=>{if(document.hidden&&rainCtx","");
 }else{
  lineReplace("async function unlockSeaAudio(","async function unlockSeaAudio(e){if(e?.isTrusted&&active)await sound.unlock(e)}");
  lineReplace("function splashSound(","function splashSound(){if(active)sound.splash()}");
  lineReplace("function audioState(","function audioState(){return sound.sample()}");
  lineReplace("$('seaSound').onclick","$('seaSound').onclick=e=>{if(e.isTrusted&&active){sound.toggle(e);$('seaSound').textContent=sound.muted()?'关闭':'开启'}};");
  lineReplace("document.addEventListener('visibilitychange',()=>{if(document.hidden&&seaAudio","");
  one("if(surfGain&&seaAudio?.state==='running')surfGain.gain.value=.30+.28*clamp01((5-(pos[1]-shore(pos[0])))/4);","if(active)sound.distance(.30+.28*clamp01((5-(pos[1]-shore(pos[0])))/4));");
 }
 one("function frame(t){if(disposed)return;","function frame(t){if(disposed||!active)return;");
 const tail=s.split('\n').find(l=>l.startsWith("addEventListener('pagehide'"));assert(tail);
 one(tail,"function pause(){if(!active)return;release();active=false;cancelAnimationFrame(raf);prev=0;}\nfunction resume(clock,prefs){if(disposed||active)throw Error('invalid resume');if(clock&&!worldClock.restore(clock))throw Error('clock');if(dream)setDream(false);$('reset').click();if(prefs?.joystick==='fixed'&&joystick!=='fixed'||prefs?.joystick==='floating'&&joystick!=='floating')$('joystickMode').click();if(prefs?.view==='pan'&&viewMode!=='pan')$('panMode').click();$('panMode').setAttribute('aria-pressed',String(viewMode==='pan'));$('"+(rain?'rainSound':'seaSound')+"').textContent=sound.muted()?'关闭':'开启';active=true;prev=0;platform.ready();raf=requestAnimationFrame(frame);}\nfunction dispose(){if(disposed)return;pause();disposed=true;scene.dispose();}\nreturn {scene,api,scope,pause,resume,dispose,inputState:()=>({dream,joystick,viewMode}),quickState:(checkGL=false)=>({frames,position:[...pos],velocity:[...vel],stick:[...stick],angle,joystick,walkable:walkable(...pos),dream,menuOpen,seated:"+(rain?'false':'!!seated')+",glError:checkGL?gl.getError():null}),get active(){return active},get frames(){return frames},state:api."+(rain?'jiangnanState':'realmState')+"};");
 one("}catch(e){console.error(e);platform.fail(e);scene?.dispose();engine?.dispose()}})();","}catch(e){platform.fail(e);scene?.dispose();throw e}}");
 s=s.replace(/\b(pad|canvas|document)\.addEventListener\(/g,'listen($1,').replace(/(?<![\w.])addEventListener\(/g,'listen(window,');
 assert(!s.includes('new A()')&&!s.includes('window.CELESTIA_PLATFORM')&&!s.includes('engine.dispose()'));fs.writeFileSync(dir+'realm-'+k+'.mjs',s);
 manifest[k]={sourceSha256:crypto.createHash('sha256').update(raw).digest('hex'),derivedSha256:crypto.createHash('sha256').update(s).digest('hex')};
}
fs.writeFileSync(dir+'pcm.mjs','let rainStats,surfRms,surfPeak,splashRms,splashPeak;\n'+pcm.join('\n')+'\nexport {rainBuffer,noiseBuffer};\n');
fs.writeFileSync(dir+'source-manifest.json',JSON.stringify(manifest,null,2));
{
const raw=fs.readFileSync('game.js','utf8');let s=raw;
function one(a,b){assert.equal(s.split(a).length,2,'home '+a);s=s.replace(a,b)}
one("(async()=>{'use strict';const $=id=>document.getElementById(id),canvas=$('view');","export default async function createRealm(sharedEngine,signal,scope,canvas,platform,sound,initialClock,checkpoint){'use strict';let active=false,disposed=false;const api={};const $=id=>id==='stage'?scope:id==='view'?canvas:scope.querySelector('#'+id);const listen=(target,type,fn,options={})=>target.addEventListener(type,e=>{if(active)fn(e)},{...options,signal});");
one("engine=new BABYLON.Engine(canvas,true,{alpha:true,antialias:true,preserveDrawingBuffer:true,stencil:true,premultipliedAlpha:false,disableWebGL2Support:false},false);","engine=sharedEngine;");
one("restore(window.CELESTIA_CLOCK_HANDOFF);","restore(initialClock);");
s=s.replaceAll('window.CELESTIA_PLATFORM','platform').replace(/window\.([a-zA-Z]+)\s*=/g,'api.$1=');
one("function frame(t){if(prev)","function frame(t){if(!active||disposed)return;if(prev)");
one("renderedFrames++;}","renderedFrames++;}");
one("update(dt);render();raf=requestAnimationFrame(frame)","const frameAt=performance.now();update(dt);render();platform.frame?.(t,performance.now(),lastFrameMS,renderedFrames);platform.profile('homeFrameCPU',frameAt);raf=requestAnimationFrame(frame)");
one("function create(){ctx=new AC();","function create(){const audioAt=performance.now();ctx=sound.context();if(!ctx)throw Error('audio context unavailable');");
one("buffers.wind=synth(","const envAt=performance.now();buffers.wind=synth(");
one("const score=composeCelestiaScore(rate),start=ctx.currentTime+.025;","platform.profile('homeEnvironmentPCM',envAt);const scoreAt=performance.now(),score=composeCelestiaScore(rate),start=ctx.currentTime+.025;platform.profile('homeScorePCM',scoreAt);");
one("musicNodes.push({node,gain})}}","musicNodes.push({node,gain})}platform.profile('homeAudioCreate',audioAt)}");
one("limiter.connect(ctx.destination);","limiter.connect(sound.homeOutput());");
one("ctx.onstatechange=refresh;","");
one("for(const name of ['pointerdown','pointerup','touchend','keydown'])window.addEventListener(name,gesture,{capture:true,passive:true});","");
one("button.onclick=()=>{if(enabled&&(!ctx||ctx.state!=='running')){void unlock();return}enabled=!enabled;stepDistance=0;if(enabled)void unlock();else setMaster(0);refresh()};","button.onclick=e=>{if(e.isTrusted&&active){sound.toggle(e);if(!sound.muted())void unlock();refresh()}};");
one("document.addEventListener('visibilitychange',visibility);","");
one("function active(){return enabled&&!disposed&&!hidden&&ctx?.state==='running'}","function activeAudio(){return realmActive()&&enabled&&!disposed&&!document.hidden&&ctx?.state==='running'}");
s=s.replaceAll('if(!active()','if(!activeAudio()').replaceAll('if(active())','if(activeAudio())');
one("function refresh(){const running=ctx?.state==='running';button.textContent=!AC||error?'声音不可用':!enabled?'声音 · 关':running?'声音 · 开':'开启声音';button.setAttribute('aria-pressed',String(enabled&&running));","function realmActive(){return realmIsActive()}function refresh(){const running=ctx?.state==='running';button.textContent=!AC||error?'声音不可用':sound.muted()?'声音 · 关':running?'声音 · 开':'开启声音';button.setAttribute('aria-pressed',String(!sound.muted()&&running));");
one("if(ctx&&ctx.state!=='closed')ctx.close().catch(()=>{});","limiter?.disconnect();");
one("return {update,reset,chime,horizonBell,pet,soul,koi,windChime,dreamStar,craneBreeze,dispose,inspect()","return {update,reset,chime,horizonBell,pet,soul,koi,windChime,dreamStar,craneBreeze,dispose,unlock,refresh,inspect()");
one("const islandAudio=createIslandAudio($('soundMode'));","const realmIsActive=()=>active;const islandAudio=createIslandAudio($('soundMode'));");
for(const name of ['bloomWorld','windWorld','flowWorld','dreamWorld','horizonWorld','horizonSoul','dreamSoul','windSoul','bloomSoul','flowSoul']){const anchor='const '+name+'=';assert.equal(s.split(anchor).length,2,name);one(anchor,'if(checkpoint.due())await checkpoint.yield();'+anchor)}
one("hud();raf=requestAnimationFrame(frame);platform.ready();window.addEventListener('pagehide',()=>{releaseInput();islandAudio.dispose();cancelAnimationFrame(raf);scene.dispose();engine.dispose()},{once:true});","hud();function pause(){if(!active)return;releaseInput();active=false;cancelAnimationFrame(raf);prev=0;}function resume(clock,prefs){if(disposed||active)throw Error('invalid resume');if(clock&&!api.celestiaClock.restore(clock))throw Error('clock');showMenu(false);if(prefs?.joystick)setJoystick(prefs.joystick);if(prefs?.view)setViewMode(prefs.view);active=true;prev=0;platform.ready();islandAudio.refresh();if(sound.context())void islandAudio.unlock();raf=requestAnimationFrame(frame)}function dispose(){if(disposed)return;pause();disposed=true;islandAudio.dispose();scene.dispose()}return {scene,scope,api,pause,resume,dispose,unlockAudio:()=>islandAudio.unlock(),inputState:()=>({joystick:joystickMode,viewMode}),quickState:(checkGL=false)=>({frames:renderedFrames,position:[...pos],velocity:[...vel],stick:[...stick],angle,joystick:joystickMode,walkable:walkable(...pos),menuOpen,done,dream:atmosphere.inspect().quiet||horizonWorld.inspect().quiet,seated:false,glError:checkGL?debugGL.getError():null}),get active(){return active},get frames(){return renderedFrames},state:api.celestiaState};");
one("engine?.dispose();platform.fail(e);error('高清模式无法启动：'+e.message+'。请使用支持 WebGL2 的 Chrome / Edge。');}})();","scene?.dispose();platform.fail(e);throw e}}");
s=s.replace(/\b(window|document|pad|canvas)\.addEventListener\(/g,'listen($1,').replace(/(?<![\w.])addEventListener\(/g,'listen(window,');
assert(!s.includes('engine.dispose()')&&!s.includes('new AC()'));fs.writeFileSync(dir+'realm-home.mjs',s);
manifest.home={sourceSha256:crypto.createHash('sha256').update(raw).digest('hex'),derivedSha256:crypto.createHash('sha256').update(s).digest('hex')};
fs.writeFileSync(dir+'source-manifest.json',JSON.stringify(manifest,null,2));
}

{
// Only extract exact deterministic original synthesis, using a Float32Array-backed buffer adapter in the Worker.
const raw=fs.readFileSync('game.js','utf8'),score=raw.slice(raw.indexOf('function composeCelestiaScore('),raw.indexOf('\nconst soundProfiles='));
const synth=raw.slice(raw.indexOf('function random(seed)'),raw.indexOf('\nfunction refresh(){const running=ctx?.state'));
const assignments=raw.slice(raw.indexOf("buffers.wind=synth("),raw.indexOf("for(const name of ['wind','water','bird','cricket'])playLoop"));
assert(score.startsWith('function composeCelestiaScore(')&&score.endsWith('}'));assert(synth.startsWith('function random(seed)')&&synth.endsWith('return b}'));assert(assignments.includes("buffers.craneBreeze=synth('craneBreeze',2.8,1031);"));
const generated=score+'\nexport function buildHomePCM(){const rate=22050,tau=2*Math.PI,buffers={},ctx={createBuffer(ch,n,r){if(ch!==1||r!==rate)throw Error("buffer format");const a=new Float32Array(n);return {getChannelData(i){if(i!==0)throw Error("channel");return a}}}};\n'+synth+'\n'+assignments+'\nconst music=composeCelestiaScore(rate);return {rate,seconds:music.seconds,buffers:Object.fromEntries(Object.entries(buffers).map(([k,v])=>[k,v.getChannelData(0)])),music:[music.main,music.air]}}\n';
fs.writeFileSync(dir+'home-pcm.mjs',generated);
let s=fs.readFileSync(dir+'realm-home.mjs','utf8');
function one(a,b){assert.equal(s.split(a).length,2,'audio '+a);s=s.replace(a,b)}
one("function create(){const audioAt=performance.now();ctx=sound.context();","async function create(){const waitingAt=performance.now(),prepared=await sound.homePCM();platform.profile('homePCMWait',waitingAt);if(disposed||!sound.context()||sound.context().state==='closed')return;const audioAt=performance.now();ctx=sound.context();");
const start=s.indexOf('const envAt=performance.now();buffers.wind=synth('),end=s.indexOf("for(const name of ['wind','water','bird','cricket'])playLoop",start);assert(start>=0&&end>start);
s=s.slice(0,start)+"const envAt=performance.now();if(prepared){for(const [name,data] of Object.entries(prepared.buffers)){const buffer=ctx.createBuffer(1,data.length,rate);buffer.copyToChannel(data,0);buffers[name]=buffer}}else{"+s.slice(start+'const envAt=performance.now();'.length,end)+"}"+s.slice(end);
one("score=composeCelestiaScore(rate),start=ctx.currentTime+.025;","score=prepared?{main:prepared.music[0],air:prepared.music[1],seconds:prepared.seconds}:composeCelestiaScore(rate),start=ctx.currentTime+.025;");
one("if(!ctx)create();if(ctx.state!=='running')","if(!ctx)await create();if(disposed||!ctx)return;if(ctx.state!=='running')");
one("return {update,reset,chime,horizonBell,pet,soul,koi,windChime,dreamStar,craneBreeze,dispose,unlock,refresh,inspect()","return {update,reset,chime,horizonBell,pet,soul,koi,windChime,dreamStar,craneBreeze,dispose,unlock,refresh,ready:()=>musicNodes.length===2&&Object.keys(loops).length===4,pcm:()=>({rate,buffers:Object.fromEntries(Object.entries(buffers).map(([k,v])=>[k,v.getChannelData(0)])),music:musicNodes.map(x=>x.node.buffer.getChannelData(0))}),inspect()");
one("platform.profile('homeAudioCreate',audioAt)}","sound.releaseHomePCM();platform.profile('homeAudioCreate',audioAt)}");
one("unlockAudio:()=>islandAudio.unlock(),inputState","unlockAudio:()=>islandAudio.unlock(),audioReady:()=>islandAudio.ready(),pcm:()=>islandAudio.pcm(),inputState");
fs.writeFileSync(dir+'realm-home.mjs',s);
manifest.home.derivedSha256=crypto.createHash('sha256').update(s).digest('hex');manifest.homePCM={sourceSha256:crypto.createHash('sha256').update(score+synth+assignments).digest('hex'),derivedSha256:crypto.createHash('sha256').update(generated).digest('hex')};fs.writeFileSync(dir+'source-manifest.json',JSON.stringify(manifest,null,2));
}

{
// Autumn: keep exact verified pavilion, terrain, horse/crow assets and original sound algorithms.
const raw=fs.readFileSync('autumn/world.js','utf8');let s=raw;
function one(a,b){assert.equal(s.split(a).length,2,'autumn '+a);s=s.replace(a,b)}
function line(prefix,to){const q=s.split('\n').filter(x=>x.startsWith(prefix));assert.equal(q.length,1,prefix);one(q[0],to===null?'':to)}
one("(async()=>{'use strict';","export default async function createRealm(sharedEngine,signal,scope,canvas,platform,sound,initialClock,checkpoint){'use strict';let active=false;const api={};const listen=(target,type,fn,opts={})=>target.addEventListener(type,e=>{if(active)fn(e)},{...opts,signal});");
one("const B=BABYLON,$=id=>document.getElementById(id),canvas=$('view'),platform=window.CELESTIA_PLATFORM,V=","const B=BABYLON,$=id=>id==='stage'?scope:id==='view'?canvas:scope.querySelector('#'+id),V=");
one("engine=new B.Engine(canvas,true,{alpha:true,antialias:true,preserveDrawingBuffer:true,stencil:true,premultipliedAlpha:false},false);","engine=sharedEngine;");
one("restore(window.CELESTIA_CLOCK_HANDOFF);","restore(initialClock);");
one("new URL(name,window.location.href)","new URL(name,new URL('../autumn/',import.meta.url))");
for(const marker of ['// Continuous triangulated terrain','// Original positions and route','// Pavilion entrance','// Travel beyond the former','// Two perched crows','// A single distant traveller','// Vertex-alpha smoke fans','// Cache actual pre-merge','// Exact existing GLB player']){const l=s.split('\n').filter(x=>x.startsWith(marker));assert.equal(l.length,1,marker);one(l[0],"if(checkpoint.due())await checkpoint.yield();\n"+l[0])}
one("for(let f=0;f<=24;f++){","for(let f=0;f<=24;f++){if(checkpoint.due())await checkpoint.yield();");
one("await makeHorse('bay',hx,hz,.18,'Eating');","if(checkpoint.due())await checkpoint.yield();await makeHorse('bay',hx,hz,.18,'Eating');");
one("await makeHorse('rest',-4.15,-24.7,2.45,'Idle_2');","if(checkpoint.due())await checkpoint.yield();await makeHorse('rest',-4.15,-24.7,2.45,'Idle_2');");
one("waterMeter.connect(audio.destination);","waterMeter.connect(sound.autumnOutput());");
one("if((!audioOn&&!waterOn)||disposed)return;","if((!audioOn&&!waterOn)||disposed||!active||!sound.context())return;");
one("audio=new A();","audio=sound.context();");
one("audioGain.connect(audio.destination);","audioGain.connect(sound.autumnOutput());");
one("const asset=await crowAssetPromise;if(asset.error)","const asset=await crowAssetPromise;if(disposed||!audio)return;if(asset.error)");
one("crowBuffer=await audio.decodeAudioData(asset.bytes.buffer.slice(0));const p=crowBuffer.getChannelData(0);","const decoded=await audio.decodeAudioData(asset.bytes.buffer.slice(0));if(disposed||!audio)return;crowBuffer=decoded;const p=crowBuffer.getChannelData(0);");
one("let audio=null,audioBuffer=null","const birdVoices=new Set();let audio=null,audioBuffer=null");
one("if(!audioOn||!audio||audio.state!=='running'||!buffer||document.hidden)","if(!active||sound.muted()||!audioOn||!audio||audio.state!=='running'||!buffer||document.hidden)");
one("node.onended=()=>{node.disconnect();gain.disconnect()};","const voice={node,gain};birdVoices.add(voice);node.onended=()=>{birdVoices.delete(voice);node.disconnect();gain.disconnect()};");
line("document.addEventListener('visibilitychange',()=>{if(document.hidden&&audio",null);
one("function frame(t){if(disposed)return;","function frame(t){if(disposed||!active)return;");
one("frames++;raf=requestAnimationFrame(frame)","frames++;platform.frame?.(t,performance.now(),lastMS,frames);raf=requestAnimationFrame(frame)");
s=s.replace(/window\.([a-zA-Z]+)\s*=/g,'api.$1=');
const tail=s.split('\n').find(x=>x.startsWith("addEventListener('pagehide'"));assert(tail);
one(tail,"function pause(){if(!active)return;release();active=false;cancelAnimationFrame(raf);prev=0;}\nfunction resume(clock,prefs){if(disposed||active)throw Error('invalid resume');if(clock&&!worldClock.restore(clock))throw Error('clock');if(dream)setDream(false);$('reset').click();if(prefs?.joystick&&prefs.joystick!==joystick)$('joystickMode').click();if(prefs?.view&&prefs.view!==viewMode)$('panMode').click();$('panMode').setAttribute('aria-pressed',String(viewMode==='pan'));active=true;prev=0;platform.ready();if(sound.context())void unlockBirdAudio();raf=requestAnimationFrame(frame)}\nfunction dispose(){if(disposed)return;pause();disposed=true;for(const {node,gain} of birdVoices){try{node.stop()}catch{}node.disconnect();gain.disconnect()}birdVoices.clear();if(audio){try{waterNode?.stop();waterNode?.disconnect();waterGain?.disconnect();waterPan?.disconnect();waterMeter?.disconnect();audioGain?.disconnect()}catch{}audio=null}scene.dispose()}\nreturn {scene,scope,api,pause,resume,dispose,unlockAudio:unlockBirdAudio,inputState:()=>({dream,joystick,viewMode}),quickState:(checkGL=false)=>({frames,position:[...pos],velocity:[...vel],stick:[...stick],angle,joystick,walkable:walkable(...pos),dream,menuOpen,seated:!!seated,glError:checkGL?gl.getError():null}),get active(){return active},get frames(){return frames},state:api.realmState};");
one("}catch(e){console.error(e);platform.fail(e);scene?.dispose();engine?.dispose()}})();","}catch(e){platform.fail(e);scene?.dispose();throw e}}");
s=s.replace(/\b(pad|canvas|document)\.addEventListener\(/g,'listen($1,').replace(/(?<![\w.])addEventListener\(/g,'listen(window,');
assert(!s.includes('audio=new A()')&&!s.includes('engine.dispose()')&&!s.includes('audio.close()'));fs.writeFileSync(dir+'realm-autumn.mjs',s);
manifest.autumn={sourceSha256:crypto.createHash('sha256').update(raw).digest('hex'),derivedSha256:crypto.createHash('sha256').update(s).digest('hex')};fs.writeFileSync(dir+'source-manifest.json',JSON.stringify(manifest,null,2));
}

const woodPCMParts=[];
for(const k of ['peach','snow']){
const peach=k==='peach',title=peach?'Peach':'Snow',raw=fs.readFileSync(k+'/world.js','utf8'),sources={};let s=raw;
function one(a,b){assert.equal(s.split(a).length,2,k+' '+a);s=s.replace(a,b)}
const files=peach?['sound.js','fish.js','swing.js']:['sound.js','ice.js','rabbit.js','tracks.js','vista.js'];
let helpers='';
for(const file of files){let h=fs.readFileSync(k+'/'+file,'utf8');sources[file]=crypto.createHash('sha256').update(h).digest('hex');
 if(file==='sound.js'){
  const exact=h,flags=peach?['swingCreakEnabled','bridgeStepsEnabled','doorEnabled']:['birdEnabled','doorEnabled','restEnabled'],lines=exact.split('\n');
  const declarations=[' function seeded(seed)',' function make(name,',' function addTone(',' const note='].map(p=>{const l=lines.filter(x=>x.startsWith(p));assert.equal(l.length,1,k+' PCM '+p);return l[0]});
  const begin=exact.indexOf(' function createSources(){'),end=exact.indexOf(' function loop(',begin);
  assert(begin>=0&&end>begin);const synth=exact.slice(begin,end);
  woodPCMParts.push('function build_'+k+'(flags){const TAU=Math.PI*2,rate=24000,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),buffers={},'+flags.map(x=>x+'=flags.'+x).join(',')+';const ctx={createBuffer(ch,n,r){if(r!==rate||![1,2].includes(ch)||!Number.isInteger(n)||n<=0)throw Error("format");const rows=Array.from({length:ch},()=>new Float32Array(n));return {numberOfChannels:ch,length:n,sampleRate:r,getChannelData:i=>rows[i]}}};\n'+declarations.join('\n')+'\n'+synth+'\ncreateSources();return {rate,buffers:Object.fromEntries(Object.entries(buffers).map(([k,v])=>[k,Array.from({length:v.numberOfChannels},(_,i)=>v.getChannelData(i))]))}}\n');
  const replace=(a,b)=>{assert.equal(h.split(a).length,2,k+' sound '+a);h=h.replace(a,b)};
  replace("function create"+title+"Sound(){","function create"+title+"Sound(){let woodWorker={completed:0,terminated:0,fallback:0,pending:false,bytes:0};const flags=()=>({"+flags.join(",")+"});");
  replace('const $=id=>document.getElementById(id),','const $=id=>scope.querySelector("#"+id),');
  replace("function unlock(e){if(!e?.isTrusted||disposed||unavailable||hidden||building)return;","function unlock(e){if(e?.isTrusted)void initialize()}async function initialize(){if(!sharedSound.context()||disposed||unavailable||hidden||building)return;");
  replace("ctx=new AC();ctx.onstatechange=()=>{if(disposed)return;if(suspended&&ctx.state==='running'){void ctx.suspend().catch(()=>{});return}observeRunning()};resume(true);","ctx=sharedSound.context();const waitAt=performance.now();woodWorker.pending=true;const packet=await requestWoodPCM('"+k+"',flags(),realmAbort);woodWorker=packet.trace;platform.profile('"+k+"WorkerRoundTrip',waitAt);if(disposed||realmAbort.aborted||ctx.state==='closed')return;const buildAt=performance.now();");
  replace("master.connect(ctx.destination);","master.connect(sharedSound.realmOutput('"+k+"'));");
  replace("createSources();loop('music'","if(packet.pcm){for(const [name,rows] of Object.entries(packet.pcm.buffers)){const buf=ctx.createBuffer(rows.length,rows[0].length,rate);rows.forEach((a,i)=>buf.copyToChannel(a,i));buffers[name]=buf}}else createSources();loop('music'");
  replace("if(ctx?.state==='running')void ctx.suspend().catch(()=>{});","");
  replace("if(suspended){void current.suspend().catch(()=>{});return}","if(suspended)return;");
  replace("if(suspended&&ctx.state==='running')void ctx.suspend().catch(()=>{});","platform.profile('"+k+"AudioCreate',buildAt);");
  h=h.replaceAll("if(ctx&&ctx.state!=='closed')void ctx.close().catch(()=>{});","");
  replace("document.addEventListener('pointerdown',down,{capture:true,passive:true});document.addEventListener('pointerup',handler,{capture:true,passive:true});document.addEventListener('click',handler,{capture:true,passive:true});document.addEventListener('keydown',handler,{capture:true,passive:true});","");
  replace("document.addEventListener('visibilitychange',visibility);","listen(document,'visibilitychange',visibility);");
  replace("return {update,pauseMenu,onLife,reset,dispose,inspect}","return {update,pauseMenu,onLife,reset,dispose,inspect,initialize,visibility,pcmProof:()=>compareWoodPCM('"+k+"',flags(),buffers)}");
  replace("return {"+(peach?"swingCreakEnabled":"footSyncEnabled")+",","return {worker:{...woodWorker},"+(peach?"swingCreakEnabled":"footSyncEnabled")+",");
  assert(!h.includes('new AC()')&&!h.includes('.suspend()')&&!h.includes('ctx.close()'));
 }else if(file==='vista.js'){
  h=h.replace('window.createSnowVista=function(B,scene){','function createSnowVista(B,scene){');
  const a="const view=document.getElementById('view');view.parentNode.insertBefore(backdrop,view);";assert.equal(h.split(a).length,2);h=h.replace(a,"scope.prepend(backdrop);");
 }
 helpers+='\n'+h+'\n';
}
const prefix=s.slice(0,s.indexOf("(async()=>"));s=s.slice(s.indexOf("(async()=>"));
one("(async()=>{'use strict';","import {requestWoodPCM,compareWoodPCM} from './wood-pcm-client.mjs';\nexport default async function createRealm(sharedEngine,signal,scope,canvas,platform,sharedSound,initialClock,checkpoint){'use strict';const realmAbort=signal;let active=false;const api={};const listen=(target,type,fn,opts={})=>target.addEventListener(type,e=>{if(active)fn(e)},{...opts,signal});\n"+helpers+prefix.replaceAll("document.getElementById(id)","scope.querySelector('#'+id)"));
one("const B=BABYLON,$=id=>document.getElementById(id),canvas=$('view'),platform=window.CELESTIA_PLATFORM,V=","const B=BABYLON,$=id=>id==='stage'?scope:id==='view'?canvas:scope.querySelector('#'+id),V=");
one("engine=new B.Engine(canvas,true,{alpha:true,antialias:true,preserveDrawingBuffer:true,stencil:true,premultipliedAlpha:false},false);","engine=sharedEngine;");
one("restore(window.CELESTIA_CLOCK_HANDOFF);","restore(initialClock);");
s=s.replaceAll("window.celestiaGateState?.()","platform.gateState()").replace(/window\.([a-zA-Z]+)\s*=/g,'api.$1=');
const marks=peach?['// A shallow actual riverbed','// Sculpted directional branch','// Small grove','// Cottage: solid foundation','// A quiet seat','// Distant opaque clouds','// Exact existing GLB player']:['// Continuous radial island side','// Sculpted segmented bamboo','// Warm focal point','// Outdoor brazier','// SNOW GROUND LAB','// SNOW SOUL II','// SNOW REST I','// Exact existing GLB player'];
for(const marker of marks){const l=s.split('\n').filter(x=>x.startsWith(marker));assert.equal(l.length,1,k+marker);one(l[0],"if(checkpoint.due())await checkpoint.yield();\n"+l[0])}
const loop=s.split('\n').filter(x=>x.startsWith('for(const [key,g] of groups){'));assert.equal(loop.length,1);one(loop[0],loop[0].replace('of groups){','of groups){if(checkpoint.due())await checkpoint.yield();'));
one("function frame(t){if(disposed)return;","function frame(t){if(disposed||!active)return;");
one("frames++;raf=requestAnimationFrame(frame)","frames++;platform.frame?.(t,performance.now(),lastMS,frames);raf=requestAnimationFrame(frame)");
const tail=s.split('\n').find(x=>x.startsWith("addEventListener('pagehide'"));assert(tail);
const clear=peach?"swing.dispose();swimmers.dispose();life.clear('exit');":"rabbit.dispose();tracks.dispose();";
one(tail,"function pause(){if(!active)return;closePortal();release();active=false;cancelAnimationFrame(raf);prev=0;}\nfunction resume(clock,prefs){if(disposed||active)throw Error('invalid resume');if(clock&&!worldClock.restore(clock))throw Error('clock');if(dream)setDream(false);$('reset').click();if(prefs?.joystick&&prefs.joystick!==joystick)$('joystickMode').click();if(prefs?.view&&prefs.view!==viewMode)$('panMode').click();$('panMode').setAttribute('aria-pressed',String(viewMode==='pan'));active=true;prev=0;platform.ready();sound.visibility();if(sharedSound.context())sound.initialize();raf=requestAnimationFrame(frame)}\nfunction dispose(){if(disposed)return;pause();disposed=true;sound.dispose();"+clear+"scene.dispose()}\nreturn {scene,scope,api,pause,resume,dispose,unlockAudio:()=>sound.initialize(),prepareAudio:()=>sound.initialize(),woodPCMProof:()=>sound.pcmProof(),probe:(x,z)=>({x,z,walkable:walkable(x,z),surface:height(x,z)}),inputState:()=>({dream,joystick,viewMode}),quickState:(checkGL=false)=>({frames,position:[...pos],velocity:[...vel],stick:[...stick],angle,joystick,walkable:walkable(...pos),dream,menuOpen,seated:"+(peach?"swing.active":"false")+",dialog:"+(peach?"life.inspect().dialog":"false")+",portalOpen,glError:checkGL?gl.getError():null}),get active(){return active},get frames(){return frames},state:api."+k+"State};");
const ending=peach?"}catch(e){console.error(e);platform.fail(e);swing?.dispose();swimmers?.dispose();scene?.dispose();engine?.dispose()}})();":"}catch(e){console.error(e);platform.fail(e);tracks?.dispose();rabbit?.dispose();sound?.dispose();scene?.dispose();engine?.dispose()}})();";
one(ending,"}catch(e){platform.fail(e);"+(peach?"swing?.dispose();swimmers?.dispose();":"tracks?.dispose();rabbit?.dispose();sound?.dispose();")+"scene?.dispose();throw e}}");
s=s.replace(/\b(pad|canvas|document)\.addEventListener\(/g,'listen($1,').replace(/(?<![\w.])addEventListener\(/g,'listen(window,');
assert(!s.includes('engine.dispose()')&&!s.includes('new AC()')&&!s.includes('ctx.close()'));
fs.writeFileSync(dir+'realm-'+k+'.mjs',s);manifest[k]={sourceSha256:crypto.createHash('sha256').update(raw).digest('hex'),helperSources:sources,derivedSha256:crypto.createHash('sha256').update(s).digest('hex')};
}
const woodModule=woodPCMParts.join('\n')+"\nexport function buildWoodPCM(kind,flags){if(kind==='peach')return build_peach(flags);if(kind==='snow')return build_snow(flags);throw Error('unknown wood PCM realm')}\n";
fs.writeFileSync(dir+'wood-pcm.mjs',woodModule);manifest.woodPCM={derivedSha256:crypto.createHash('sha256').update(woodModule).digest('hex')};
fs.writeFileSync(dir+'source-manifest.json',JSON.stringify(manifest,null,2));
