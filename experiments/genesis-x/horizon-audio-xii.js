import * as horizonWorld from './horizon-collision-xii.js';
const absent={onDream:()=>false,onBridge:()=>false,onFlow:()=>false,onWind:()=>false,onBloom:()=>false,active:false};const dreamWorld=absent,flowWorld=absent,windWorld=absent,bloomWorld=absent;
function composeCelestiaScore(rate=22050){
// Original score: 16 bars, D major, 72 BPM. Circular tails preserve the loop.
const beat=60/72,n=Math.round(64*beat*rate),main=new Float32Array(n),air=new Float32Array(n),tau=2*Math.PI;
const chords=[[50,57,61,64,66],[49,57,59,64,69],[47,54,57,62,66],[43,55,57,62,66],[50,57,62,64,69],[48,55,60,64,67],[47,54,57,62,66],[45,52,57,61,64],[43,50,55,59,66],[45,52,57,61,64],[47,54,59,62,69],[49,56,59,64,68],[50,57,61,64,66],[43,50,55,59,64],[45,52,57,61,66],[50,57,62,64,69]];
const melody=[[[0,74,1.3],[2,76,.7],[3,78,.8]],[[.5,76,1.2],[2.5,73,1.2]],[[0,74,1.5],[2,69,.9]],[[1,71,.9],[2.5,74,1.1]],[[0,78,1.3],[2,81,1.25]],[[.5,79,1.15],[2.5,76,1.1]],[[0,74,1.4],[2,78,.8],[3,76,.8]],[[.5,73,1.4],[2.5,69,1.2]],[[0,71,1.5],[2.5,74,.9]],[[.5,76,1.1],[2.5,78,1.1]],[[0,81,1.4],[2,78,1.1]],[[1,76,1.2],[2.5,73,.9]],[[0,74,1.1],[1.5,76,.7],[2.75,78,.9]],[[.5,79,1.5],[2.5,74,1.1]],[[0,76,1.4],[2,73,1]],[[.5,74,2.6]]];
function note(dst,midi,at,dur,amp,kind){const start=Math.round(at*beat*rate),hold=dur*beat,release=kind==='pluck'?1.25:.72,len=Math.round((hold+release)*rate),f=440*2**((midi-69)/12),w=tau*f/rate;let sn=0,cs=1,sd=Math.sin(w),cd=Math.cos(w);for(let i=0;i<len;i++){const t=i/rate,a=Math.min(1,t/(kind==='pluck'?.025:.18)),tail=t<=hold?1:Math.max(0,1-(t-hold)/release),env=a*a*tail*tail*(kind==='pluck'?Math.exp(-t*1.72):.72+.28*Math.sin(Math.PI*Math.min(1,t/hold)));const h2=2*sn*cs,h3=sn*(3-4*sn*sn),tone=kind==='pluck'?.72*sn+.20*h2+.065*h3+.015*(2*h2*(2*cs*cs-1)): .94*sn+.045*h2+.015*h3;dst[(start+i)%n]+=amp*env*tone;const ns=sn*cd+cs*sd;cs=cs*cd-sn*sd;sn=ns}}
for(let b=0;b<16;b++){const c=chords[b],t=b*4;note(main,c[0],t,3.5,.075,'pluck');for(const [at,j] of [[0,1],[1,2],[2,3],[3.25,4]])note(main,c[j]+(j===4?0:0),t+at,1.35,.065,'pluck');for(const [at,m,d] of melody[b])note(main,m,t+at,d,.105,'pluck');note(air,c[2],t+.15,3.45,.039,'air');note(air,c[4],t+.3,3.35,.033,'air');if(b%2===1){const [at,m,d]=melody[b][0];note(air,m,t+at+.35,d,.027,'air')}}
for(const dst of [main,air]){const dry=dst.slice(),d1=Math.round(.23*rate),d2=Math.round(.41*rate);for(let i=0;i<n;i++)dst[i]+=dry[(i+n-d1)%n]*.16+dry[(i+n-d2)%n]*.09;let p=0;for(const v of dst)p=Math.max(p,Math.abs(v));if(p>.55)for(let i=0;i<n;i++)dst[i]*=.55/p}
return {main,air,rate,seconds:n/rate};
}
const soundProfiles={home:[.28,1,1,1,.70,.20],bloom:[.15,.36,1.16,.65,.76,.15],wind:[.42,.23,.38,.28,.48,.64],flow:[.13,1,.54,.50,.62,.27],dream:[.10,.20,.12,1.22,.51,.67],horizon:[.23,.17,.20,.38,.46,.72]};
// The world drives audio classification only; movement/collectibles remain untouched.
function celestiaSoundZone(x,z){
if(horizonWorld.onIsland(x,z)||horizonWorld.onHome(x,z))return 'horizon';
if(horizonWorld.onStar(x,z))return x<6.2?'horizon':'dream';
if(dreamWorld.onDream(x,z))return 'dream';
if(dreamWorld.onBridge(x,z))return z>4.1?'dream':'flow';
if(flowWorld.active||flowWorld.onFlow(x,z))return 'flow';
if(windWorld.active||windWorld.onWind(x,z))return 'wind';
if(bloomWorld.onBloom(x,z)||bloomWorld.onBridge(x,z))return 'bloom';
return 'home';
}
function celestiaFootSurface(x,z){
if(horizonWorld.surface(x,z)>0)return 'Jade';
if(horizonWorld.onStar(x,z)||horizonWorld.onHome(x,z)||dreamWorld.onBridge(x,z)||bloomWorld.onBridge(x,z))return 'Cloud';
if((dreamWorld.onDream(x,z)&&Math.abs(x-12.4)<.55)||(flowWorld.onFlow(x,z)&&Math.abs(x-12.4)<.50)||(horizonWorld.onIsland(x,z)&&Math.abs(x)<.60))return 'Stone';
return 'Grass';
}
function createIslandAudio(button){
const AC=window.AudioContext||window.webkitAudioContext,rate=22050,tau=2*Math.PI;
let meter=null;let ctx=null,bus=null,master=null,limiter=null,waterPan=null,environmentBus=null,musicNodes=[],musicSeconds=0,sceneZone='home',stepKinds={Grass:0,Stone:0,Cloud:0,Jade:0},lastStep='',loops={},buffers={},voices=new Set(),enabled=true,disposed=false,hidden=document.hidden,unlocking=false,error='',steps=0,bells=0,chimes=0,stepDistance=0,wasQuiet=false,tick=0,sceneSky='day',waterDistance=0,targetWater=0,targetPan=0,horizonBells=0,horizonGain=0,horizonPan=0,petSounds=0,soulSounds=0,koiSounds=0,nightPondSounds=0,nightPondTimer=0,windChimeSounds=0,dreamStarSounds=0,craneBreezeSounds=0;
const levels={wind:0,water:0,bird:0,cricket:0};
function random(seed){return()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296*2-1}}
function synth(kind,seconds,seed,loop=false){const n=Math.round(seconds*rate),fade=loop?Math.round(rate*.22):0,rnd=random(seed),b=ctx.createBuffer(1,n,rate),out=b.getChannelData(0),raw=new Float32Array(n+fade);let slow=0,mid=0,fast=0;
for(let i=0;i<raw.length;i++){const t=i/rate,w=rnd();slow+=.008*(w-slow);mid+=.055*(w-mid);fast+=.27*(w-fast);let s=0;
if(kind==='wind')s=(slow*2.3+mid*.64)*(.67+.20*Math.sin(tau*t/5.2)+.10*Math.sin(tau*t/2.7));
if(kind==='water')s=(mid*.80+fast*.44+(w-fast)*.12)*(.83+.10*Math.sin(tau*t/1.8)+.06*Math.sin(tau*t/.71));
if(kind==='bird'){for(const [at,len,base,glide] of [[.85,.19,1650,950],[1.11,.13,2100,-550],[1.37,.20,1750,780],[5.6,.24,1850,1000],[5.94,.15,2250,-520],[6.17,.16,1900,490]]){const u=t-at;if(u>=0&&u<len){const env=Math.sin(Math.PI*u/len)**2,phase=tau*(base*u+glide*u*u/(2*len)+12*Math.sin(tau*9*u)/(tau*9));s+=env*(Math.sin(phase)+.19*Math.sin(phase*2))*.42}}}
if(kind==='cricket'){const q=t%1.24;for(const at of [.02,.17,.32]){const u=q-at;if(u>=0&&u<.078)s+=Math.sin(Math.PI*u/.078)**2*(Math.sin(tau*3650*u)+.25*Math.sin(tau*4020*u))*.28}}
if(kind.startsWith('step')){const a=Math.min(1,t/.026),e=a*a*Math.exp(-t*17)*Math.min(1,(seconds-t)/.035),rustle=(fast-mid)*.63+(w-fast)*.055;
if(kind==='stepGrass')s=rustle*e;
if(kind==='stepStone')s=(rustle*.37+Math.sin(tau*570*t)*.027*Math.exp(-t*18))*e;
if(kind==='stepCloud')s=(mid*.30+(fast-mid)*.21)*e;
if(kind==='stepJade')s=(rustle*.25+Math.sin(tau*830*t)*.038*Math.exp(-t*20)+Math.sin(tau*1230*t)*.010)*e;}
if(kind==='craneBreeze'){const env=Math.min(1,t/.28)*Math.exp(-t*.9)*Math.min(1,(seconds-t)/.42);s=env*((slow*1.9+mid*.35)*.12+Math.sin(tau*392*t+.15*Math.sin(tau*.7*t))*.047+Math.sin(tau*587.33*t)*.023);}
if(kind==='dreamStar'){for(const [at,f,vol] of [[.04,659.255,.20],[.28,987.767,.15],[.61,1318.51,.12]]){const u=t-at;if(u>=0){const env=Math.min(1,u/.045)*Math.exp(-u*3.4)*Math.min(1,(seconds-t)/.16);s+=env*vol*(Math.sin(tau*f*u)+.22*Math.sin(tau*f*2.003*u)+.06*Math.sin(tau*f*3*u))}}}
if(kind==='windChime'){for(const [at,f] of [[.03,1046.5],[.27,1318.5],[.58,1568]]){const u=t-at;if(u>=0){const e=Math.min(1,u/.012)*Math.exp(-u*4.8)*Math.min(1,(seconds-t)/.10);s+=e*(Math.sin(tau*f*u)*.19+Math.sin(tau*f*2.01*u)*.055+(mid-fast)*.035)}}}
if(kind==='nightPond'){for(const [at,f] of [[.12,410],[.79,620],[1.48,480]]){const u=t-at;if(u>=0&&u<.46){const e=Math.min(1,u/.018)*Math.exp(-u*10)*Math.min(1,(.46-u)/.08);s+=e*(Math.sin(tau*(f*u-90*u*u))*.17+(mid-fast)*.18)}}}
if(kind==='koi'){const e=Math.sin(Math.PI*Math.min(1,t/seconds))**2;s=(Math.sin(tau*(380*t+90*t*t))*.16+(mid-fast)*.18)*e;}
if(kind==='soul'){const e=Math.sin(Math.PI*Math.min(1,t/seconds))**2;s=((mid-fast)*.20+Math.sin(tau*(520*t+155*t*t))*.15+Math.sin(tau*(780*t+230*t*t))*.05)*e;}
if(kind==='pet'){const e=Math.sin(Math.PI*Math.min(1,t/seconds))**2;s=(Math.sin(tau*(660*t+180*t*t))*.40+Math.sin(tau*(990*t+270*t*t))*.12)*e;}
if(kind==='bell'){const e=Math.min(1,t/.008)*Math.exp(-t*2.7);s=(Math.sin(tau*784*t)*.42+Math.sin(tau*1176*t)*.20+Math.sin(tau*1763*t)*.11+Math.sin(tau*2357*t)*.04)*e*Math.min(1,(seconds-t)/.10)}
raw[i]=s}
for(let i=0;i<n;i++)out[i]=i<fade?raw[n+i]*(1-i/fade)+raw[i]*(i/fade):raw[i];return b}
function refresh(){const running=ctx?.state==='running';button.textContent=!AC||error?'声音不可用':!enabled?'声音 · 关':running?'声音 · 开':'开启声音';button.setAttribute('aria-pressed',String(enabled&&running));button.disabled=!AC||disposed;}
function playLoop(name,buffer,pan=false){const node=ctx.createBufferSource(),gain=ctx.createGain();node.buffer=buffer;node.loop=true;gain.gain.value=0;node.connect(gain);if(pan&&typeof ctx.createStereoPanner==='function'){waterPan=ctx.createStereoPanner();gain.connect(waterPan);waterPan.connect(environmentBus)}else gain.connect(environmentBus);node.start();loops[name]={node,gain}}
function create(){ctx=new AC();bus=ctx.createGain();environmentBus=ctx.createGain();environmentBus.gain.value=.34;environmentBus.connect(bus);master=ctx.createGain();limiter=ctx.createDynamicsCompressor();limiter.threshold.value=-10;limiter.knee.value=12;limiter.ratio.value=4;limiter.attack.value=.004;limiter.release.value=.15;bus.connect(master);master.connect(limiter);limiter.connect(ctx.destination);meter=ctx.createAnalyser();meter.fftSize=2048;limiter.connect(meter);master.gain.value=0;ctx.onstatechange=refresh;
buffers.wind=synth('wind',8,131,true);buffers.water=synth('water',8,211,true);buffers.bird=synth('bird',9,311,true);buffers.cricket=synth('cricket',6.2,419,true);for(const [i,name] of ['Grass','Stone','Cloud','Jade'].entries())buffers['step'+name]=synth('step'+name,.24,521+i*31);buffers.bell=synth('bell',1.9,617);buffers.pet=synth('pet',.38,719);buffers.soul=synth('soul',.72,823);buffers.koi=synth('koi',.55,887);buffers.nightPond=synth('nightPond',2.2,911);buffers.windChime=synth('windChime',1.65,937);buffers.dreamStar=synth('dreamStar',2.05,971);buffers.craneBreeze=synth('craneBreeze',2.8,1031);for(const name of ['wind','water','bird','cricket'])playLoop(name,buffers[name],name==='water');const score=composeCelestiaScore(rate),start=ctx.currentTime+.025;musicSeconds=score.seconds;for(const [i,data] of [score.main,score.air].entries()){const node=ctx.createBufferSource(),gain=ctx.createGain();node.buffer=ctx.createBuffer(1,data.length,rate);node.buffer.copyToChannel(data,0);node.loop=true;gain.gain.value=0;node.connect(gain);gain.connect(bus);node.start(start);musicNodes.push({node,gain})}}
function setMaster(v){if(!ctx||!master||ctx.state==='closed')return;master.gain.cancelScheduledValues(ctx.currentTime);master.gain.setTargetAtTime(v,ctx.currentTime,.035)}
async function unlock(){if(!AC||!enabled||disposed||document.hidden||unlocking)return;unlocking=true;try{if(!ctx)create();if(ctx.state!=='running')await ctx.resume();if(!disposed&&enabled&&!document.hidden){error='';setMaster(.68)}}catch(e){error=String(e.message||e)}finally{unlocking=false;refresh()}}
function gesture(e){if(e.isTrusted&&e.target!==button&&!e.target?.closest?.('#menuOpen,#menuClose,#advancedToggle,#joystickMode')&&enabled&&(!ctx||ctx.state!=='running'))void unlock()}
for(const name of ['pointerdown','pointerup','touchend','keydown'])window.addEventListener(name,gesture,{capture:true,passive:true});
button.onclick=()=>{if(enabled&&(!ctx||ctx.state!=='running')){void unlock();return}enabled=!enabled;stepDistance=0;if(enabled)void unlock();else setMaster(0);refresh()};
function visibility(){hidden=document.hidden;if(!ctx||disposed)return;if(hidden){setMaster(0);stepDistance=0;ctx.suspend().catch(()=>{})}else if(enabled)void unlock();refresh()}
document.addEventListener('visibilitychange',visibility);
function active(){return enabled&&!disposed&&!hidden&&ctx?.state==='running'}
function oneShot(name,gainValue,rateValue=1){if(!active()||voices.size>=12)return false;const n=ctx.createBufferSource(),g=ctx.createGain();n.buffer=buffers[name];n.playbackRate.value=rateValue;g.gain.value=gainValue;n.connect(g);g.connect(bus);voices.add(n);n.onended=()=>{voices.delete(n);n.disconnect();g.disconnect()};n.start();return true}
function horizonBell(p,angle,source){if(!active()||voices.size>=12)return false;const dx=source[0]-p[0],dz=source[1]-p[1],d=Math.hypot(dx,dz),n=ctx.createBufferSource(),g=ctx.createGain(),pan=typeof ctx.createStereoPanner==='function'?ctx.createStereoPanner():null;horizonGain=.43/(1+(d/1.55)**2);horizonPan=Math.max(-.85,Math.min(.85,(dx*Math.cos(angle)-dz*Math.sin(angle))/3.5));n.buffer=buffers.bell;n.playbackRate.value=.88;g.gain.value=horizonGain;n.connect(g);if(pan){pan.pan.value=horizonPan;g.connect(pan);pan.connect(bus)}else g.connect(bus);voices.add(n);n.onended=()=>{voices.delete(n);n.disconnect();g.disconnect();pan?.disconnect()};n.start();horizonBells++;return true}
function pet(){if(oneShot('pet',.08))petSounds++}
function soul(){if(oneShot('soul',.18))soulSounds++}
function koi(){if(oneShot('koi',.20))koiSounds++}
function windChime(){if(!oneShot('windChime',.24))return false;windChimeSounds++;return true}
function dreamStar(wish){if(!oneShot('dreamStar',wish?.21:.15,wish?1:.84))return false;dreamStarSounds++;return true}
function craneBreeze(){if(!oneShot('craneBreeze',.23))return false;craneBreezeSounds++;return true}
function chime(final=false){if(!active())return;chimes++;const notes=final?[523.25,659.25,783.99,1046.5]:[659.25,880];for(const [i,f] of notes.entries()){if(voices.size>=16)break;const n=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+i*.11;n.type='sine';n.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.12,t+.025);g.gain.exponentialRampToValueAtTime(.0001,t+.35);n.connect(g);g.connect(bus);voices.add(n);n.onended=()=>{voices.delete(n);n.disconnect();g.disconnect()};n.start(t);n.stop(t+.36)}}
function update(dt,pos,angle,distance,moving,sky,quiet,blend=null){sceneSky=sky;sceneZone=celestiaSoundZone(...pos);const dHome=Math.hypot(pos[0]-3.25,pos[1]-1.60),dFlow=Math.hypot(pos[0]-14.55,pos[1]+2),flowSource=dFlow<dHome;waterDistance=Math.min(dHome,dFlow);targetWater=.045+.62/(1+(waterDistance/1.45)**2);const dx=(flowSource?14.55:3.25)-pos[0],dz=(flowSource?-2:1.60)-pos[1];targetPan=Math.max(-.85,Math.min(.85,(dx*Math.cos(angle)-dz*Math.sin(angle))/3.5));if(active()){tick+=dt;if(tick>=.08){tick=0;const p=soundProfiles[sceneZone],targets={wind:p[0],water:targetWater*p[1],bird:(blend===null?(sky==='night'?0:sky==='dusk'?.09:.23):blend<.38/.9?.23+(.09-.23)*blend/(.38/.9):.09*Math.max(0,(1-blend)/(1-.38/.9)))*p[2],cricket:(blend===null?(sky==='night'?.21:sky==='dusk'?.08:0):blend<.38/.9?.08*blend/(.38/.9):.08+.13*(blend-.38/.9)/(1-.38/.9))*p[3]};for(const name in targets){levels[name]=targets[name];loops[name].gain.gain.setTargetAtTime(targets[name],ctx.currentTime,.18)}for(let i=0;i<musicNodes.length;i++)musicNodes[i].gain.gain.setTargetAtTime(p[4+i],ctx.currentTime,.65);if(waterPan)waterPan.pan.setTargetAtTime(targetPan,ctx.currentTime,.12)}
if(moving){stepDistance+=distance;if(stepDistance>=.46){stepDistance%=.46;const surface=celestiaFootSurface(...pos);if(oneShot('step'+surface,.12,steps%2?1.035:.975)){steps++;lastStep=surface;stepKinds[surface]++}}}else if(distance<.001)stepDistance=0;
if(quiet&&!wasQuiet&&oneShot('bell',.38))bells++;const inNightPond=sceneZone==='flow'&&sky==='night'&&dFlow<3.2&&!moving;if(inNightPond){nightPondTimer-=dt;if(nightPondTimer<=0&&oneShot('nightPond',.25)){nightPondSounds++;nightPondTimer=10.5}}else nightPondTimer=0;}else stepDistance=0;wasQuiet=quiet}
function reset(){stepDistance=0;wasQuiet=false;horizonBells=horizonGain=horizonPan=petSounds=soulSounds=koiSounds=nightPondSounds=nightPondTimer=windChimeSounds=dreamStarSounds=craneBreezeSounds=0;for(const n of voices){try{n.stop()}catch{}}}
function dispose(){if(disposed)return;disposed=true;reset();for(const name of ['pointerdown','pointerup','touchend','keydown'])window.removeEventListener(name,gesture,true);document.removeEventListener('visibilitychange',visibility);for(const {node} of [...Object.values(loops),...musicNodes])try{node.stop()}catch{};if(ctx&&ctx.state!=='closed')ctx.close().catch(()=>{});refresh()}
refresh();return {update,reset,chime,horizonBell,pcm(){const a=new Float32Array(meter?.fftSize||1);meter?.getFloatTimeDomainData(a);return Array.from(a)},pet,soul,koi,windChime,dreamStar,craneBreeze,dispose,inspect(){return {petSounds,soulSounds,koiSounds,nightPondSounds,windChimeSounds,dreamStarSounds,craneBreezeSounds,sceneZone,environmentLevel:environmentBus?.gain.value||0,stepKinds:{...stepKinds},lastStep,music:{loops:musicNodes.length,seconds:musicSeconds,gains:musicNodes.map(x=>x.gain.gain.value),targets:soundProfiles[sceneZone].slice(4)},horizonBells,horizonGain,horizonPan,enabled,available:!!AC,state:ctx?.state||'locked',hidden,disposed,error,steps,bells,chimes,voices:voices.size,loops:Object.keys(loops).length,sky:sceneSky,waterDistance,targetWater,targetPan,pan:waterPan?.pan.value||0,stereo:!!waterPan,master:master?.gain.value||0,gains:Object.fromEntries(Object.entries(loops).map(([n,v])=>[n,v.gain.gain.value])),sampleRate:ctx?.sampleRate||0}}}
}

export {createIslandAudio};
