/* CELESTIA Peach sound I: original deterministic instrumental & non-verbal sound synthesis.
   No recordings, speech synthesis, external API or network. All runtime sources are actual AudioBuffers. */
'use strict';
function createPeachSound(){
 const $=id=>document.getElementById(id),TAU=Math.PI*2,rate=24000,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const settings={music:true,environment:true,character:true};try{const s=JSON.parse(sessionStorage.getItem('celestia-peach-sound')||'{}');for(const k of Object.keys(settings))if(typeof s[k]==='boolean')settings[k]=s[k]}catch{}
 let ctx=null,master=null,buses={},sources={},gains={},pans={},buffers={},voices=new Set(),events=[],cooldowns={},suspended=false,menu=false,hidden=document.hidden,disposed=false,building=false,unlockCount=0,lastUpdate=-1,position=[0,4.55],sky='day',angle=.52,unavailable=false,epoch=0,resumePending=false,lastVoice=0,voiceSerial=0,meter=null,meterData=null,signal=0,lastMeter=-1,lastResumeError='',resumeAttempts=0,readyGraph=false;
 function log(kind,extra={}){events.push({kind,t:ctx?.currentTime||0,...extra});if(events.length>180)events.shift()}
 function setLabel(){for(const k of Object.keys(settings)){const e=$('sound-'+k);e.textContent=settings[k]?'开启':'关闭';e.setAttribute('aria-pressed',String(settings[k]))}
 const running=ctx?.state==='running'&&readyGraph&&!suspended,button=$('peachSoundUnlock'),allMuted=!Object.values(settings).some(Boolean);
 const status=unavailable?'声音初始化失败，请重新打开页面':!ctx?'等待触屏开启':suspended?'声音暂停':running?(allMuted?'三路声音均已关闭':signal>.0001?'混音有信号 · RMS '+signal.toFixed(4):'音频运行 · 暂无信号'):(lastResumeError?'解锁失败，请再轻触':'等待浏览器允许声音，请轻触重试');
 $('peachSoundStatus').textContent=status;button.textContent=unavailable?'声音不可用':running?'♪ 试听声音':'♪ 开启声音';button.setAttribute('aria-label',running?'试听桃源声音（手动诊断短音）':'开启或重试桃源声音');button.disabled=unavailable||disposed;button.hidden=false;
 }
 function observeRunning(){if(!ctx||disposed||!readyGraph)return;if(ctx.state==='running'&&!suspended){if(!unlockCount){unlockCount=1;log('unlock',{trusted:true,sampleRate:ctx.sampleRate})}lastResumeError='';setBuses();updateTargets()}setLabel()}
 function measure(){if(!ctx||!meter||ctx.state!=='running'||suspended){signal=0;return}meter.getFloatTimeDomainData(meterData);let sum=0;for(const x of meterData)sum+=x*x;signal=Math.sqrt(sum/meterData.length)}
 function save(){try{sessionStorage.setItem('celestia-peach-sound',JSON.stringify(settings))}catch{}}
 function ramp(node,target,seconds=.16){if(!node||!ctx||ctx.state==='closed')return;const p=node.gain,t=ctx.currentTime;p.cancelScheduledValues(t);p.setTargetAtTime(target,t,seconds/3)}
 function setPan(node,target){if(!node||!ctx||ctx.state==='closed')return;const t=ctx.currentTime;node.pan.cancelScheduledValues(t);node.pan.setTargetAtTime(clamp(target,-.72,.72),t,.08)}
 function setBuses(){for(const k of Object.keys(settings)){const target=settings[k]&&!suspended?1:0,node=buses[k];if(k==='character'&&node&&ctx&&ctx.state!=='closed'){/* Cue-only bus may be unpulled: set the native parameter explicitly. */const p=node.gain;p.cancelScheduledValues(ctx.currentTime);p.value=target;}else ramp(node,target)}}
 function killVoices(){for(const v of voices){try{v.source.stop();v.source.disconnect();v.gain.disconnect()}catch{}}voices.clear()}
 function seeded(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296*2-1}}
 function make(name,duration,fill,channels=1){const b=ctx.createBuffer(channels,Math.round(duration*rate),rate);for(let c=0;c<channels;c++){const out=b.getChannelData(c);fill(out,c);for(let i=0;i<out.length;i++)if(!Number.isFinite(out[i]))throw Error('nonfinite '+name)}buffers[name]=b;return b}
 function addTone(out,start,dur,f,amp,kind,pan=0){const begin=Math.round(start*rate),n=Math.min(Math.round(dur*rate),out.length-begin);for(let i=0;i<n;i++){const t=i/rate,q=t/dur,a=Math.min(1,t/(kind==='flute'?.16:.012)),end=Math.min(1,(dur-t)/.14);let x;if(kind==='flute'){const phase=TAU*f*t+.22*Math.sin(TAU*4.1*t);x=(Math.sin(phase)+.16*Math.sin(2*phase)+.035*Math.sin(3*phase))*Math.sin(Math.PI*q)**.65}else{const phase=TAU*f*t;x=(Math.sin(phase)+.33*Math.sin(2.003*phase)*Math.exp(-t*4)+.12*Math.sin(3.006*phase)*Math.exp(-t*8))*Math.exp(-t*1.85)}out[begin+i]+=amp*a*end*x}}
 const note=m=>440*Math.pow(2,(m-69)/12);
 let bridgeDistance=0;const bridgeStepsEnabled=new URLSearchParams(window.location.search).get('bridgeSteps')!=='0';
 const doorEnabled=new URLSearchParams(window.location.search).get('doorSound')!=='0';
 function createSources(){
   if(bridgeStepsEnabled)make('bridgeStep',.19,out=>{const rng=seeded(42067);let low=0;for(let i=0;i<out.length;i++){const t=i/rate,n=rng();low+=.10*(n-low);out[i]=Math.min(1,i/80,(out.length-1-i)/160)*Math.exp(-t*29)*(.052*Math.sin(TAU*165*t)+.026*Math.sin(TAU*305*t)+.042*low);}});

   if(doorEnabled)make('doorOpen',.86,out=>{const rng=seeded(74083);let low=0,mid=0,phase=0;
     for(let i=0;i<out.length;i++){const t=i/rate,n=rng();low+=.035*(n-low);mid+=.13*(n-mid);
       const u=clamp((t-.075)/.67,0,1),env=Math.sin(Math.PI*u)**1.45;
       phase+=TAU*(158+38*Math.sin(Math.PI*u)+7*Math.sin(TAU*3.4*t))/rate;
       const friction=env*(.11*low+.062*(mid-low)+.039*Math.sin(phase)+.014*Math.sin(phase*2.17))*(.75+.25*Math.sin(TAU*11*t)**2);
       const knock=(at,f,a)=>{const q=t-at;return q<0?0:a*Math.min(1,q/.004)*Math.exp(-q*43)*(.68*Math.sin(TAU*f*q)+.32*(mid-low))};
       out[i]=(friction+knock(.026,245,.10)+knock(.73,138,.065))*Math.min(1,i/240,(out.length-1-i)/480)
     }});

   // 16 bars, 4/4, 64 seconds (60 BPM). Original pentatonic melody and spacious plucks.
   const melody=[[0,72,1.65],[2,74,1.65],[4,76,2.7],[7,79,.85],[8,76,1.8],[10,74,1.8],[12,72,2.65],[15,69,.8],[16,67,1.8],[18,69,1.8],[20,72,2.7],[23,74,.8],[24,76,1.7],[26,79,1.75],[28,76,2.6],[31,74,.8],[32,72,1.75],[34,76,1.7],[36,81,2.6],[39,79,.8],[40,76,1.75],[42,74,1.75],[44,72,2.6],[47,69,.85],[48,67,1.75],[50,72,1.75],[52,74,2.65],[55,76,.8],[56,74,1.75],[58,69,1.75],[60,72,2.9]];
   const roots=[48,55,53,48,45,53,55,48,48,45,53,55,45,53,55,48];
   make('music',64,(out,c)=>{for(let bar=0;bar<16;bar++){const r=roots[bar],t=bar*4;for(const [offset,m,a] of [[.08,r,.090],[1.5,r+12,.052],[2.72,r+7,.050]])addTone(out,t+offset+(c?.012:0),Math.min(2.8,64-t-offset-.05),note(m),a,'pluck')}
    for(const [t,m,d] of melody){addTone(out,t,d,note(m),.069,'flute');if(t+.23+d<63.8)addTone(out,t+.23,d,note(m),c?.014:.009,'flute')}
    for(let i=0;i<out.length;i++){const t=i/rate;out[i]*=Math.min(1,t/.6,(64-t)/.7)}},2);
   // All loops are periodic at endpoints: fade only the narrow seam or use periodic modulation.
   function noiseBed(name,dur,seed,kind){make(name,dur,out=>{const rng=seeded(seed);let slow=0,fast=0;for(let i=0;i<out.length;i++){const t=i/rate,n=rng();slow+=.012*(n-slow);fast+=.15*(n-fast);let y=kind==='water'?.47*(fast-slow)+.16*slow+.012*Math.sin(TAU*620*t+Math.sin(TAU*.5*t)*.8):.68*slow+.17*fast;const mod=.76+.18*Math.sin(TAU*2*t/dur)+.05*Math.cos(TAU*7*t/dur);out[i]=y*mod*Math.min(1,i/360,(out.length-1-i)/360)}})}
   noiseBed('water',8,64101,'water');noiseBed('wind',12,8109,'wind');
   make('birds',16,out=>{for(const [start,f] of [[1.1,1480],[1.38,1760],[6.6,1280],[7.02,1570],[12.5,1670]])for(let i=0,n=Math.round(.22*rate);i<n;i++){const t=i/rate,q=i/n,j=Math.round(start*rate)+i;out[j]+=.075*Math.sin(Math.PI*q)**1.8*Math.sin(TAU*(f*t+120*t*t)+.15*Math.sin(TAU*21*t))}});
   make('crickets',12,out=>{for(let j=0;j<16;j++){const start=j*.68+.13;for(let i=0,n=Math.round(.095*rate);i<n;i++){const q=i/n,t=i/rate;out[Math.round(start*rate)+i]+=.055*Math.sin(Math.PI*q)**2*Math.sin(TAU*3150*t)*(.6+.4*Math.sin(TAU*33*t)**2)}}});
   const gestures={foxCurious:[[0,.22,580,900],[.25,.18,730,540]],foxHappy:[[0,.20,660,940],[.23,.23,800,660]],foxBye:[[0,.28,820,490]],heroWonder:[[0,.31,420,690]],heroJoy:[[0,.16,610,820],[.21,.21,720,620]],heroQuiet:[[0,.43,440,390]]};
   for(const [name,notes] of Object.entries(gestures)){const d=notes.at(-1)[0]+notes.at(-1)[1]+.10;make(name,d,out=>{for(const [start,dur,a,b] of notes)for(let i=0,n=Math.round(dur*rate);i<n;i++){const t=i/rate,q=i/n,p=TAU*(a*t+(b-a)*t*t/(2*dur))+.12*Math.sin(TAU*7*t),en=Math.sin(Math.PI*q)**1.4;out[Math.round(start*rate)+i]+=.19*en*(Math.sin(p)+.15*Math.sin(2*p)+.035*Math.sin(3*p))}})}
 }
 function loop(name,bus,initial,spatial=false){const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=buffers[name];s.loop=true;g.gain.value=initial;s.connect(g);let end=g;if(spatial&&ctx.createStereoPanner){const p=ctx.createStereoPanner();g.connect(p);pans[name]=p;end=p}end.connect(buses[bus]);s.start();sources[name]=s;gains[name]=g}
 function targets(){const [x,z]=position,edge=.38*Math.sin(x*.46),d=Math.abs(z-edge),tree=Math.hypot(x+1.1,z+2.1);return {water:.09+.70/(1+(d/1.05)**2),wind:.19+.24/(1+(tree/2.0)**2),birds:sky==='night'?0:sky==='dusk'?.18:.35,crickets:sky==='night'?.42:sky==='dusk'?.17:0,waterPan:clamp((edge-z)*Math.sin(angle)*.12,-.6,.6),windPan:clamp(((-1.1-x)*Math.cos(angle)-(-2.1-z)*Math.sin(angle))*.075,-.6,.6)}}
 function updateTargets(){if(!ctx||ctx.state==='closed'||!gains.water)return;const t=targets();for(const k of ['water','wind','birds','crickets'])ramp(gains[k],t[k],.32);setPan(pans.water,t.waterPan);setPan(pans.wind,t.windPan)}
 function syncPause(){suspended=menu||hidden;setBuses();if(suspended){killVoices();if(ctx?.state==='running')void ctx.suspend().catch(()=>{});log('pause',{menu,hidden})}else if(ctx&&!disposed&&ctx.state!=='closed'){void resume();log('resume')};setLabel()}
 function resume(trusted=false){if(!ctx||disposed||suspended||ctx.state==='closed')return;if(ctx.state==='running'){observeRunning();return}if(resumePending&&!trusted)return;
 resumePending=true;resumeAttempts++;const current=ctx;log('resume-attempt',{trusted,attempt:resumeAttempts});
 // Call synchronously in the trusted pointerup/click task; a pending earlier promise cannot block a later user gesture.
 try{Promise.resolve(current.resume()).then(()=>{if(disposed||current!==ctx)return;if(suspended){void current.suspend().catch(()=>{});return}observeRunning()},e=>{if(current===ctx){lastResumeError=String(e);log('resume-error',{message:lastResumeError})}}).finally(()=>{if(current===ctx){resumePending=false;setLabel()}})}catch(e){resumePending=false;lastResumeError=String(e);setLabel()}
 }
 function unlock(e){if(!e?.isTrusted||disposed||unavailable||hidden||building)return;if(ctx){resume(true);return}const AC=window.AudioContext||window.webkitAudioContext;if(!AC){unavailable=true;setLabel();return}building=true;try{
 ctx=new AC();ctx.onstatechange=()=>{if(disposed)return;if(suspended&&ctx.state==='running'){void ctx.suspend().catch(()=>{});return}observeRunning()};resume(true);
 master=ctx.createGain();master.gain.value=.72;master.connect(ctx.destination);meter=ctx.createAnalyser();meter.fftSize=2048;meterData=new Float32Array(meter.fftSize);master.connect(meter);
 for(const k of Object.keys(settings)){const g=ctx.createGain();g.gain.value=settings[k]&&!suspended?1:0;g.connect(master);buses[k]=g}createSources();loop('music','music',.90);loop('water','environment',0,true);loop('wind','environment',0,true);loop('birds','environment',0);loop('crickets','environment',0);readyGraph=true;observeRunning();if(suspended&&ctx.state==='running')void ctx.suspend().catch(()=>{});
 }catch(e){log('audio-error',{message:String(e)});unavailable=true;if(ctx&&ctx.state!=='closed')void ctx.close().catch(()=>{});setLabel()}finally{building=false}}
 function audition(e){if(!e?.isTrusted||!ctx||ctx.state!=='running'||!readyGraph||disposed||suspended||voices.size>=2)return;const now=ctx.currentTime;if(now-lastVoice<.45||(now-(cooldowns.manualTest??-Infinity))<1.8)return;lastVoice=now;cooldowns.manualTest=now;
 // Only an explicit button click requests this diagnostic; intentionally audible even if all three ordinary buses are off.
 const source=ctx.createBufferSource(),gain=ctx.createGain(),v={source,gain};gain.gain.value=.85;source.buffer=buffers.heroWonder;source.connect(gain);gain.connect(master);voices.add(v);source.onended=()=>{voices.delete(v);try{source.disconnect();gain.disconnect()}catch{}};source.start();log('manual-test',{active:voices.size});}
 function cue(name){if(!ctx||ctx.state!=='running'||disposed||suspended||!(['doorOpen','bridgeStep'].includes(name)?settings.environment:settings.character)||!buffers[name])return;const now=ctx.currentTime,door=name==='doorOpen',step=name==='bridgeStep';if((!door&&!step&&now-lastVoice<.45)||now-(cooldowns[name]??-Infinity)<(step?.19:door?1:1.8)){log('cue-skip',{name,reason:'cooldown'});return}if(voices.size>=2){log('cue-skip',{name,reason:'voice-cap'});return}if(!step)lastVoice=now;cooldowns[name]=now;const source=ctx.createBufferSource(),gain=ctx.createGain(),v={source,gain};gain.gain.value=step?.48:door?.72:.68;source.buffer=buffers[name];source.connect(gain);gain.connect(buses[door||step?'environment':'character']);voices.add(v);source.onended=()=>{voices.delete(v);try{source.disconnect();gain.disconnect()}catch{}};source.start();log('cue',{name,id:++voiceSerial,active:voices.size})}
 function onLife(kind,detail){if(kind==='portal')cue(doorEnabled?'doorOpen':'heroJoy');else if(kind==='dialog-open')cue('foxCurious');else if(kind==='choice')cue(detail.id==='together'?'foxHappy':'foxBye');else if(kind==='thought')cue(detail.id==='entry'||detail.id==='fox'?'heroWonder':detail.id==='tree'||detail.id==='bridge'?'heroJoy':'heroQuiet');else if(kind==='reset')killVoices()}
 function update(pos,heading,newSky,open,motion=null){position=[...pos];angle=heading;sky=newSky;if(open!==menu){menu=open;syncPause()}if(bridgeStepsEnabled&&motion?.bridge&&motion.distance>.0005&&!motion.quiet&&!open&&!hidden&&settings.environment&&ctx?.state==='running'){bridgeDistance+=motion.distance;if(bridgeDistance>=.48){bridgeDistance%=.48;cue('bridgeStep')}}else bridgeDistance=0;if(ctx&&ctx.currentTime-lastUpdate>.12){lastUpdate=ctx.currentTime;updateTargets()}if(ctx&&performance.now()-lastMeter>350){lastMeter=performance.now();measure();setLabel()}}
 for(const k of Object.keys(settings))$('sound-'+k).onclick=()=>{settings[k]=!settings[k];if(k==='character'&&!settings[k])killVoices();save();setBuses();setLabel();log('toggle',{bus:k,enabled:settings[k]})};
 const handler=e=>{if(!e.isTrusted)return;if(e.target===$('peachSoundUnlock'))return;unlock(e)};
 const down=e=>{if(e.pointerType==='mouse')handler(e)};
 document.addEventListener('pointerdown',down,{capture:true,passive:true});document.addEventListener('pointerup',handler,{capture:true,passive:true});document.addEventListener('click',handler,{capture:true,passive:true});document.addEventListener('keydown',handler,{capture:true,passive:true});
 $('peachSoundUnlock').onclick=e=>{if(!e.isTrusted)return;const running=ctx?.state==='running'&&readyGraph&&!suspended;unlock(e);if(running)audition(e)};
 const visibility=()=>{hidden=document.hidden;syncPause()};document.addEventListener('visibilitychange',visibility);
 function pauseMenu(v){if(menu!==v){menu=v;syncPause()}}
 function reset(){bridgeDistance=0;killVoices();log('reset')}
 function dispose(){if(disposed)return;disposed=true;epoch++;document.removeEventListener('pointerdown',down,true);document.removeEventListener('pointerup',handler,true);document.removeEventListener('click',handler,true);document.removeEventListener('keydown',handler,true);$('peachSoundUnlock').onclick=null;document.removeEventListener('visibilitychange',visibility);killVoices();for(const s of Object.values(sources)){try{s.stop();s.disconnect()}catch{}}for(const n of [...Object.values(gains),...Object.values(pans),...Object.values(buses),meter,master])try{n?.disconnect()}catch{}sources={};gains={};pans={};buses={};buffers={};meter=null;meterData=null;signal=0;readyGraph=false;if(ctx&&ctx.state!=='closed')void ctx.close().catch(()=>{});log('dispose');setLabel()}
 // Read-only evidence. PCM tap in CI instruments native WebAudio create/connect, not a production recording path.
 function inspect(){return {bridgeStepsEnabled,bridgeDistance,state:ctx?.state||'locked',unlockCount,readyGraph,signal,resumeAttempts,lastResumeError,disposed,suspended,menu,hidden,settings:{...settings},target:targets(),bus:Object.fromEntries(Object.entries(buses).map(([k,g])=>[k,g.gain.value])),loopGains:Object.fromEntries(Object.entries(gains).map(([k,g])=>[k,g.gain.value])),activeLoops:Object.keys(sources).length,voices:voices.size,sources:Object.fromEntries(Object.entries(buffers).map(([k,b])=>[k,{length:b.length,rate:b.sampleRate,channels:b.numberOfChannels,duration:b.duration}])),events:events.map(e=>({...e}))}}
 setLabel();return {update,pauseMenu,onLife,reset,dispose,inspect}
}
