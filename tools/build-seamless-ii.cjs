'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const dir='lab/seamless-ii/',manifest={},pcm=[];
for(const k of ['jiangnan','moonsea']){
 const raw=fs.readFileSync(k+'/world.js','utf8'),rain=k==='jiangnan';let s=raw;
 const line=(name)=>{const a=raw.split('\n').filter(l=>l.startsWith('function '+name+'('));assert.equal(a.length,1,k+name);return a[0]};
 pcm.push(line(rain?'rainBuffer':'noiseBuffer'));
 function one(a,b){assert.equal(s.split(a).length,2,k+': '+a);s=s.replace(a,b)}
 function lineReplace(prefix,body){const a=s.split('\n').filter(l=>l.startsWith(prefix));assert.equal(a.length,1,k+prefix);one(a[0],body)}
 one("(async()=>{'use strict';","export default async function createRealm(sharedEngine,signal,scope,canvas,platform,sound,initialClock){'use strict';\nlet active=false;const api={};const listen=(target,type,fn,options={})=>target.addEventListener(type,e=>{if(active)fn(e)},{...options,signal});");
 one("const B=BABYLON,$=id=>document.getElementById(id),canvas=$('view'),platform=window.CELESTIA_PLATFORM,V=", "const B=BABYLON,$=id=>id==='stage'?scope:id==='view'?canvas:scope.querySelector('#'+id),V=");
 one("engine=new B.Engine(canvas,true,{alpha:true,antialias:true,preserveDrawingBuffer:true,stencil:true,premultipliedAlpha:false},false);","engine=sharedEngine;");
 one("restore(window.CELESTIA_CLOCK_HANDOFF);","restore(initialClock);");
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
 one(tail,"function pause(){if(!active)return;release();active=false;cancelAnimationFrame(raf);prev=0;}\nfunction resume(clock,prefs){if(disposed||active)throw Error('invalid resume');if(clock&&!worldClock.restore(clock))throw Error('clock');if(dream)setDream(false);$('reset').click();if(prefs?.joystick==='fixed'&&joystick!=='fixed'||prefs?.joystick==='floating'&&joystick!=='floating')$('joystickMode').click();if(prefs?.view==='pan'&&viewMode!=='pan')$('panMode').click();$('panMode').setAttribute('aria-pressed',String(viewMode==='pan'));$('"+(rain?'rainSound':'seaSound')+"').textContent=sound.muted()?'关闭':'开启';active=true;prev=0;platform.ready();raf=requestAnimationFrame(frame);}\nfunction dispose(){if(disposed)return;pause();disposed=true;scene.dispose();}\nreturn {scene,api,scope,pause,resume,dispose,get active(){return active},get frames(){return frames},state:api."+(rain?'jiangnanState':'realmState')+"};");
 one("}catch(e){console.error(e);platform.fail(e);scene?.dispose();engine?.dispose()}})();","}catch(e){platform.fail(e);scene?.dispose();throw e}}");
 s=s.replace(/\b(pad|canvas|document)\.addEventListener\(/g,'listen($1,').replace(/(?<![\w.])addEventListener\(/g,'listen(window,');
 assert(!s.includes('new A()')&&!s.includes('window.CELESTIA_PLATFORM')&&!s.includes('engine.dispose()'));fs.writeFileSync(dir+'realm-'+k+'.mjs',s);
 manifest[k]={sourceSha256:crypto.createHash('sha256').update(raw).digest('hex'),derivedSha256:crypto.createHash('sha256').update(s).digest('hex')};
}
fs.writeFileSync(dir+'pcm.mjs','let rainStats,surfRms,surfPeak,splashRms,splashPeak;\n'+pcm.join('\n')+'\nexport {rainBuffer,noiseBuffer};\n');
fs.writeFileSync(dir+'source-manifest.json',JSON.stringify(manifest,null,2));