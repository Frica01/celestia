/* CELESTIA Snow & Sound I: original winter music and sound synthesis.
   No recordings, speech synthesis, external API or network. All runtime sources are actual AudioBuffers. */
'use strict';
function createSnowSound(){
 const $=id=>document.getElementById(id),TAU=Math.PI*2,rate=24000,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const settings={music:true,environment:true,character:true};try{const s=JSON.parse(sessionStorage.getItem('celestia-snow-sound')||'{}');for(const k of Object.keys(settings))if(typeof s[k]==='boolean')settings[k]=s[k]}catch{}
 let ctx=null,master=null,buses={},sources={},gains={},pans={},buffers={},voices=new Set(),events=[],cooldowns={},suspended=false,menu=false,hidden=document.hidden,disposed=false,building=false,unlockCount=0,lastUpdate=-1,position=[0,4.55],sky='day',angle=.52,quiet=false,stepDistance=0,lastIce='roam',unavailable=false,epoch=0,resumePending=false,lastVoice=0,voiceSerial=0,meter=null,meterData=null,signal=0,lastMeter=-1,lastResumeError='',resumeAttempts=0,readyGraph=false;
 function log(kind,extra={}){events.push({kind,t:ctx?.currentTime||0,...extra});if(events.length>180)events.shift()}
 function setLabel(){for(const k of Object.keys(settings)){const e=$('sound-'+k);e.textContent=settings[k]?'开启':'关闭';e.setAttribute('aria-pressed',String(settings[k]))}
 const running=ctx?.state==='running'&&readyGraph&&!suspended,button=$('snowSoundUnlock'),allMuted=!Object.values(settings).some(Boolean);
 const status=unavailable?'声音初始化失败，请重新打开页面':!ctx?'等待触屏开启':suspended?'声音暂停':running?(allMuted?'三路声音均已关闭':signal>.0001?'混音有信号 · RMS '+signal.toFixed(4):'音频运行 · 暂无信号'):(lastResumeError?'解锁失败，请再轻触':'等待浏览器允许声音，请轻触重试');
 $('snowSoundStatus').textContent=status;button.textContent=unavailable?'声音不可用':running?'♪ 试听声音':'♪ 开启声音';button.setAttribute('aria-label',running?'试听雪隐声音（手动诊断短音）':'开启或重试雪隐声音');button.disabled=unavailable||disposed;button.hidden=false;
 }
 function observeRunning(){if(!ctx||disposed||!readyGraph)return;if(ctx.state==='running'&&!suspended){if(!unlockCount){unlockCount=1;log('unlock',{trusted:true,sampleRate:ctx.sampleRate})}lastResumeError='';setBuses();updateTargets()}setLabel()}
 function measure(){if(!ctx||!meter||ctx.state!=='running'||suspended){signal=0;return}meter.getFloatTimeDomainData(meterData);let sum=0;for(const x of meterData)sum+=x*x;signal=Math.sqrt(sum/meterData.length)}
 function save(){try{sessionStorage.setItem('celestia-snow-sound',JSON.stringify(settings))}catch{}}
 function ramp(node,target,seconds=.16){if(!node||!ctx||ctx.state==='closed')return;const p=node.gain,t=ctx.currentTime;p.cancelScheduledValues(t);p.setTargetAtTime(target,t,seconds/3)}
 function setPan(node,target){if(!node||!ctx||ctx.state==='closed')return;const t=ctx.currentTime;node.pan.cancelScheduledValues(t);node.pan.setTargetAtTime(clamp(target,-.72,.72),t,.08)}
 function setBuses(){for(const k of Object.keys(settings)){const target=settings[k]&&!suspended?1:0,node=buses[k];if(k==='character'&&node&&ctx&&ctx.state!=='closed'){/* No continuous input on this cue-only bus: set the native param explicitly, including while unpulled. */const p=node.gain;p.cancelScheduledValues(ctx.currentTime);p.value=target;}else ramp(node,target)}}
 function killVoices(bus){for(const v of [...voices]){if(bus&&v.bus!==bus)continue;try{v.source.stop();v.source.disconnect();v.gain.disconnect()}catch{}voices.delete(v)}}
 function seeded(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296*2-1}}
 function make(name,duration,fill,channels=1){const b=ctx.createBuffer(channels,Math.round(duration*rate),rate);for(let c=0;c<channels;c++){const out=b.getChannelData(c);fill(out,c);for(let i=0;i<out.length;i++)if(!Number.isFinite(out[i]))throw Error('nonfinite '+name)}buffers[name]=b;return b}
 function addTone(out,start,dur,f,amp,kind,pan=0){const begin=Math.round(start*rate),n=Math.min(Math.round(dur*rate),out.length-begin);for(let i=0;i<n;i++){const t=i/rate,q=t/dur,a=Math.min(1,t/(kind==='flute'?.16:.012)),end=Math.min(1,(dur-t)/.14);let x;if(kind==='flute'){const phase=TAU*f*t+.22*Math.sin(TAU*4.1*t);x=(Math.sin(phase)+.16*Math.sin(2*phase)+.035*Math.sin(3*phase))*Math.sin(Math.PI*q)**.65}else{const phase=TAU*f*t;x=(Math.sin(phase)+.33*Math.sin(2.003*phase)*Math.exp(-t*4)+.12*Math.sin(3.006*phase)*Math.exp(-t*8))*Math.exp(-t*1.85)}out[begin+i]+=amp*a*end*x}}
 const note=m=>440*Math.pow(2,(m-69)/12);
 const restEnabled=new URLSearchParams(window.location.search).get('restSound')!=='0',doorEnabled=new URLSearchParams(window.location.search).get('doorSound')!=='0';let restSites=[],restVisit=null;
 function createSources(){
   // Original 48-second slow pentatonic winter piece. No external recordings.
   const melody=[[1,69,2.4],[5,72,2.2],[9,76,3.1],[14,74,2.1],[18,72,2.6],[23,67,2.8],[28,69,2.5],[32,72,2.7],[36,76,3.2],[41,74,2.1],[44,69,2.4]];
   make('music',48,(out,c)=>{for(const [t,m,d] of melody){addTone(out,t,d,note(m),.075,'flute');addTone(out,t+.28,d,note(m),c?.013:.010,'flute')}for(const [t,m] of [[0,45],[6,52],[12,48],[18,43],[24,45],[30,48],[36,52],[42,45]]){addTone(out,t+.06,3.8,note(m),.085,'pluck');addTone(out,t+2,2.9,note(m+12),.034,'pluck')}for(let i=0;i<out.length;i++)out[i]*=Math.min(1,i/(rate*.75),(out.length-1-i)/(rate*.9))},2);
   make('wind',14,out=>{const rng=seeded(7191);let low=0,mid=0;for(let i=0;i<out.length;i++){const t=i/rate,n=rng();low+=.004*(n-low);mid+=.036*(n-mid);out[i]=(1.2*low+.18*(mid-low))*(.62+.25*Math.sin(TAU*t/7)+.09*Math.cos(TAU*t/2))*Math.min(1,i/480,(out.length-1-i)/480)}});
   make('hearth',12,out=>{const rng=seeded(4872);let lo=0;for(let i=0;i<out.length;i++){lo+=.08*(rng()-lo);out[i]=.09*lo*Math.min(1,i/360,(out.length-1-i)/360)}for(let k=0;k<38;k++){const t=.15+(k+.35*(rng()+1))*11.6/38,j=Math.round(t*rate),amp=.05+.075*(rng()+1);for(let i=0;i<Math.min(rate*.08,out.length-j);i++)out[j+i]+=amp*rng()*Math.exp(-i/(rate*.012))*Math.min(1,i/12)}});
   make('iceBed',12,out=>{for(const [t,m,d] of [[1.1,81,2.1],[6.8,76,2.3]])addTone(out,t,d,note(m),.032,'pluck')});
   make('iceReply',1.35,out=>{addTone(out,0,1.15,note(79),.14,'pluck');addTone(out,.18,1.03,note(86),.055,'pluck');addTone(out,.43,.78,note(79),.022,'pluck')});
   // Original wood foley: short latch release, band-limited timber creak and soft settling.
   // All layers share a deterministic seed and silent endpoints; not an external recording.
   if(doorEnabled)make('doorOpen',.86,out=>{const rng=seeded(74031);let low=0,mid=0,phase=0;
     for(let i=0;i<out.length;i++){const t=i/rate,n=rng();low+=.035*(n-low);mid+=.13*(n-mid);
       const u=clamp((t-.075)/.67,0,1),env=Math.sin(Math.PI*u)**1.45;
       phase+=TAU*(124+48*Math.sin(Math.PI*u)+7*Math.sin(TAU*3.4*t))/rate;
       const friction=env*(.14*low+.075*(mid-low)+.039*Math.sin(phase)+.014*Math.sin(phase*2.17))*(.75+.25*Math.sin(TAU*11*t)**2);
       const knock=(at,f,a)=>{const q=t-at;return q<0?0:a*Math.min(1,q/.004)*Math.exp(-q*43)*(.68*Math.sin(TAU*f*q)+.32*(mid-low))};
       out[i]=(friction+knock(.026,218,.12)+knock(.73,108,.075))*Math.min(1,i/240,(out.length-1-i)/480)
     }});
   // Sparse original wind-chime voices; 12-second seamless silent-ended loops, no recordings.
   if(restEnabled){make('pineChime',12,out=>{for(const [t,m,d,a] of [[1.1,84,2.6,.095],[1.53,91,2.1,.034],[7.4,86,2.8,.065]])addTone(out,t,d,note(m),a,'pluck')});make('mountainChime',12,out=>{for(const [t,m,d,a] of [[1.7,69,3.4,.105],[2.15,76,2.8,.038],[8.2,72,3.2,.068]])addTone(out,t,d,note(m),a,'pluck')})}
   for(let k=0;k<3;k++)make('snowStep'+k,.24,out=>{const rng=seeded(6207+k*137);let lo=0;for(let i=0;i<out.length;i++){const t=i/rate,n=rng();lo+=.12*(n-lo);const e=Math.min(1,t/.022)*Math.exp(-t*18)*Math.min(1,(.24-t)/.045);out[i]=(.32*lo+.07*(n-lo)+.025*Math.sin(TAU*(95-k*8)*t))*e}});

 }
 function loop(name,bus,initial,spatial=false){const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=buffers[name];s.loop=true;g.gain.value=initial;s.connect(g);let end=g;if(spatial&&ctx.createStereoPanner){const p=ctx.createStereoPanner();g.connect(p);pans[name]=p;end=p}end.connect(buses[bus]);s.start();sources[name]=s;gains[name]=g}
 function restTarget(id){const p=restEnabled&&restSites.find(p=>p.id===id);if(!p||quiet&&restVisit!==id)return {gain:0,pan:0};const dx=p.x-position[0],dz=p.z-position[1],d=Math.hypot(dx,dz),u=clamp(1-d/3.6,0,1),fade=u*u*(3-2*u);return {gain:fade*(quiet?.36:sky==='night'?.22:.26),pan:clamp((dx*Math.cos(angle)-dz*Math.sin(angle))*.22,-.68,.68)}}
 function targets(){const pine=restTarget('listen'),mountain=restTarget('mountain');const [x,z]=position,dx=2.1-x,dz=.1-z,fire=Math.hypot(dx,dz),lake=Math.max(0,Math.hypot((x+1.65)/2,(z+.05)/1.43)-1),q=quiet?.45:1;return {pineChime:pine.gain,mountainChime:mountain.gain,pinePan:pine.pan,mountainPan:mountain.pan,music:quiet?.38:.70,wind:(sky==='night'?.22:sky==='dusk'?.31:.42)*q,hearth:(.035+.75/(1+(fire/1.15)**2))*(quiet?.66:1),iceBed:(.025+.45/(1+(lake/.45)**2))*q,hearthPan:clamp((dx*Math.cos(angle)-dz*Math.sin(angle))*.18,-.68,.68),icePan:clamp(((-1.65-x)*Math.cos(angle)-(-.05-z)*Math.sin(angle))*.14,-.68,.68)}}
 function updateTargets(){if(!ctx||ctx.state==='closed'||!gains.hearth)return;const t=targets();for(const k of ['music','wind','hearth','iceBed'])ramp(gains[k],t[k],.55);setPan(pans.hearth,t.hearthPan);setPan(pans.iceBed,t.icePan);for(const [name,p] of [['pineChime','pinePan'],['mountainChime','mountainPan']]){ramp(gains[name],t[name],.8);setPan(pans[name],t[p])}}
 function syncPause(){suspended=menu||hidden;setBuses();if(suspended){killVoices();if(ctx?.state==='running')void ctx.suspend().catch(()=>{});log('pause',{menu,hidden})}else if(ctx&&!disposed&&ctx.state!=='closed'){void resume();log('resume')};setLabel()}
 function resume(trusted=false){if(!ctx||disposed||suspended||ctx.state==='closed')return;if(ctx.state==='running'){observeRunning();return}if(resumePending&&!trusted)return;
 resumePending=true;resumeAttempts++;const current=ctx;log('resume-attempt',{trusted,attempt:resumeAttempts});
 // Call synchronously in the trusted pointerup/click task; a pending earlier promise cannot block a later user gesture.
 try{Promise.resolve(current.resume()).then(()=>{if(disposed||current!==ctx)return;if(suspended){void current.suspend().catch(()=>{});return}observeRunning()},e=>{if(current===ctx){lastResumeError=String(e);log('resume-error',{message:lastResumeError})}}).finally(()=>{if(current===ctx){resumePending=false;setLabel()}})}catch(e){resumePending=false;lastResumeError=String(e);setLabel()}
 }
 function unlock(e){if(!e?.isTrusted||disposed||unavailable||hidden||building)return;if(ctx){resume(true);return}const AC=window.AudioContext||window.webkitAudioContext;if(!AC){unavailable=true;setLabel();return}building=true;try{
 ctx=new AC();ctx.onstatechange=()=>{if(disposed)return;if(suspended&&ctx.state==='running'){void ctx.suspend().catch(()=>{});return}observeRunning()};resume(true);
 master=ctx.createGain();master.gain.value=.72;master.connect(ctx.destination);meter=ctx.createAnalyser();meter.fftSize=2048;meterData=new Float32Array(meter.fftSize);master.connect(meter);
 for(const k of Object.keys(settings)){const g=ctx.createGain();g.gain.value=settings[k]&&!suspended?1:0;g.connect(master);buses[k]=g}createSources();loop('music','music',.70);loop('wind','environment',0);loop('hearth','environment',0,true);loop('iceBed','environment',0,true);if(restEnabled){loop('pineChime','environment',0,true);loop('mountainChime','environment',0,true)}readyGraph=true;observeRunning();if(suspended&&ctx.state==='running')void ctx.suspend().catch(()=>{});
 }catch(e){log('audio-error',{message:String(e)});unavailable=true;if(ctx&&ctx.state!=='closed')void ctx.close().catch(()=>{});setLabel()}finally{building=false}}
 function audition(e){if(!e?.isTrusted||!ctx||ctx.state!=='running'||!readyGraph||disposed||suspended||voices.size>=2)return;const now=ctx.currentTime;if(now-lastVoice<.45||(now-(cooldowns.manualTest??-Infinity))<1.8)return;lastVoice=now;cooldowns.manualTest=now;
 // Only an explicit button click requests this diagnostic; intentionally audible even if all three ordinary buses are off.
 const source=ctx.createBufferSource(),gain=ctx.createGain(),v={source,gain,bus:'manual'};gain.gain.value=.85;source.buffer=buffers.iceReply;source.connect(gain);gain.connect(master);voices.add(v);source.onended=()=>{voices.delete(v);try{source.disconnect();gain.disconnect()}catch{}};source.start();log('manual-test',{active:voices.size});}
 function cue(name){if(!ctx||ctx.state!=='running'||disposed||suspended||quiet||!((name==='iceReply'||name==='doorOpen')?settings.environment:settings.character)||!buffers[name])return;const now=ctx.currentTime;const step=name.startsWith('snowStep'),door=name==='doorOpen',env=name==='iceReply'||door;if((!door&&now-lastVoice<.16)||now-(cooldowns[name]??-Infinity)<(step?.45:door?1:5)){log('cue-skip',{name,reason:'cooldown'});return}if(voices.size>=2){log('cue-skip',{name,reason:'voice-cap'});return}lastVoice=now;cooldowns[name]=now;const source=ctx.createBufferSource(),gain=ctx.createGain(),v={source,gain,bus:env?'environment':'character'};gain.gain.value=step?.38:door?.72:.55;source.buffer=buffers[name];source.connect(gain);gain.connect(buses[env?'environment':'character']);voices.add(v);source.onended=()=>{voices.delete(v);try{source.disconnect();gain.disconnect()}catch{}};source.start();log('cue',{name,id:++voiceSerial,active:voices.size})}
 let stepIndex=0;
 function onLife(kind,detail){if(kind==='reset')reset();else if(kind==='portal')cue(doorEnabled?'doorOpen':'iceReply')}
 function update(pos,heading,newSky,open,dream,distance,iceMode,sites=[],visit=null){restSites=Array.isArray(sites)?sites:[];restVisit=visit;position=[...pos];angle=heading;sky=newSky;if(open!==menu){menu=open;syncPause()}if(quiet!==dream){quiet=dream;stepDistance=0;if(quiet)killVoices();updateTargets()}
 if(open||dream||hidden||!ctx||ctx.state!=='running'){stepDistance=0;lastIce=iceMode}else{if(iceMode==='rest'&&lastIce!=='rest')cue('iceReply');lastIce=iceMode;if(distance>.0005){stepDistance+=distance;if(stepDistance>=.66){stepDistance%=.66;cue('snowStep'+(stepIndex++%3))}}else stepDistance=0}
 if(ctx&&ctx.currentTime-lastUpdate>.12){lastUpdate=ctx.currentTime;updateTargets()}if(ctx&&performance.now()-lastMeter>350){lastMeter=performance.now();measure();setLabel()}}

 for(const k of Object.keys(settings))$('sound-'+k).onclick=()=>{settings[k]=!settings[k];if(!settings[k]&&k!=='music')killVoices(k);save();setBuses();setLabel();log('toggle',{bus:k,enabled:settings[k]})};
 const handler=e=>{if(!e.isTrusted)return;if(e.target===$('snowSoundUnlock'))return;unlock(e)};
 const down=e=>{if(e.pointerType==='mouse')handler(e)};
 document.addEventListener('pointerdown',down,{capture:true,passive:true});document.addEventListener('pointerup',handler,{capture:true,passive:true});document.addEventListener('click',handler,{capture:true,passive:true});document.addEventListener('keydown',handler,{capture:true,passive:true});
 $('snowSoundUnlock').onclick=e=>{if(!e.isTrusted)return;const running=ctx?.state==='running'&&readyGraph&&!suspended;unlock(e);if(running&&!quiet)audition(e)};
 const visibility=()=>{hidden=document.hidden;syncPause()};document.addEventListener('visibilitychange',visibility);
 function pauseMenu(v){if(menu!==v){menu=v;syncPause()}}
 function reset(){killVoices();stepDistance=0;lastIce='roam';restVisit=null;restSites=[];updateTargets();log('reset')}
 function dispose(){if(disposed)return;disposed=true;epoch++;document.removeEventListener('pointerdown',down,true);document.removeEventListener('pointerup',handler,true);document.removeEventListener('click',handler,true);document.removeEventListener('keydown',handler,true);$('snowSoundUnlock').onclick=null;document.removeEventListener('visibilitychange',visibility);killVoices();for(const s of Object.values(sources)){try{s.stop();s.disconnect()}catch{}}for(const n of [...Object.values(gains),...Object.values(pans),...Object.values(buses),meter,master])try{n?.disconnect()}catch{}sources={};gains={};pans={};buses={};buffers={};meter=null;meterData=null;signal=0;readyGraph=false;if(ctx&&ctx.state!=='closed')void ctx.close().catch(()=>{});log('dispose');setLabel()}
 // Read-only evidence. PCM tap in CI instruments native WebAudio create/connect, not a production recording path.
 function inspect(){return {state:ctx?.state||'locked',unlockCount,readyGraph,signal,resumeAttempts,lastResumeError,disposed,suspended,menu,hidden,quiet,restEnabled,restVisit,settings:{...settings},target:targets(),bus:Object.fromEntries(Object.entries(buses).map(([k,g])=>[k,g.gain.value])),loopGains:Object.fromEntries(Object.entries(gains).map(([k,g])=>[k,g.gain.value])),activeLoops:Object.keys(sources).length,voices:voices.size,sources:Object.fromEntries(Object.entries(buffers).map(([k,b])=>[k,{length:b.length,rate:b.sampleRate,channels:b.numberOfChannels,duration:b.duration}])),events:events.map(e=>({...e}))}}
 setLabel();return {update,pauseMenu,onLife,reset,dispose,inspect}
}
