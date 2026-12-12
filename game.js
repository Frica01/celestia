(async()=>{'use strict';const $=id=>document.getElementById(id),canvas=$('view');function error(s){$('error').style.display='flex';$('error').textContent=s;}let engine,scene;try{
const raw=window.CELESTIA_PLATFORM.raw;const dv=new DataView(raw.buffer),d=JSON.parse(new TextDecoder().decode(raw.subarray(20,20+dv.getUint32(12,true))));if(dv.getUint32(0,true)!==0x46546c67||dv.getUint32(4,true)!==2||dv.getUint32(8,true)!==raw.length)throw Error('GLB header');
engine=new BABYLON.Engine(canvas,true,{alpha:true,antialias:true,preserveDrawingBuffer:true,stencil:true,premultipliedAlpha:false,disableWebGL2Support:false},false);if(engine.webGLVersion!==2)throw Error('WebGL2 required for this HD edition');scene=new BABYLON.Scene(engine);scene.useRightHandedSystem=true;scene.clearColor=new BABYLON.Color4(0,0,0,0);scene.ambientColor=new BABYLON.Color3(.12,.12,.12);scene.imageProcessingConfiguration.toneMappingEnabled=false;scene.imageProcessingConfiguration.exposure=1;scene.imageProcessingConfiguration.contrast=1;
const camera=new BABYLON.FreeCamera('Original camera',new BABYLON.Vector3(7,10,12),scene);camera.mode=BABYLON.Camera.ORTHOGRAPHIC_CAMERA;camera.minZ=.1;camera.maxZ=100;scene.activeCamera=camera;
const hemi=new BABYLON.HemisphericLight('Sky fill',new BABYLON.Vector3(0,1,0),scene);hemi.intensity=.78;hemi.diffuse=new BABYLON.Color3(1,1,.99);hemi.groundColor=new BABYLON.Color3(.52,.56,.65);const sun=new BABYLON.DirectionalLight('Sun',new BABYLON.Vector3(.48,-.95,-.65).normalize(),scene);sun.position=new BABYLON.Vector3(-10,17,12);sun.intensity=1.45;sun.diffuse=new BABYLON.Color3(1,.95,.83);sun.shadowMinZ=.1;sun.shadowMaxZ=45;sun.shadowOrthoScale=.15;
const result=await BABYLON.SceneLoader.ImportMeshAsync('', '',raw,scene,undefined,'.glb');const meshes=result.meshes.filter(m=>m.getTotalVertices()>0);if(meshes.length!==d.nodes.length)throw Error('mesh count mismatch '+meshes.length);const byName=new Map();for(const n of d.nodes){if(!byName.has(n.name))byName.set(n.name,[]);byName.get(n.name).push(n)}const data=meshes.map(m=>{const arr=byName.get(m.name);if(!arr||!arr.length)throw Error('unmatched mesh '+m.name);const n=arr.shift();return {mesh:m,name:n.name,group:n.extras.group,count:m.getTotalIndices(),base:m.position.clone(),original:n.translation||[0,0,0],material:m.material}});if(data.reduce((s,o)=>s+o.count/3,0)!==19928)throw Error('triangle count mismatch');
for(const o of data){if(o.base.subtract(BABYLON.Vector3.FromArray(o.original)).length()>1e-4)throw Error('translation mismatch '+o.name);o.mesh.receiveShadows=!/cloud|water|pond|waterfall/i.test(o.name);}
const player=new BABYLON.TransformNode('Player runtime pivot',scene),starPivots=[0,1,2].map(i=>new BABYLON.TransformNode('Pearl runtime pivot '+i,scene));for(const o of data){if(o.group==='PLAYER'||o.group.startsWith('STAR')){o.mesh.parent=o.group==='PLAYER'?player:starPivots[+o.group.slice(-1)];o.mesh.position.set(0,0,0);}}
const rig=createMiniRig(scene,data.filter(o=>o.group==='PLAYER'),player);
function createIslandLife(B,scene,data,reduced){
const clouds=data.filter(o=>o.group==='WORLD'&&o.name==='Cloud puff'),foam=data.filter(o=>o.group==='WORLD'&&o.name==='Splash foam');
const points=Array.from({length:41},(_,i)=>{const a=i*Math.PI*2/40;return new B.Vector3(Math.cos(a),0,Math.sin(a))});
const rings=[0,1].map(i=>{const m=B.MeshBuilder.CreateLines('Pond ripple '+i,{points},scene);m.color=new B.Color3(.90,.99,1);m.position.set(3.25,.139,1.60);m.isPickable=false;m.alpha=.4;return m});
let enabled=!reduced;
function reset(){for(const o of [...clouds,...foam])o.mesh.position.copyFrom(o.base);for(const r of rings)r.setEnabled(false)}
function update(t){if(!enabled)return;clouds.forEach((o,i)=>{const p=Math.floor(i/3)*1.7;o.mesh.position.set(o.base.x+.40*Math.sin(t*.34+p),o.base.y+.075*Math.sin(t*.49+p),o.base.z+.17*Math.sin(t*.28+p+.8))});foam.forEach((o,i)=>{const a=t*2.5+i*1.4;o.mesh.position.set(o.base.x+.055*Math.sin(a),o.base.y+.095*Math.sin(a+.5),o.base.z+.035*Math.cos(a))});rings.forEach((r,i)=>{const q=(t/3.8+i*.5)%1;const radius=.13+.62*q;r.scaling.set(radius,1,radius*.68);r.alpha=.65*Math.sin(Math.PI*q);r.setEnabled(true)})}
function setEnabled(v){enabled=!!v;if(!enabled)reset()}
reset();
return {update,setEnabled,get enabled(){return enabled},inspect(){return {enabled,clouds:clouds.length,foam:foam.length,ripples:rings.length,cloudOffsets:clouds.map(o=>o.mesh.position.subtract(o.base).asArray()),foamOffsets:foam.map(o=>o.mesh.position.subtract(o.base).asArray()),visibleRipples:rings.filter(r=>r.isEnabled()).length}}};
}
const islandLife=createIslandLife(BABYLON,scene,data,matchMedia('(prefers-reduced-motion: reduce)').matches);const environmentButton=$('environment');function refreshEnvironment(){environmentButton.textContent=islandLife.enabled?'灵动 B':'静景 A';environmentButton.setAttribute('aria-pressed',String(islandLife.enabled))}refreshEnvironment();environmentButton.onclick=()=>{islandLife.setEnabled(!islandLife.enabled);refreshEnvironment()};

function createResponsiveGarden(B,scene,data,reduced){
const coords=[[-3.8,1.8],[-4.3,.9],[1.9,2.8],[2.6,2.8],[3.7,-.45],[3.8,-1.2],[-.3,-3.6],[.5,-3.5],[-3.3,-2.9],[1.2,-2.9],[-2.9,2.8]];
const stems=data.filter(o=>o.group==='WORLD'&&o.name==='Flower stem'),blooms=data.filter(o=>o.group==='WORLD'&&o.name==='Flower');
if(stems.length!==coords.length||blooms.length!==coords.length)throw Error('garden asset count');
const flowers=coords.map(([x,z],i)=>{const s=stems[i].mesh,f=blooms[i].mesh,p=new B.TransformNode('Flower root '+i,scene);p.parent=s.parent;p.position.set(x,.03,z);for(const m of [s,f]){m.parent=p;m.position.subtractInPlace(p.position)}return {p,x,z}});
const anchor=[1.9,2.8],bug=new B.TransformNode('Butterfly',scene);
const gold=new B.StandardMaterial('Butterfly warm gold',scene);gold.diffuseColor=new B.Color3(1,.62,.19);gold.emissiveColor=new B.Color3(.35,.13,.025);gold.specularColor=new B.Color3(.08,.08,.08);
const dark=new B.StandardMaterial('Butterfly body',scene);dark.diffuseColor=new B.Color3(.24,.12,.24);
const body=B.MeshBuilder.CreateSphere('Butterfly body',{diameter:1,segments:6},scene);body.parent=bug;body.scaling.set(.065,.075,.28);body.material=dark;body.isPickable=false;
const wings=[-1,1].map(side=>{const p=new B.TransformNode('Wing hinge '+side,scene);p.parent=bug;const w=B.MeshBuilder.CreateSphere('Butterfly wing '+side,{diameter:1,segments:8},scene);w.parent=p;w.position.set(side*.15,0,.025);w.scaling.set(.31,.045,.24);w.material=gold;w.isPickable=false;return {p,side}});
const points=Array.from({length:25},(_,i)=>{const a=i*Math.PI/12;return new B.Vector3(Math.cos(a),0,Math.sin(a))});
const pulses=Array.from({length:3},(_,i)=>{const m=B.MeshBuilder.CreateLines('Step glow '+i,{points},scene);m.isPickable=false;m.color=new B.Color3(1,.88,.48);m.setEnabled(false);return {m,age:1}});
const butterflyCalmEnabled=new URLSearchParams(window.location.search).get('butterflyCalm')!=='0';let enabled=!reduced,acc=0,steps=0,next=0,avoid=0,peak=0,wingClock=0,restBlend=0,restDwell=0;
function clear(){for(const f of flowers)f.p.rotation.set(0,0,0);for(const p of pulses){p.age=1;p.m.setEnabled(false)}acc=steps=next=avoid=peak=wingClock=restBlend=restDwell=0;bug.position.set(anchor[0],.65,anchor[1]);bug.rotation.set(0,0,0);bug.setEnabled(enabled)}
function setEnabled(v){enabled=!!v;clear()}
function update(t,dt,pos,distance,moving){if(!enabled)return;const k=1-Math.exp(-9*dt);let count=0;for(const f of flowers){const dx=f.x-pos[0],dz=f.z-pos[1],d=Math.hypot(dx,dz),q=Math.max(0,1-d/1.25),amount=.76*q*q;const nx=d>.001?dx/d:0,nz=d>.001?dz/d:1;f.p.rotation.x+=(nz*amount-f.p.rotation.x)*k;f.p.rotation.z+=(-nx*amount-f.p.rotation.z)*k;if(Math.hypot(f.p.rotation.x,f.p.rotation.z)>.08)count++}peak=Math.max(peak,count);
const dx=anchor[0]-pos[0],dz=anchor[1]-pos[1],d=Math.hypot(dx,dz),q=Math.max(0,1-d/1.5);avoid+=(q-avoid)*(1-Math.exp(-4*dt));const ax=d>.001?dx/d:1,az=d>.001?dz/d:0;const tx=anchor[0]+.34*Math.cos(t*1.3)+ax*avoid*.76,tz=anchor[1]+.25*Math.sin(t*1.3)+az*avoid*.50;bug.position.x+=(tx-bug.position.x)*k;bug.position.y+=(.63+.13*Math.sin(t*2.4)+avoid*.62-bug.position.y)*k;bug.position.z+=(tz-bug.position.z)*k;bug.rotation.y=t*1.3;restDwell=butterflyCalmEnabled&&!moving&&d<2.3?Math.min(2,restDwell+dt):0;restBlend+=((restDwell>.85?1:0)-restBlend)*(1-Math.exp(-3*dt));wingClock=(wingClock+dt*(17-10*restBlend))%(Math.PI*2);const wingPhase=butterflyCalmEnabled?wingClock:t*17,wingAmplitude=.9-.52*restBlend;for(const w of wings)w.p.rotation.z=w.side*(.18+wingAmplitude*Math.sin(wingPhase));
if(moving){acc+=distance;if(acc>=.46){acc%=.46;const p=pulses[next++%pulses.length];p.age=0;p.m.position.set(pos[0],.052,pos[1]);p.m.setEnabled(true);steps++}}
for(const p of pulses){if(p.age>=.55)continue;p.age+=dt;const u=Math.min(1,p.age/.55),r=.10+.30*u;p.m.scaling.set(r,1,r*.8);p.m.alpha=.8*(1-u);if(u>=1)p.m.setEnabled(false)}
}
clear();return {update,clear,setEnabled,get enabled(){return enabled},inspect(){return {enabled,flowerCount:flowers.length,flowerAngles:flowers.map(f=>Math.hypot(f.p.rotation.x,f.p.rotation.z)),peakFlowers:peak,butterfly:bug.position.asArray(),butterflyCalm:{enabled:butterflyCalmEnabled,blend:restBlend,dwell:restDwell,phase:wingClock,frequency:17-10*restBlend,amplitude:.9-.52*restBlend,wings:wings.map(w=>w.p.rotation.z)},avoid,steps,visiblePulses:pulses.filter(p=>p.m.isEnabled()).length,bugVisible:bug.isEnabled()}}};
}
const garden=createResponsiveGarden(BABYLON,scene,data,matchMedia('(prefers-reduced-motion: reduce)').matches);
const gardenButton=$('response');function refreshGarden(){gardenButton.textContent=garden.enabled?'有灵 B':'原景 A';gardenButton.setAttribute('aria-pressed',String(garden.enabled))}refreshGarden();gardenButton.onclick=()=>{garden.setEnabled(!garden.enabled);refreshGarden()};

function createAtmosphere(B,hemi,sun,scene,data){
const stage=$('stage'),button=$('skyMode'),rest=$('quietMoment');
const profiles=[
{key:'day',label:'晴昼',h:.78,s:1.45,hc:[1,1,.99],gc:[.52,.56,.65],sc:[1,.95,.83],ambient:[.12,.12,.12],lamp:0,bg:[[255,247,220],[188,230,232],[207,238,229],[231,213,237]],line:'山风徐来，且在这里歇一歇。'},
{key:'dusk',label:'暮色',h:.63,s:1.12,hc:[1,.82,.74],gc:[.57,.48,.70],sc:[1,.69,.36],ambient:[.17,.11,.10],lamp:.38,bg:[[255,209,139],[238,160,149],[246,209,179],[159,163,213]],line:'晚霞落在山间，不必急着归去。'},
{key:'night',label:'星夜',h:.64,s:.42,hc:[.56,.71,1],gc:[.32,.39,.62],sc:[.60,.72,1],ambient:[.14,.17,.23],lamp:.90,bg:[[128,156,206],[39,59,102],[67,92,145],[95,83,139]],line:'灯火为你而亮，今晚慢一点。'}];
const fields=['h','s','lamp'],colors=['hc','gc','sc','ambient'];let index=0,current=JSON.parse(JSON.stringify(profiles[0])),idle=0,quiet=false;
const lanterns=data.filter(o=>o.name==='Lantern'&&o.material?.emissiveColor);
const starLayer=$('nightStars'),sunDisc=$('skySun'),moonDisc=$('skyMoon'),autoButton=$('skyAuto');
// WORLD FREEDOM II: portable, validated clock snapshot; no global persistent preference mutation.
const makeFreedomClock=(start)=>{const cycle=120,keys=['day','dusk','night'];let mode='auto',epoch=Date.now()-start*1000,fixed='day',held=start,last=Date.now();function restore(q){if(!q||q.cycle!==120||!['auto','fixed'].includes(q.mode)||!Number.isFinite(q.epoch)||q.epoch>Date.now()||Date.now()-q.epoch>86400000||!keys.includes(q.fixed)||!Number.isFinite(q.held)||q.held<0||q.held>=120)return false;mode=q.mode;epoch=q.epoch;fixed=q.fixed;held=q.held;return true}restore(window.CELESTIA_CLOCK_HANDOFF);function read(){const now=Date.now(),total=mode==='auto'?Math.max(0,(now-epoch)/1000):held,phase=total%120;return {cycle,mode,epoch,fixed,held,phase,total,dayCount:Math.floor(total/120),now}}function freeze(k){held=read().phase;fixed=k;mode='fixed'}function resume(){epoch=Date.now()-held*1000;mode='auto'}return {read,freeze,resume,restore}};
const cycleSeconds=120,originalDirection=sun.direction.clone(),originalPosition=sun.position.clone(),worldClock=makeFreedomClock(40);let auto=true,elapsed=40,dayCount=0,skyBlend=0,moonPhase=0.62;window.celestiaClock=worldClock;
const dawn={...profiles[1],key:'dusk',label:'晨曦',hc:[1,.88,.78],gc:[.48,.53,.69],sc:[1,.78,.48],ambient:[.15,.13,.15],lamp:.38,bg:[[255,223,161],[171,186,220],[243,210,195],[213,191,227]],line:'晨光初醒，今天也慢慢来。'};
const anchors=[[0,profiles[2]],[4.5,profiles[2]],[6,dawn],[8,profiles[0]],[15.5,profiles[0]],[18.5,profiles[1]],[21,profiles[2]],[24,profiles[2]]];
const ease=x=>x*x*(3-2*x);function blendAt(hour){let i=0;while(i<anchors.length-2&&hour>anchors[i+1][0])i++;const [a,A]=anchors[i],[b,C]=anchors[i+1],t=ease(Math.max(0,Math.min(1,(hour-a)/(b-a)))),mix=(x,y)=>x+(y-x)*t;const p={...((t<.5)?A:C)};for(const f of fields)p[f]=mix(A[f],C[f]);for(const f of colors)p[f]=A[f].map((x,j)=>mix(x,C[f][j]));p.bg=A.bg.map((row,j)=>row.map((x,k)=>mix(x,C.bg[j][k])));return p}
function autoUI(){autoButton.textContent=auto?'自然流转 · 开':'自然流转 · 关';autoButton.setAttribute('aria-pressed',String(auto));sunDisc.hidden=!auto;moonDisc.hidden=!auto;}
function setAuto(v){auto=v;if(v){worldClock.resume()}else{worldClock.freeze(profiles[index].key);sun.direction.copyFrom(originalDirection);sun.position.copyFrom(originalPosition);select(index)}autoUI()}
function celestial(hour){const a=(hour-6)*Math.PI/12,alt=Math.sin(a),moonAlt=-alt,clamp=x=>Math.max(0,Math.min(1,x));const set=(el,x,y,o)=>{el.style.left=x+'%';el.style.top=y+'%';el.style.opacity=String(o)};set(sunDisc,50-39*Math.cos(a),38-30*alt,clamp((alt+.04)*5));set(moonDisc,50+39*Math.cos(a),38-30*moonAlt,clamp((moonAlt+.04)*5)*(.42+.58*moonPhase));moonDisc.style.setProperty('--moon-shade',((moonPhase-.5)*130)+'%');const dx=.48*Math.cos(a),dy=-Math.max(.32,Math.abs(alt)*.95),dz=-.65;sun.direction.set(dx,dy,dz).normalize();sun.position.copyFrom(sun.direction.scale(-20));}
autoButton.onclick=()=>setAuto(!auto);autoUI();
function select(i){index=i;button.textContent='天色 · '+profiles[i].label;button.setAttribute('aria-label','当前'+profiles[i].label+'，切换天色');stage.dataset.sky=profiles[i].key;if(quiet)rest.textContent=profiles[i].line;}
function apply(done){hemi.intensity=current.h;sun.intensity=current.s;hemi.diffuse.set(...current.hc);hemi.groundColor.set(...current.gc);sun.diffuse.set(...current.sc);scene.ambientColor.set(...current.ambient);const lamp=current.lamp;for(const o of lanterns)o.material.emissiveColor.set(Math.max(done?.18:0,lamp),Math.max(done?.12:0,lamp*.50),Math.max(done?.02:0,lamp*.12));const rgb=c=>'rgb('+c.map(v=>Math.round(v)).join(',')+')';const b=current.bg;stage.style.background='radial-gradient(ellipse at 72% 16%,'+rgb(b[0])+' 0,transparent 36%),linear-gradient(155deg,'+rgb(b[1])+','+rgb(b[2])+' 55%,'+rgb(b[3])+')';starLayer.style.opacity=String(auto?Math.max(0,Math.min(1,(lamp-.18)/.72)):Math.min(1,lamp/.9)*(index===2?1:0))}
function clearRest(){idle=0;quiet=false;rest.hidden=true;}
function update(dt,pos,moving,done){const tick=worldClock.read();if(auto!==(tick.mode==='auto')){auto=tick.mode==='auto';if(!auto){sun.direction.copyFrom(originalDirection);sun.position.copyFrom(originalPosition);select(profiles.findIndex(p=>p.key===tick.fixed))}autoUI()}if(!auto&&profiles[index].key!==tick.fixed)select(profiles.findIndex(p=>p.key===tick.fixed));elapsed=tick.phase;dayCount=tick.dayCount;const hour=elapsed/cycleSeconds*24;const target=auto?blendAt(hour):profiles[index],k=1-Math.exp(-3.6*dt);if(auto){const next=target.key==='day'?0:target.key==='dusk'?1:2;if(next!==index)select(next);button.textContent='天色 · '+target.label;skyBlend=Math.max(0,Math.min(1,target.lamp/.9));moonPhase=.18+.82*(.5+.5*Math.cos((dayCount+hour/24)*Math.PI/4));celestial(hour)}else skyBlend=[0,.38/.9,1][index];let diff=0;for(const f of fields){diff=Math.max(diff,Math.abs(current[f]-target[f]));current[f]+=(target[f]-current[f])*k;if(Math.abs(current[f]-target[f])<.0005)current[f]=target[f]}for(const f of colors)for(let i=0;i<3;i++){current[f][i]+=(target[f][i]-current[f][i])*k;if(Math.abs(current[f][i]-target[f][i])<.0005)current[f][i]=target[f][i]}for(let i=0;i<4;i++)for(let j=0;j<3;j++){current.bg[i][j]+=(target.bg[i][j]-current.bg[i][j])*k;if(Math.abs(current.bg[i][j]-target.bg[i][j])<.03)current.bg[i][j]=target.bg[i][j]}apply(done);
if(!done&&!moving&&Math.hypot(pos[0]+1.8,pos[1]+.55)<.95){idle+=dt;if(idle>=2.5&&!quiet){quiet=true;rest.textContent=target.line;rest.hidden=false}}else if(idle||quiet)clearRest();}
button.onclick=()=>{if(auto){setAuto(false);return}select((index+1)%profiles.length);worldClock.freeze(profiles[index].key)};select(0);apply(false);clearRest();
return {update,clearRest,inspect(){return {auto,hour:elapsed/cycleSeconds*24,cycleSeconds,dayCount,moonPhase,skyBlend,sky:profiles[index].key,hemi:hemi.intensity,sun:sun.intensity,ambient:scene.ambientColor.asArray(),sunColor:sun.diffuse.asArray(),lamp:current.lamp,lanterns:lanterns.length,quiet,idle,restVisible:!rest.hidden}}};
}
const atmosphere=createAtmosphere(BABYLON,hemi,sun,scene,data);

const shadow=new BABYLON.ShadowGenerator(window.CELESTIA_PLATFORM.mobile?1024:2048,sun);shadow.usePercentageCloserFiltering=true;shadow.filteringQuality=BABYLON.ShadowGenerator.QUALITY_MEDIUM;shadow.bias=.00045;shadow.normalBias=.018;shadow.setDarkness(.24);for(const o of data){if(o.group==='PLAYER'||(o.group==='WORLD'&&!/cloud|water|pond|waterfall/i.test(o.name)))shadow.addShadowCaster(o.mesh,false);}
const ring=BABYLON.MeshBuilder.CreateDisc('Home cue',{radius:.63,tessellation:48},scene);ring.rotation.x=Math.PI/2;ring.position.set(-1.8,.067,-.55);ring.material=new BABYLON.StandardMaterial('Home cue material',scene);ring.material.diffuseColor=new BABYLON.Color3(1,.78,.30);ring.material.emissiveColor=new BABYLON.Color3(.28,.18,.035);ring.material.alpha=.5;ring.material.backFaceCulling=false;ring.setEnabled(false);
let currentW=0,currentH=0,requestedScale=1;function resizeHD(){let cw=Math.max(1,canvas.clientWidth),ch=Math.max(1,canvas.clientHeight);requestedScale=window.CELESTIA_PLATFORM.scale(cw,ch,rafSamples);if(cw!==currentW||ch!==currentH||Math.abs(engine.getHardwareScalingLevel()-1/requestedScale)>.0001){currentW=cw;currentH=ch;engine.setHardwareScalingLevel(1/requestedScale);engine.resize();}}
let renderedFrames=0,lastFrameMS=0;const debugGL=engine._gl;const initRenderer=debugGL.getParameter(debugGL.RENDERER);const debugExt=debugGL.getExtension('WEBGL_debug_renderer_info');const unmasked=debugExt?debugGL.getParameter(debugExt.UNMASKED_RENDERER_WEBGL):null;
const keys=new Set();const defaultPitch=Math.atan2(10.85,14),minPitch=-18*Math.PI/180,maxPitch=78*Math.PI/180,orbitRadius=Math.hypot(14,10.85);let pitch=defaultPitch,targetPitch=defaultPitch,zoom=1,targetZoom=1;const minZoom=.75,maxZoom=2.4;let angle=.52,targetAngle=.52,pos=[0,2.45],yaw=.2,got=[false,false,false],done=false,clock=0,prev=0,moving=false,raf=0;let distanceStep=0,stepDT=0;let cameraMode='fixed',rafSamples=[];let vel=[0,0],follow=[0,0],stick=[0,0],stickId=null;let joystickMode='floating',stickOrigin=null,stickOwner=null,menuOpen=false;const tapStarts=new Map();const viewPointers=new Map(),rightPanPointers=new Set();let pinchDistance=0,multiViewGesture=false,viewMode='orbit',viewPan=[0,0,0],targetViewPan=[0,0,0];const speed=2.7;const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));const smooth=(rate,dt)=>1-Math.exp(-rate*dt);const stars=[[-3.3,1.9],[.9,-1.55],[2.6,.25]],home=[-1.8,-.55];// MINI VIII: original procedural sound, independent of gameplay and rendering.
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
let ctx=null,bus=null,master=null,limiter=null,waterPan=null,environmentBus=null,musicNodes=[],musicSeconds=0,sceneZone='home',stepKinds={Grass:0,Stone:0,Cloud:0,Jade:0},lastStep='',loops={},buffers={},voices=new Set(),enabled=true,disposed=false,hidden=document.hidden,unlocking=false,error='',steps=0,bells=0,chimes=0,stepDistance=0,wasQuiet=false,tick=0,sceneSky='day',waterDistance=0,targetWater=0,targetPan=0,horizonBells=0,horizonGain=0,horizonPan=0,petSounds=0,soulSounds=0,koiSounds=0,nightPondSounds=0,nightPondTimer=0,windChimeSounds=0,dreamStarSounds=0,craneBreezeSounds=0;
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
function create(){ctx=new AC();bus=ctx.createGain();environmentBus=ctx.createGain();environmentBus.gain.value=.34;environmentBus.connect(bus);master=ctx.createGain();limiter=ctx.createDynamicsCompressor();limiter.threshold.value=-10;limiter.knee.value=12;limiter.ratio.value=4;limiter.attack.value=.004;limiter.release.value=.15;bus.connect(master);master.connect(limiter);limiter.connect(ctx.destination);master.gain.value=0;ctx.onstatechange=refresh;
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
refresh();return {update,reset,chime,horizonBell,pet,soul,koi,windChime,dreamStar,craneBreeze,dispose,inspect(){return {petSounds,soulSounds,koiSounds,nightPondSounds,windChimeSounds,dreamStarSounds,craneBreezeSounds,sceneZone,environmentLevel:environmentBus?.gain.value||0,stepKinds:{...stepKinds},lastStep,music:{loops:musicNodes.length,seconds:musicSeconds,gains:musicNodes.map(x=>x.gain.gain.value),targets:soundProfiles[sceneZone].slice(4)},horizonBells,horizonGain,horizonPan,enabled,available:!!AC,state:ctx?.state||'locked',hidden,disposed,error,steps,bells,chimes,voices:voices.size,loops:Object.keys(loops).length,sky:sceneSky,waterDistance,targetWater,targetPan,pan:waterPan?.pan.value||0,stereo:!!waterPan,master:master?.gain.value||0,gains:Object.fromEntries(Object.entries(loops).map(([n,v])=>[n,v.gain.gain.value])),sampleRate:ctx?.sampleRate||0}}}
}
const islandAudio=createIslandAudio($('soundMode'));

// SOUL I: original continuous cloud character. All transforms are visual only.
function createAyun(B,scene,canWalk,button,reduced){
const root=new B.TransformNode('AYUN_ROOT',scene),shape=new B.TransformNode('AYUN_SOFT',scene);shape.parent=root;const bodyScale=.72;root.scaling.setAll(bodyScale);
const meshes=[],materials=[];
const color=(r,g,b)=>new B.Color3(r,g,b);
function mat(name,c,shine=.15,em=.04){const m=new B.StandardMaterial('AYUN_'+name,scene);m.diffuseColor=color(...c);m.specularColor=color(shine,shine,shine);m.specularPower=32;m.emissiveColor=color(c[0]*em,c[1]*em,c[2]*em);materials.push(m);return m}
const cloud=mat('cloud',[.91,.98,.96],.23,.08),ink=mat('ink',[.075,.18,.22],.18,.02),glint=mat('glint',[1,1,.95],.08,.35),blush=mat('blush',[1,.55,.47],.08,.06),gold=mat('gold',[1,.68,.20],.35,.12),vein=mat('vein',[.68,.40,.09],.1,.06);
function ball(name,p,s,m,segments=8){const o=B.MeshBuilder.CreateSphere('AYUN_'+name,{diameter:1,segments,updatable:false},scene);o.parent=shape;o.position.set(...p);o.scaling.set(...s);o.material=m;o.isPickable=false;meshes.push(o);return o}
const body=B.MeshBuilder.CreateSphere('AYUN_body',{diameter:1,segments:20,updatable:true},scene);body.parent=shape;body.material=cloud;body.isPickable=false;meshes.push(body);
const verts=body.getVerticesData(B.VertexBuffer.PositionKind),indices=body.getIndices(),normals=[],cols=[];
const lobes=[[-.86,.50,0,.27],[.02,.97,-.14,.28],[.83,.43,-.03,.26],[-.78,-.22,-.48,.12],[.67,-.25,-.66,.11]];
for(let i=0;i<verts.length;i+=3){const len=Math.hypot(verts[i],verts[i+1],verts[i+2])||1;const x=verts[i]/len,y=verts[i+1]/len,z=verts[i+2]/len;let r=1;for(const [a,b,c,w] of lobes){const l=Math.hypot(a,b,c);r+=w*Math.exp((x*a/l+y*b/l+z*c/l-1)*12)}verts[i]=x*.48*r;verts[i+1]=y*.35*r;verts[i+2]=z*.38*r;const q=Math.max(0,Math.min(1,(y+.65)/1.3));cols.push(.44+.51*q,.76+.22*q,.70+.26*q,1)}
B.VertexData.ComputeNormals(verts,indices,normals);body.updateVerticesData(B.VertexBuffer.PositionKind,verts,true);body.updateVerticesData(B.VertexBuffer.NormalKind,normals);body.setVerticesData(B.VertexBuffer.ColorKind,cols);body.refreshBoundingInfo();
const eyes=[],highlights=[];
for(const sign of [-1,1]){eyes.push(ball('eye'+sign,[sign*.145,.045,.382],[.124,.172,.078],ink));highlights.push(ball('glint'+sign,[sign*.145-.016,.080,.422],[.036,.048,.014],glint));ball('cheek'+sign,[sign*.254,-.064,.338],[.118,.050,.035],blush)}
const mouth=B.MeshBuilder.CreateTube('AYUN_smile',{path:Array.from({length:9},(_,i)=>{const x=(i-4)/4*.061;return new B.Vector3(x,-.064+.036*(x/.061)**2,.392)}),radius:.013,tessellation:8,cap:B.Mesh.CAP_ALL},scene);mouth.parent=shape;mouth.material=ink;mouth.isPickable=false;meshes.push(mouth);
const leaf=ball('leaf',[.105,.432,-.008],[.174,.32,.074],gold,12);leaf.rotation.z=-.57;
const stalk=B.MeshBuilder.CreateTube('AYUN_leaf_stem',{path:[new B.Vector3(.016,.315,-.01),new B.Vector3(.047,.383,-.01),new B.Vector3(.15,.511,-.008)],radius:.015,tessellation:8},scene);stalk.parent=shape;stalk.material=vein;stalk.isPickable=false;meshes.push(stalk);
const shadow=B.MeshBuilder.CreateDisc('AYUN_shadow',{radius:.32,tessellation:28},scene);const sm=mat('shadow',[.16,.38,.31],0,0);sm.alpha=.13;sm.disableLighting=true;shadow.material=sm;shadow.rotation.x=Math.PI/2;shadow.scaling.setAll(bodyScale);shadow.isPickable=false;shadow.position.y=.046;meshes.push(shadow);
const flowers=[[-3.8,1.8],[-4.3,.9],[1.9,2.8],[2.6,2.8],[3.7,-.45],[3.8,-1.2],[-.3,-3.6],[.5,-3.5],[-3.3,-2.9],[1.2,-2.9],[-2.9,2.8],...bloomWorld.flowers];
let enabled=true,mode='wait',x=1.03,z=2.45,idle=0,face=.52,nearestFlower=null,travel=0,blocked=0,maxGap=0,blink=1,lastPlayer=[0,2.45],target=[x,z];
const margin=.40;
const expressions={home:['welcome','欢迎回来'],bloom:['flower','花开啦'],wind:['breeze','风好舒服'],flow:['water','听流水'],dream:['stargaze','看星星'],horizon:['nestle','陪你看云海']};const idleWordsEnabled=new URLSearchParams(window.location.search).get('ayunWords')!=='0';
const idleWords={home:['慢慢走，我陪你','晚霞好暖呀','星光下，我在这里'],bloom:['花儿在听风呢','花影也想歇一歇','晚安，小花'],wind:['风在和我们打招呼','听，风铃响了','夜风轻轻的'],flow:['流水慢慢唱','陪你听一会儿水','荷塘的夜真安静'],dream:['等一颗星星醒来','天边有一抹温柔','和你一起数星星'],horizon:['云海好柔软','云也染上晚霞啦','陪你看月亮']};
let heartZone='home',heartTime=0,heartKind='welcome',heartVisits={home:1,bloom:0,wind:0,flow:0,dream:0,horizon:0},petCount=0,petTime=0,heartCooldown=0,wishSeen=0,heartIdleShown=false,heartText='';
function islandAt(p){if(horizonWorld.onIsland(...p))return 'horizon';if(dreamWorld.onDream(...p))return 'dream';if(flowWorld.onFlow(...p))return 'flow';if(windWorld.onWind(...p))return 'wind';if(bloomWorld.onBloom(...p))return 'bloom';return Math.hypot(p[0],p[1])<5?'home':null}
function express(kind,text,seconds=2.6){heartKind=kind;heartText=text;heartTime=seconds;}
function pet(){if(!enabled||heartCooldown>0||windWorld.active||flowWorld.active||Math.hypot(lastPlayer[0]-x,lastPlayer[1]-z)>2.4)return false;petCount++;petTime=1.15;heartCooldown=1.35;express('pet','喜欢和你在一起',2.1);return true}
function hit(p,camera,canvas,maxDistance=Infinity){if(!enabled||!root.isEnabled())return false;const e=scene.getEngine(),w=e.getRenderWidth(),h=e.getRenderHeight(),v=B.Vector3.Project(root.position,B.Matrix.Identity(),camera.getTransformationMatrix(),camera.viewport.toGlobal(w,h));const sx=v.x/w*canvas.clientWidth,sy=v.y/h*canvas.clientHeight,r=Math.max(19,.62*canvas.clientHeight/(camera.orthoTop-camera.orthoBottom));return v.z>=0&&v.z<=1&&Math.hypot(p[0]-sx,p[1]-sy)<Math.min(r,maxDistance)}
function heartUpdate(dt,p,moving,quiet,sky){heartTime=Math.max(0,heartTime-dt);petTime=Math.max(0,petTime-dt);heartCooldown=Math.max(0,heartCooldown-dt);const zone=islandAt(p);if(zone&&zone!==heartZone){heartZone=zone;heartVisits[zone]++;express(...expressions[zone]);}const wish=dreamWorld.inspect();if(wish.wishes>wishSeen){wishSeen=wish.wishes;if(wish.lanternActive)express('lantern','愿望飞向星河',5.6)}if(moving)heartIdleShown=false;else if(idle>5&&!heartIdleShown&&heartTime===0){heartIdleShown=true;express('near',idleWordsEnabled&&zone?idleWords[zone][sky==='night'?2:sky==='dusk'?1:0]:'我在这里',2.4)}if(quiet&&heartTime===0)heartKind='nestle';const label=$('ayunHeart');label.hidden=!enabled||!heartTime||moving;label.textContent=heartText;}
function safe(a,b){if(!canWalk(a,b))return false;for(let i=0;i<12;i++){const q=i*Math.PI/6;if(!canWalk(a+margin*Math.cos(q),b+margin*Math.sin(q)))return false}return true}
function lineSafe(a,b,c,d){const n=Math.max(1,Math.ceil(Math.hypot(c-a,d-b)/.12));for(let i=1;i<=n;i++)if(!safe(a+(c-a)*i/n,b+(d-b)*i/n))return false;return true}
function pick(p,yaw,curious){let best=null,cost=Infinity;for(const r of [1.12,1.42,.86])for(let i=0;i<16;i++){const a=yaw+Math.PI*.70+i*Math.PI/8,px=p[0]+Math.sin(a)*r,pz=p[1]+Math.cos(a)*r;if(!safe(px,pz)||!lineSafe(x,z,px,pz))continue;const d=Math.hypot(px-x,pz-z);const c=d*.72+Math.abs(r-1.12)*1.6+(curious?Math.hypot(px-curious[0],pz-curious[1])*1.7:0);if(c<cost){best=[px,pz];cost=c}}return best}
function refresh(){button.textContent=enabled?'阿云 · 在':'阿云 · 隐';button.setAttribute('aria-pressed',String(enabled));root.setEnabled(enabled);shadow.setEnabled(enabled);if(!enabled)$('ayunHeart').hidden=true}
function reset(){heartZone='home';heartTime=2.6;heartKind='welcome';heartText='欢迎回来';heartVisits={home:1,bloom:0,wind:0,flow:0,dream:0,horizon:0};petCount=petTime=heartCooldown=wishSeen=0;heartIdleShown=false;x=1.03;z=2.45;target=[x,z];lastPlayer=[0,2.45];idle=0;face=.52;nearestFlower=null;mode='wait';travel=0;blocked=0;maxGap=0;blink=1;root.position.set(x,.92,z);root.rotation.y=face;shape.scaling.set(1,1,1);shadow.position.set(x,.046,z);refresh()}
button.onclick=()=>{enabled=!enabled;refresh()};
function update(t,dt,p,yaw,moving,quiet,sky,done,viewAngle,play=null,gaze=null){
if(!enabled){lastPlayer=[...p];return}
const gap=Math.hypot(p[0]-x,p[1]-z);const playerMove=Math.hypot(p[0]-lastPlayer[0],p[1]-lastPlayer[1]);lastPlayer=[...p];idle=moving?0:idle+dt;nearestFlower=null;heartUpdate(dt,p,moving,quiet,sky);
if(quiet||done)mode='rest';else if(moving||gap>1.85)mode='follow';else if(idle>1.6){nearestFlower=flowers.filter(f=>Math.hypot(f[0]-p[0],f[1]-p[1])<1.65).sort((a,b)=>Math.hypot(a[0]-p[0],a[1]-p[1])-Math.hypot(b[0]-p[0],b[1]-p[1]))[0]||null;mode=nearestFlower?'curious':'wait'}else mode='wait';
if(play&&!moving&&!quiet&&!done&&gap<1.85&&safe(x,z)){nearestFlower=play;mode='curious'}
if(mode==='follow'||gap<.77||gap>1.55||mode==='curious'){const next=pick(p,yaw,mode==='curious'?nearestFlower:null);if(next)target=next;else{target=[x,z];blocked++}}else target=[x,z];
const dx=target[0]-x,dz=target[1]-z,d=Math.hypot(dx,dz),speed=mode==='follow'?Math.min(5.4,2.0+gap*1.5):1.1,step=Math.min(d,dt*speed);
if(d>.015&&step>0){const nx=x+dx/d*step,nz=z+dz/d*step;if(safe(nx,nz)&&lineSafe(x,z,nx,nz)&&Math.hypot(nx-p[0],nz-p[1])>=Math.min(.67,gap)){x=nx;z=nz;travel+=step}}
maxGap=Math.max(maxGap,Math.hypot(p[0]-x,p[1]-z));const look=gaze&&!moving?gaze:mode==='curious'&&nearestFlower?nearestFlower:mode==='follow'&&d>.14?target:p;let desired=Math.hypot(look[0]-x,look[1]-z)>.01?Math.atan2(look[0]-x,look[1]-z):face;if((mode==='wait'||mode==='rest')&&!(gaze&&!moving)){const towardPlayer=Math.atan2(Math.sin(desired-viewAngle),Math.cos(desired-viewAngle));desired=viewAngle+Math.max(-.55,Math.min(.55,towardPlayer))+(reduced?0:.11*Math.sin(t*.6))}face+=Math.atan2(Math.sin(desired-face),Math.cos(desired-face))*(1-Math.exp(-7*dt));
const calm=mode==='rest',amp=reduced?.012:calm?.035:.085;const height=(calm?.73:.92)+amp*Math.sin(t*(calm?1.7:3.0));const pulse=reduced?0:petTime>0?Math.sin(Math.PI*petTime/1.15)*.24:play&&!moving&&mode==='curious'?Math.max(0,Math.sin(t*6))*.12:heartTime>0&&!moving&&!calm&&['welcome','breeze'].includes(heartKind)?Math.max(0,Math.sin(t*5))*.12:0;root.position.set(x,height+pulse+horizonWorld.surface(x,z),z);root.rotation.y=face+(reduced||petTime<=0?0:2*Math.PI*(1-petTime/1.15));const breath=reduced?0:Math.sin(t*2.8)*.045;shape.scaling.set(1+breath,1-breath,1+breath*.65);shape.rotation.z=reduced?0:Math.sin(t*2.1)*.045;leaf.rotation.z=-.57+(reduced?0:.075*Math.sin(t*4.1));if(!reduced&&heartTime>0&&!moving){if(heartKind==='flower'||heartKind==='water')shape.rotation.x=.18;else if(heartKind==='lantern'||heartKind==='stargaze')shape.rotation.x=-.24;else shape.rotation.x=0;if(heartKind==='nestle'||heartKind==='near')shape.rotation.z+=.12;else if(heartKind==='breeze')leaf.rotation.z+=.16}else shape.rotation.x=0;if(play&&p[0]>12&&p[0]<13.3&&p[1]>-3.2&&p[1]<-.8&&!moving&&!reduced&&mode==='curious')shape.rotation.x=.19;if(play&&p[0]>9&&p[1]<-11&&windWorld.onWind(...p)&&!moving&&!reduced&&mode==='curious')shape.rotation.z+=.14*Math.sin(t*4.8);if(gaze&&!moving&&!reduced&&petTime<=0)shape.rotation.x=-.28;const phase=t%4.7;blink=petTime>.65?.28:phase<.15?Math.max(.10,Math.abs(phase-.075)/.075):1;for(let i=0;i<2;i++){eyes[i].scaling.y=.172*blink;highlights[i].setEnabled(blink>.45)}cloud.emissiveColor.set(sky==='night'?.13:.055,sky==='night'?.24:.09,sky==='night'?.20:.075);shadow.position.set(x,.046+horizonWorld.surface(x,z),z);
}
function fly(point,p,heading,airborne){$('ayunHeart').hidden=true;shape.rotation.x=0;travel+=Math.hypot(point[0]-x,point[2]-z);x=point[0];z=point[2];lastPlayer=[...p];mode='glide';root.position.set(...point);root.rotation.y=face=heading;shadow.position.set(x,.046,z);shadow.setEnabled(enabled&&!airborne);shape.scaling.set(1,1,1);target=[x,z];maxGap=Math.max(maxGap,Math.hypot(p[0]-x,p[1]-z))}
reset();return {update,reset,fly,pet,hit,inspect(){return {heartZone,heartKind,heartTime,heartText,idleWordsEnabled,heartVisits:{...heartVisits},petCount,petTime,enabled,mode,position:[x,root.position.y,z],target:[...target],distance:Math.hypot(lastPlayer[0]-x,lastPlayer[1]-z),safe:safe(x,z),margin,idle,travel,blocked,maxGap,face,blink,flower:nearestFlower?[...nearestFlower]:null,meshCount:meshes.length,triangles:meshes.reduce((s,m)=>s+m.getTotalIndices()/3,0),scale:shape.scaling.asArray(),pose:shape.rotation.asArray(),bodyScale:root.scaling.x,visible:root.isEnabled(),reduced}}};
}

// WORLD I: continuous world-space extension, original Home GLB unchanged.
function createBloomWorld(B,scene,reduced){
const cx=.65,cz=-12.2,rx=4.65,rz=4.25,bridgeX=.65,bridgeStart=-3.52,bridgeEnd=-8.67;
const staticGroups=new Map(),bridgeGroups=new Map(),live=[],flowerRoots=[],obstacles=[],flowers=[];
let meshCount=0,triangles=0,focus=0,region='home',visits=0,returns=0,seenBloom=false,peak=0;
function mat(name,c,em=.045){const m=new B.StandardMaterial('BLOOM_MAT_'+name,scene);m.diffuseColor=new B.Color3(...c);m.specularColor=new B.Color3(.10,.10,.10);m.specularPower=24;m.emissiveColor=new B.Color3(...c.map(v=>v*em));return m}
const grass=mat('grass',[.58,.80,.32]),rock=mat('rock',[.59,.44,.47]),path=mat('path',[1,.81,.57]),wood=mat('wood',[.88,.62,.35]),rail=mat('rail',[.98,.83,.55]),green=mat('stem',[.29,.66,.30]),leaf=mat('leaf',[.42,.80,.37]),pink=mat('rose',[1,.38,.58]),peach=mat('peach',[1,.62,.29]),gold=mat('sun',[1,.83,.22]),purple=mat('violet',[.73,.49,.93]),cream=mat('cream',[1,.95,.78]),cloud=mat('cloud',[.94,1,1],.18),dark=mat('seed',[.65,.35,.18]);
function add(m,material,p,s,rot,group=staticGroups){m.material=material;m.isPickable=false;if(p)m.position.set(...p);if(s)m.scaling.set(...s);if(rot)m.rotation.set(...rot);if(!group.has(material))group.set(material,[]);group.get(material).push(m);return m}
function ball(n,p,s,m,g=staticGroups,seg=7,rot=null){return add(B.MeshBuilder.CreateSphere('BLOOM_PART_'+n,{diameter:1,segments:seg},scene),m,p,s,rot,g)}
function box(n,p,s,m,g=staticGroups){return add(B.MeshBuilder.CreateBox('BLOOM_PART_'+n,{size:1},scene),m,p,s,null,g)}
function cyl(n,p,s,m,g=staticGroups,top=1,bottom=1,tess=12){return add(B.MeshBuilder.CreateCylinder('BLOOM_PART_'+n,{height:1,diameterTop:top,diameterBottom:bottom,tessellation:tess},scene),m,p,s,null,g)}
function tube(n,pts,r,m,g=staticGroups){return add(B.MeshBuilder.CreateTube('BLOOM_PART_'+n,{path:pts.map(p=>new B.Vector3(...p)),radius:r,tessellation:8,cap:B.Mesh.CAP_ALL},scene),m,null,null,null,g)}
function merge(groups,prefix,parent=null){for(const [m,parts] of groups){for(const o of parts)o.computeWorldMatrix(true);let q=parts.length===1?parts[0]:B.Mesh.MergeMeshes(parts,true,true,undefined,false,false);if(!q)throw Error('Bloom mesh merge '+prefix);q.name='BLOOM_'+prefix+'_'+m.name;q.material=m;q.isPickable=false;if(parent)q.parent=parent;live.push(q);meshCount++;triangles+=q.getTotalIndices()/3}}
const grassTop=cyl('island top',[cx,-.075,cz],[rx*2,.19,rz*2],grass,staticGroups,1,1,48);
const v=[],idx=[],norm=[],colors=[],N=40,rings=[[1,-.14],[.95,-.51],[.73,-1.36],[.39,-2.36],[.045,-3.06]];
for(let j=0;j<rings.length;j++){const [r,y]=rings[j];for(let i=0;i<N;i++){const a=i*Math.PI*2/N,k=j===0?1:1+.072*Math.sin(i*2.31+j)+.039*Math.cos(i*4.7);v.push(cx+Math.cos(a)*rx*r*k,y+(j===0?0:.09*Math.sin(i*1.9+j)),cz+Math.sin(a)*rz*r*k);const tint=.82+.16*Math.sin(i*.7+j*1.2);colors.push(tint,tint*.94,tint*.97,1)}}
for(let j=0;j<rings.length-1;j++)for(let i=0;i<N;i++){const a=j*N+i,b=j*N+(i+1)%N,c=(j+1)*N+i,d=(j+1)*N+(i+1)%N;idx.push(a,b,c,b,d,c)}const bottom=v.length/3;v.push(cx,-3.14,cz);colors.push(.7,.66,.7,1);for(let i=0;i<N;i++)idx.push((rings.length-1)*N+i,(rings.length-1)*N+(i+1)%N,bottom);
B.VertexData.ComputeNormals(v,idx,norm);const slab=new B.Mesh('BLOOM_PART_rock',scene),vd=new B.VertexData();vd.positions=v;vd.indices=idx;vd.normals=norm;vd.colors=colors;vd.applyToMesh(slab);rock.backFaceCulling=false;add(slab,rock,null,null,null);
// ART HOTFIX: one continuous load-bearing deck; decorative planks remain separated.
const bloomDeckLength=bridgeStart-bridgeEnd+.29;box('bridge continuous substrate',[bridgeX,-.055,(bridgeStart+bridgeEnd)/2],[3.0,.17,bloomDeckLength],wood,bridgeGroups);
for(let i=0;i<18;i++){const z=bridgeStart+(bridgeEnd-bridgeStart)*i/17;box('bridge plank',[bridgeX,.025,z],[3.0,.020,.29],i%3===0?rail:wood,bridgeGroups);for(const side of [-1,1])if(i%3===0||i===17){const x=bridgeX+side*1.43;cyl('post',[x,.30,z],[.105,.67,.105],rail,bridgeGroups);ball('post cap',[x,.66,z],[.19,.17,.19],gold,bridgeGroups,5)}}
for(const side of [-1,1]){const x=bridgeX+side*1.43;tube('handrail',[[x,.54,bridgeStart],[x,.54,bridgeEnd]],.065,rail,bridgeGroups);tube('under beam',[[bridgeX+side*1.13,-.20,bridgeStart],[bridgeX+side*1.13,-.20,bridgeEnd]],.095,wood,bridgeGroups)}
for(let i=0;i<7;i++){const z=-4.2-i*.62,side=i%2?1:-1;ball('bridge cloud',[bridgeX+side*1.85,-.62-(i%3)*.11,z],[1.22,.61,.80],cloud,bridgeGroups,7)}
merge(bridgeGroups,'bridge');
// A continuous gentle petal path; all walking surfaces stay level.
const pv=[],pi=[],pn=[];for(let i=0;i<=24;i++){const z=-8.45-i*.278,x=cx+.30*Math.sin(i*.18);pv.push(x-.67,.026,z,x+.67,.026,z);if(i<24){const a=i*2;pi.push(a,a+2,a+1,a+1,a+2,a+3)}}B.VertexData.ComputeNormals(pv,pi,pn);const pm=new B.Mesh('BLOOM_PART_path',scene),pd=new B.VertexData();pd.positions=pv;pd.indices=pi;pd.normals=pn;pd.applyToMesh(pm);path.backFaceCulling=false;add(pm,path,null,null,null);
function giant(x,z,h,r,petal,hero=false){const root=new B.TransformNode('BLOOM_FLOWER_ROOT_'+flowerRoots.length,scene);root.position.set(x,.025,z);const g=new Map(),stemTop=h*.77;
tube('curved stem',[[0,0,0],[.06,h*.30,0],[-.05,h*.60,.035],[0,stemTop,0]],hero?.10:.068,green,g);
ball('leaf L',[-.26,h*.29,.02],[.64,.12,.30],leaf,g,7,[0,.20,-.45]);ball('leaf R',[.25,h*.48,.03],[.60,.12,.30],leaf,g,7,[0,-.15,.48]);
const tilt=.27,petals=hero?10:7;for(let i=0;i<petals;i++){const a=i*2*Math.PI/petals;const p=[Math.cos(a)*r*.62,stemTop+.13+Math.sin(a)*tilt*r,Math.sin(a)*r*.62];ball('petal',p,[r*.98,r*.23,r*.51],petal,g,8,[0,-a,.13*Math.cos(a)])}
ball('flower heart',[0,stemTop+.20,0],[r*.86,r*.33,r*.86],gold,g,9);for(let i=0;i<5;i++){const a=i*Math.PI*2/5;ball('pollen',[Math.cos(a)*r*.23,stemTop+.34*r+.13,Math.sin(a)*r*.23],[.085,.065,.085],dark,g,4)}
merge(g,'flower'+flowerRoots.length,root);flowerRoots.push({root,x,z,h,r});obstacles.push([x,z,hero?.65:.43]);flowers.push([x,z])}
giant(-1.65,-10.15,1.75,.76,pink);giant(2.8,-10.7,1.95,.84,peach);giant(-2.02,-13.0,2.15,.88,purple);giant(3.05,-13.28,1.70,.75,pink);giant(.65,-15.0,2.65,1.17,peach,true);
function mushroom(x,z,h,r,c){cyl('mushroom stem',[x,h*.39,z],[r*.52,h*.77,r*.52],cream);ball('mushroom cap',[x,h*.79,z],[r*2,h*.53,r*2],c,staticGroups,10);for(let i=0;i<4;i++){const a=i*Math.PI/2+.35;ball('cap spot',[x+Math.cos(a)*r*.45,h*1.01,z+Math.sin(a)*r*.45],[r*.27,.045,r*.24],cream,staticGroups,4)}obstacles.push([x,z,r*.65])}
mushroom(-2.65,-11.55,.78,.52,pink);mushroom(3.42,-11.95,.92,.60,purple);mushroom(-1.3,-14.3,.64,.44,peach);mushroom(2.55,-14.72,.73,.48,pink);
for(let i=0;i<22;i++){const a=i*2.399963,r=.77+.15*Math.sin(i*2.6),x=cx+rx*r*Math.cos(a),z=cz+rz*r*Math.sin(a);if(Math.abs(x-cx)<1.2&&z>-10)continue;if(obstacles.some(([u,w,r])=>Math.hypot(u-x,w-z)<r+.35))continue;const h=.20+.12*(i%3),m=[pink,peach,purple,gold][i%4];cyl('small stem',[x,h*.5,z],[.045,h,.045],green,staticGroups,1,1,6);for(let j=0;j<5;j++){const q=j*Math.PI*2/5;ball('small bloom',[x+Math.cos(q)*.11,h,z+Math.sin(q)*.11],[.18,.085,.18],m,staticGroups,3)}ball('small heart',[x,h+.05,z],[.14,.09,.14],gold,staticGroups,3)}
// Far edge cloud framing, no moving platform or new task.
for(let i=0;i<5;i++){const a=.25+i*1.27;ball('rim cloud',[cx+Math.cos(a)*4.9,-.60,cz+Math.sin(a)*4.5],[1.6,.65,1.0],cloud,staticGroups,7)}
merge(staticGroups,'static');
function onBridge(x,z){return Math.abs(x-bridgeX)<=1.26&&z<=bridgeStart&&z>=bridgeEnd}
function onBloom(x,z){return ((x-cx)/4.43)**2+((z-cz)/4.03)**2<=1&&!obstacles.some(([a,b,r])=>Math.hypot(x-a,z-b)<r)}
function locate(p){if(p[1]<=-8.20)return 'bloom';if(p[1]<-3.94)return 'bridge';return 'home'}
function update(t,dt,p){const next=locate(p);if(next!==region){if(next==='bloom'){visits++;seenBloom=true}if(next==='home'&&seenBloom)returns++;region=next;$('top').querySelector('h1').textContent=region==='home'?'归心岛':region==='bridge'?'云间小桥':'百花岛';$('worldHint').textContent=region==='home'?'云桥通往百花岛':region==='bridge'?'与阿云同行 · 自由往返':'百花盛开 · 随心漫游'}const target=cz*Math.max(0,Math.min(1,(-p[1]-3.94)/4.30));focus+=(target-focus)*(1-Math.exp(-6*dt));if(target===0&&Math.abs(focus)<.0001)focus=0;if(target===cz&&Math.abs(focus-cz)<.0001)focus=cz;
let count=0;for(const o of flowerRoots){const dx=o.x-p[0],dz=o.z-p[1],d=Math.hypot(dx,dz),q=reduced?0:Math.max(0,1-d/1.8),a=.23*q*q,k=1-Math.exp(-8*dt);o.root.rotation.x+=(a*(d>.001?dz/d:0)-o.root.rotation.x)*k;o.root.rotation.z+=(-a*(d>.001?dx/d:0)-o.root.rotation.z)*k;if(a>.012)count++}peak=Math.max(peak,count)}
function reset(){focus=0;region='home';visits=returns=peak=0;seenBloom=false;for(const o of flowerRoots)o.root.rotation.set(0,0,0);$('top').querySelector('h1').textContent='归心岛';$('worldHint').textContent='云桥通往百花岛'}
// Daylight surface calibration: preserve the original night values and all other materials.
const surfacePalette=[[grass,[.58,.80,.32],[.26,.43,.20]],[path,[1,.81,.57],[.46,.40,.23]],[wood,[.88,.62,.35],[.48,.31,.15]],[rail,[.98,.83,.55],[.57,.43,.23]]];
let lastSurfaceMix=-1;
function balanceSurface(sunIntensity){const mix=Math.max(0,Math.min(1,(sunIntensity-.42)/(1.45-.42)));if(Math.abs(mix-lastSurfaceMix)<.001&&mix!==0&&mix!==1)return;if(mix===lastSurfaceMix)return;lastSurfaceMix=mix;for(const [m,night,day] of surfacePalette){const c=night.map((v,i)=>v+(day[i]-v)*mix);m.diffuseColor.set(...c);m.emissiveColor.set(...c.map(v=>v*.045));}}
balanceSurface(1.45);
reset();return {onBridge,onBloom,update,reset,balanceSurface,flowers,get focus(){return focus},inspect(){return {region,focus,visits,returns,meshCount,triangles,flowers:flowerRoots.length,flowerAngles:flowerRoots.map(o=>Math.hypot(o.root.rotation.x,o.root.rotation.z)),peak,bridge:{x:bridgeX,start:bridgeStart,end:bridgeEnd,width:2.52},center:[cx,cz],reduced}}};
}
const bloomWorld=createBloomWorld(BABYLON,scene,matchMedia('(prefers-reduced-motion: reduce)').matches);


// WORLD II · Wind island, optional physical mushroom bounce and guided steerable glide.
function createWindWorld(B,scene,reduced){
const center=[12.4,-14],rx=4.0,rz=3.5,launches=[[3.5,-14],[9.65,-14]],spring=[-.95,-11.9];
const groups=new Map(),meshes=[],rotors=[],obstacles=[],action=$('windAction');
let flight=null,height=0,focus=0,bounces=0,flights=0,landings=0,peak=0,steerPeak=0,lastRegion='',kind='',surfaceMix=-1;
function mat(n,c,em=.055){const m=new B.StandardMaterial('WIND_MAT_'+n,scene);m.diffuseColor=new B.Color3(...c);m.specularColor=new B.Color3(.06,.06,.06);m.emissiveColor=new B.Color3(...c.map(v=>v*em));return m}
const grass=mat('turf',[.20,.38,.36]),stone=mat('rock',[.34,.40,.54]),white=mat('cloud',[.76,.88,.90],.15),blue=mat('azure',[.19,.55,.75]),yellow=mat('honey',[.80,.54,.12]),cream=mat('ivory',[.73,.63,.43]),coral=mat('coral',[.80,.29,.38]),green=mat('stem',[.31,.55,.30]);
function add(m,mat,p,s,g=groups,rot=null){m.material=mat;m.isPickable=false;if(p)m.position.set(...p);if(s)m.scaling.set(...s);if(rot)m.rotation.set(...rot);if(!g.has(mat))g.set(mat,[]);g.get(mat).push(m);return m}
function ball(n,p,s,m,g=groups,seg=6){return add(B.MeshBuilder.CreateSphere('WIND_PART_'+n,{diameter:1,segments:seg},scene),m,p,s,g)}
function cyl(n,p,s,m,g=groups,top=1,bottom=1,tess=12){return add(B.MeshBuilder.CreateCylinder('WIND_PART_'+n,{height:1,diameterTop:top,diameterBottom:bottom,tessellation:tess},scene),m,p,s,g)}
function box(n,p,s,m,g=groups,rot=null){return add(B.MeshBuilder.CreateBox('WIND_PART_'+n,{size:1},scene),m,p,s,g,rot)}
function tube(n,p,r,m,g=groups){return add(B.MeshBuilder.CreateTube('WIND_PART_'+n,{path:p.map(v=>new B.Vector3(...v)),radius:r,tessellation:6},scene),m,null,null,g)}
function merge(g,n,parent=null){for(const [m,parts] of g){for(const p of parts)p.computeWorldMatrix(true);const q=parts.length===1?parts[0]:B.Mesh.MergeMeshes(parts,true,true,undefined,false,false);if(!q)throw Error('wind merge '+n);q.name='WIND_'+n+'_'+m.name;q.material=m;q.isPickable=false;if(parent)q.parent=parent;meshes.push(q)}}
const [cx,cz]=center;
cyl('meadow',[cx,-.08,cz],[rx*2,.19,rz*2],grass,groups,1,1,40);
cyl('cliff',[cx,-.70,cz],[rx*2,1.12,rz*2],stone,groups,1,.75,24);
cyl('cliff taper',[cx,-1.76,cz],[rx*1.50,1.06,rz*1.50],stone,groups,1,.42,20);
cyl('floating tip',[cx,-2.60,cz],[rx*.63,.65,rz*.63],stone,groups,1,.07,12);
for(let i=0;i<8;i++){const a=i*Math.PI/4;ball('cloud',[cx+Math.cos(a)*4.0,-.48,cz+Math.sin(a)*3.55],[1.15,.56,.82],white,groups,5)}
// Ground inlay points toward the return dandelion. No collision obstacle on landing.
for(let i=0;i<8;i++){const x=9.75+i*.72;box('wind path',[x,.024,-14],[.58,.016,.78],cream)}
function mill(x,z,h,offset){cyl('windmill tower',[x,h*.42,z],[.42,h*.84,.42],cream,groups,.65,1,10);cyl('windmill roof',[x,h*.88,z],[.65,.45,.65],blue,groups,0,1,12);obstacles.push([x,z,.48]);const root=new B.TransformNode('WIND_ROTOR_'+rotors.length,scene);root.position.set(x,h*.68,z+.27);const g=new Map();for(let i=0;i<4;i++){const a=i*Math.PI/2;box('vane',[Math.sin(a)*.46,Math.cos(a)*.46,0],[.20,.76,.065],i%2?white:blue,g,[0,0,-a]);box('vane gold',[Math.sin(a)*.78,Math.cos(a)*.78,0],[.23,.12,.08],yellow,g,[0,0,-a])}ball('hub',[0,0,.09],[.23,.23,.19],yellow,g,7);merge(g,'rotor'+rotors.length,root);rotors.push({root,offset})}
mill(13.4,-16.05,2.6,.1);mill(14.9,-12.5,2.1,1.6);mill(11.0,-15.8,1.75,2.8);
for(let i=0;i<14;i++){const a=i*2.39996,r=.68+.18*Math.sin(i*1.9),x=cx+rx*r*Math.cos(a),z=cz+rz*r*Math.sin(a);if(Math.abs(z+14)<.7||obstacles.some(([u,v,r])=>Math.hypot(x-u,z-v)<r+.3))continue;for(let j=0;j<3;j++){const h=.19+.055*j;tube('grass',[[x+(j-1)*.07,.03,z],[x+(j-1)*.12,h,z+.035]],.024,green)}ball('wind bloom',[x,.29,z],[.21,.14,.21],yellow,groups,4)}
for(const [x,z] of launches){cyl('launch inlay',[x,.030,z],[1.12,.022,1.12],blue,groups,1,1,28);for(let i=0;i<8;i++){const a=i*Math.PI/4;ball('launch pearl',[x+.51*Math.cos(a),.085,z+.51*Math.sin(a)],[.115,.10,.115],yellow,groups,4)}}
// A low, walkable mushroom-shaped spring cushion on Bloom. Not a hidden collider.
cyl('spring base',[spring[0],.045,spring[1]],[1.12,.085,1.12],cream,groups,1,1,24);
ball('spring cap',[spring[0],.07,spring[1]],[1.22,.19,1.22],coral,groups,10);
for(let i=0;i<5;i++){const a=i*Math.PI*2/5;ball('spring spots',[spring[0]+Math.cos(a)*.33,.145,spring[1]+Math.sin(a)*.33],[.18,.022,.18],white,groups,4)}
merge(groups,'static');
// Visible dandelion seed canopy follows the real player in flight.
const glider=new B.TransformNode('WIND_GLIDER_ROOT',scene),gg=new Map();
tube('seed handle',[[0,0,0],[0,1.25,0]],.035,green,gg);
for(let i=0;i<12;i++){const a=i*Math.PI/6,x=Math.cos(a),z=Math.sin(a);tube('seed rib',[[0,1.25,0],[x*.47,1.65,z*.47],[x*.91,1.56,z*.91]],.024,cream,gg);ball('seed tuft',[x*.85,1.57,z*.85],[.39,.23,.39],white,gg,5)}
ball('seed crown',[0,1.63,0],[.57,.24,.57],white,gg,7);merge(gg,'glider',glider);glider.setEnabled(false);
function onWind(x,z){return ((x-cx)/3.76)**2+((z-cz)/3.26)**2<=1&&!obstacles.some(([u,v,r])=>Math.hypot(x-u,z-v)<r)}
function near(p,a,r){return Math.hypot(p[0]-a[0],p[1]-a[1])<r}
function candidate(p,a){if(near(p,spring,.53))return 'bounce';const i=launches.findIndex(v=>near(p,v,.62));if(i<0)return '';return i===0?'out':'back'}
function begin(p,a){if(flight)return false;const k=candidate(p,a);if(!k)return false;if(k==='bounce'){flight={type:k,t:0,duration:1.12,from:[...p],to:[...p]};kind=k;bounces++;height=0;return true}
if(a.distance>1.85||!a.safe)return false;
const out=k==='out',to=launches[out?1:0],aTo=out?[10.35,-13.25]:[2.25,-13.95];
flight={type:'glide',dir:k,t:0,duration:3.15,from:[...p],to:[...to],compFrom:[...a.position],compTo:aTo,steer:0};kind='glide';flights++;height=0;return true}
function advance(dt,p,zInput,companion){if(!flight)return false;const f=flight;f.t=Math.min(f.duration,f.t+dt);const q=f.t/f.duration,arc=Math.sin(Math.PI*q);
if(f.type==='bounce'){height=1.35*arc;p[0]=f.from[0];p[1]=f.from[1]}
else{f.steer=Math.max(-.63,Math.min(.63,f.steer+zInput*dt*1.1));steerPeak=Math.max(steerPeak,Math.abs(f.steer*arc));p[0]=f.from[0]+(f.to[0]-f.from[0])*q;p[1]=f.from[1]+(f.to[1]-f.from[1])*q+f.steer*arc;height=2.45*arc;const ax=f.compFrom[0]+(f.compTo[0]-f.compFrom[0])*q,az=f.compFrom[2]+(f.compTo[1]-f.compFrom[2])*q+f.steer*arc;companion.fly([ax,.92+2.16*arc,az],p,f.dir==='out'?Math.PI/2:-Math.PI/2,q<1);glider.setEnabled(q<1)}
peak=Math.max(peak,height);if(q>=1){height=0;flight=null;kind='';landings++;glider.setEnabled(false)}return true}
function update(t,dt,p,playerY,a,done,sunIntensity){const target=p[1]<-8.2?cx*Math.max(0,Math.min(1,(p[0]-4.4)/5.25)):0;focus+=(target-focus)*(1-Math.exp(-6*dt));if(Math.abs(focus-target)<.0001)focus=target;for(const {root,offset} of rotors)root.rotation.z=offset+(reduced?0:t*.95);
const m=Math.max(0,Math.min(1,(sunIntensity-.42)/1.03));if(Math.abs(m-surfaceMix)>.001||m===0&&surfaceMix!==0||m===1&&surfaceMix!==1){surfaceMix=m;grass.diffuseColor.set(.37-.17*m,.66-.28*m,.63-.27*m)}
glider.position.set(p[0],playerY+.77,p[1]);glider.rotation.y=flight?.dir==='back'?-Math.PI/2:Math.PI/2;glider.rotation.z=reduced?0:(flight?.steer||0)*.15;
const region=flight?.type==='glide'?'sky':onWind(...p)?'wind':p[1]<-8.2?'bloom':'home';if(region!==lastRegion){if(region==='wind'||region==='sky'||lastRegion==='wind'||lastRegion==='sky'){$('top').querySelector('h1').textContent=region==='wind'?'风行岛':region==='sky'?'自在如风':region==='bloom'?'百花岛':'归心岛';$('worldHint').textContent=region==='wind'?'风车与云海 · 蒲公英可返程':region==='sky'?'摇杆微调 · 安全着陆':region==='bloom'?'花海与风行岛 · 自由旅行':'云桥通往百花岛'}lastRegion=region}
const k=done?'':candidate(p,a);action.hidden=!flight&&!k;action.disabled=!!flight||k!=='bounce'&&a.distance>1.85;action.textContent=flight?(flight.type==='bounce'?'轻盈一跃':'御风而行'):k==='bounce'?'蘑菇弹跳':k==='out'?'飞往风行岛':'飞回百花岛';
}
function reset(){flight=null;height=focus=bounces=flights=landings=peak=steerPeak=0;kind=lastRegion='';glider.setEnabled(false);action.hidden=true}
reset();return {onWind,begin,advance,update,reset,get height(){return height},get focus(){return focus},get gliding(){return flight?.type==='glide'},get active(){return !!flight},inspect(){return {region:lastRegion,kind,active:!!flight,height,focus,bounces,flights,landings,peak,steerPeak,progress:flight?flight.t/flight.duration:0,glider:glider.isEnabled(),meshCount:meshes.length,triangles:meshes.reduce((s,m)=>s+m.getTotalIndices()/3,0),rotorAngles:rotors.map(o=>o.root.rotation.z),launches:launches.map(a=>[...a]),spring:[...spring]}}};
}
const windWorld=createWindWorld(BABYLON,scene,matchMedia('(prefers-reduced-motion: reduce)').matches);


// WORLD III: original floating river island and reciprocal lotus ferry.
// SOUL & ART HOTFIX: explicit rectangular hipped roof rings, not a rotated diamond cone.
// Each ring is [height, full width, full depth]; one connected outer skin.
function pavilionRoof(B,scene,name,x,z,profile){
 const v=[],ix=[],normals=[];for(const [y,w,d] of profile)for(const [a,b] of [[-1,-1],[-1,1],[1,1],[1,-1]])v.push(x+a*w/2,y,z+b*d/2);
 for(let j=0;j<profile.length-1;j++)for(let i=0;i<4;i++){const a=j*4+i,b=j*4+(i+1)%4,c=a+4,d=b+4;ix.push(a,b,c,b,d,c)}
 ix.push(0,2,1,0,3,2);const k=(profile.length-1)*4;ix.push(k,k+1,k+2,k,k+2,k+3);
 // Babylon winding: orient the closed shell using signed volume and actual computed normals.
 B.VertexData.ComputeNormals(v,ix,normals);if(normals[k*3+1]<0){for(let i=0;i<ix.length;i+=3)[ix[i+1],ix[i+2]]=[ix[i+2],ix[i+1]];B.VertexData.ComputeNormals(v,ix,normals)}
 const q=new B.Mesh(name,scene),vd=new B.VertexData();vd.positions=v;vd.indices=ix;vd.normals=normals;vd.uvs=[];for(let j=0;j<v.length/3;j++)vd.uvs.push((j%4)/3,Math.floor(j/4)/(profile.length-1));vd.applyToMesh(q);return q;
}

function createFlowWorld(B,scene,reduced){
const cx=12.4,cz=-2.2,pool=[14.55,-2],docks=[[12.4,-11.50],[12.4,-5.60]],button=$('flowAction'),groups=new Map(),channel=new Map(),parts=new Map(),meshes=[],ripples=[],foam=[];
let trip=null,height=0,mix=0,trips=0,arrivals=0,steerPeak=0,region='',palette=-1,boatX=12.4,boatZ=-11.5,wake=0,waterPhase=0;
function mat(n,c,e=.05){const m=new B.StandardMaterial('FLOW_MAT_'+n,scene);m.diffuseColor=new B.Color3(...c);m.emissiveColor=new B.Color3(...c.map(v=>v*e));m.specularColor=new B.Color3(.06,.06,.06);m.specularPower=32;return m}
const grass=mat('jade turf',[.23,.43,.27]),rock=mat('slate',[.32,.40,.43]),water=mat('jade water',[.10,.40,.55],.20),cloud=mat('mist',[.72,.85,.91],.12),leaf=mat('lotus leaf',[.18,.51,.25]),pink=mat('lotus rose',[.76,.28,.44]),cream=mat('lotus ivory',[.79,.70,.47]),gold=mat('pollen',[.79,.56,.14]),wood=mat('dock timber',[.45,.29,.15]),teal=mat('lotus ribs',[.28,.64,.36]),stone=mat('shore',[.44,.57,.54]);
function add(m,ma,p,s,g,rot){m.material=ma;m.isPickable=false;if(p)m.position.set(...p);if(s)m.scaling.set(...s);if(rot)m.rotation.set(...rot);if(!g.has(ma))g.set(ma,[]);g.get(ma).push(m);return m}
function ball(n,p,s,m,g=groups,seg=6,rot=null){return add(B.MeshBuilder.CreateSphere('FLOW_PART_'+n,{diameter:1,segments:seg},scene),m,p,s,g,rot)}
function cyl(n,p,s,m,g=groups,top=1,bottom=1,tess=24){return add(B.MeshBuilder.CreateCylinder('FLOW_PART_'+n,{height:1,diameterTop:top,diameterBottom:bottom,tessellation:tess},scene),m,p,s,g)}
function box(n,p,s,m,g=groups){return add(B.MeshBuilder.CreateBox('FLOW_PART_'+n,{size:1},scene),m,p,s,g)}
function tube(n,pts,r,m,g=groups){return add(B.MeshBuilder.CreateTube('FLOW_PART_'+n,{path:pts.map(p=>new B.Vector3(...p)),radius:r,tessellation:6},scene),m,null,null,g)}
function merge(g,n,parent=null){for(const [m,a] of g){for(const p of a)p.computeWorldMatrix(true);const q=a.length===1?a[0]:B.Mesh.MergeMeshes(a,true,true,undefined,false,false);if(!q)throw Error('flow merge '+n);q.name='FLOW_'+n+'_'+m.name;q.material=m;q.isPickable=false;if(parent)q.parent=parent;meshes.push(q)}}
cyl('meadow',[cx,-.085,cz],[8.6,.20,8.4],grass,groups,1,1,48);
cyl('cliff',[cx,-.61,cz],[8.6,1.03,8.4],rock,groups,1,.79,30);
cyl('cliff middle',[cx,-1.62,cz],[6.79,1.03,6.63],rock,groups,1,.48,24);
cyl('cliff tip',[cx,-2.57,cz],[3.27,.86,3.19],rock,groups,1,.06,16);
cyl('pond',[pool[0],.037,pool[1]],[2.86,.032,2.4],water,groups,1,1,40);
box('outlet',[15.92,.039,-2],[1.56,.032,.64],water);
box('waterfall',[16.52,-1.31,-2],[.12,2.72,.65],water);
for(let i=0;i<7;i++){const a=i*Math.PI*2/7+.2,x=pool[0]+1.44*Math.cos(a),z=pool[1]+1.22*Math.sin(a);if(x>15.7&&Math.abs(z+2)<.50)continue;ball('pebble',[x,.10,z],[.36,.24,.30],stone,groups,5)}
function lotus(x,z,r,pal){cyl('pad',[x,.080,z],[r*2,.065,r*1.62],leaf,groups,1,1,18);for(let i=0;i<6;i++){const a=i*Math.PI/3;ball('petal',[x+Math.cos(a)*r*.38,.19,z+Math.sin(a)*r*.38],[r*.72,.17,r*.40],pal,groups,6,[0,-a,-.16*Math.cos(a)])}ball('heart',[x,.25,z],[r*.55,.17,r*.55],gold,groups,5)}
lotus(14.12,-2.58,.40,pink);lotus(14.85,-1.62,.43,cream);lotus(15.10,-2.65,.30,pink);
for(let i=0;i<5;i++){const a=i*Math.PI*2/5+.4;ball('cloud',[cx+4.45*Math.cos(a),-.66,cz+4.1*Math.sin(a)],[1.32,.59,.94],cloud,groups,5)}
for(let i=0;i<7;i++)box('shore path',[cx,.028,-5.4+i*.71],[.87,.019,.62],cream);
const pavilionGroups=new Map();
for(const [x,z] of [[10.2,-.8],[11.2,-.8],[10.2,.2],[11.2,.2]]){
 cyl('pavilion foot',[x,.070,z],[.18,.11,.18],stone,pavilionGroups,1,1,8);
 cyl('pavilion column',[x,.6625,z],[.105,1.075,.105],wood,pavilionGroups,1,1,8);
 cyl('pavilion capital',[x,1.25,z],[.18,.10,.18],wood,pavilionGroups,1,1,8);
}
box('pavilion beam',[10.7,1.36,-.3],[1.38,.12,1.38],wood,pavilionGroups);
add(pavilionRoof(B,scene,'FLOW_pavilion_hipped',10.7,-.3,[[1.42,1.80,1.72],[1.49,1.94,1.84],[1.64,1.20,1.14],[1.86,.22,.20]]),teal,null,null,pavilionGroups);
ball('finial',[10.7,1.94,-.3],[.18,.16,.18],gold,pavilionGroups,5);
merge(pavilionGroups,'pavilion');
box('canal bed',[cx,-.29,-8.55],[2.30,.18,5.90],rock,channel);
box('canal water',[cx,-.176,-8.55],[2.20,.05,5.90],water,channel);
for(const sign of [-1,1]){tube('bank',[[cx+sign*1.18,-.19,-11.5],[cx+sign*1.18,-.19,-5.6]],.11,teal,channel);for(let i=0;i<5;i++)ball('mist',[cx+sign*1.47,-.49,-11.2+i*1.30],[.82,.53,.94],cloud,channel,5)}
for(const [x,z] of docks){box('dock',[x,-.065,z],[1.78,.18,1.14],wood,channel);for(const side of [-1,1]){cyl('post',[x+side*.81,.23,z],[.11,.49,.11],cream,channel,1,1,8);ball('lantern',[x+side*.81,.49,z],[.23,.28,.23],gold,channel,5)}}
merge(groups,'island');merge(channel,'channel');
const moonMat=mat('moon silver',[.66,.86,1],1);moonMat.disableLighting=true;moonMat.alpha=0;moonMat.specularColor.set(0,0,0);
const moonParts=[];for(let i=0;i<9;i++){const q=B.MeshBuilder.CreateDisc('FLOW_moon_part_'+i,{radius:1,tessellation:20},scene);q.rotation.x=Math.PI/2;q.position.set(pool[0]-.13+.10*Math.sin(i*2.4),.058,pool[1]-.67+i*.16);q.scaling.set(.12+.19*Math.sin(Math.PI*(i+1)/10),.028+.014*Math.sin(i*1.7)**2,1);q.material=moonMat;q.isPickable=false;q.computeWorldMatrix(true);moonParts.push(q)}
const moon=B.Mesh.MergeMeshes(moonParts,true,true,undefined,false,false);moon.name='FLOW_moon_reflection';moon.material=moonMat;moon.isPickable=false;moon.setEnabled(false);meshes.push(moon);let moonMix=0;

const boat=new B.TransformNode('FLOW_LOTUS_BOAT',scene);
cyl('ferry',[0,.02,0],[1.85,.16,1.48],leaf,parts,1,.82,32);
for(let i=0;i<8;i++){const a=i*Math.PI/4;tube('vein',[[0,.106,0],[.44*Math.cos(a),.107,.35*Math.sin(a)],[.79*Math.cos(a),.106,.63*Math.sin(a)]],.022,teal,parts)}
ball('bow',[0,.18,.62],[.42,.24,.30],pink,parts,6);ball('stern',[0,.18,-.62],[.31,.20,.27],pink,parts,5);merge(parts,'boat',boat);
const points=Array.from({length:33},(_,i)=>new B.Vector3(Math.cos(i*Math.PI/16),0,Math.sin(i*Math.PI/16)));
for(let i=0;i<5;i++){const m=B.MeshBuilder.CreateLines('FLOW_ripple_'+i,{points},scene);m.color=new B.Color3(.82,1,1);m.isPickable=false;meshes.push(m);ripples.push(m)}
for(let i=0;i<4;i++){const m=B.MeshBuilder.CreateSphere('FLOW_foam_'+i,{diameter:1,segments:5},scene);m.material=cloud;m.isPickable=false;meshes.push(m);foam.push(m)}
function onFlow(x,z){return ((x-cx)/4.08)**2+((z-cz)/3.98)**2<=1&&((x-pool[0])/1.52)**2+((z-pool[1])/1.29)**2>=1&&!(x>15.4&&Math.abs(z+2)<.40)&&![[10.2,-.8],[11.2,-.8],[10.2,.2],[11.2,.2]].some(([u,v])=>Math.hypot(x-u,z-v)<.13)}
function nearby(p){return docks.findIndex(a=>Math.hypot(p[0]-a[0],p[1]-a[1])<.58)}
function begin(p,a){if(trip||a.distance>1.85||!a.safe)return false;const i=nearby(p);if(i<0)return false;const to=docks[1-i],compTo=i===0?[13.05,-5.10]:[13.0,-11.72];trip={from:[...p],to:[...to],compFrom:[...a.position],compTo,t:0,duration:5.4,steer:0,dir:i===0?'out':'back'};boatX=p[0];boatZ=p[1];trips++;return true}
function advance(dt,p,xInput,a){if(!trip)return false;const f=trip;f.t=Math.min(f.duration,f.t+dt);const q=f.t/f.duration,arc=Math.sin(Math.PI*q);f.steer=Math.max(-.22,Math.min(.22,f.steer+xInput*dt*.46));const lateral=f.steer*arc;steerPeak=Math.max(steerPeak,Math.abs(lateral));p[0]=f.from[0]+(f.to[0]-f.from[0])*q+lateral;p[1]=f.from[1]+(f.to[1]-f.from[1])*q;height=.10*arc+(reduced?0:.025*Math.sin(f.t*4)*arc);boatX=p[0];boatZ=p[1];const ax=f.compFrom[0]+(f.compTo[0]-f.compFrom[0])*q+lateral,az=f.compFrom[2]+(f.compTo[1]-f.compFrom[2])*q;a.fly([ax,.92+height+.09*arc,az],p,f.dir==='out'?0:Math.PI,q<1);if(q>=1){height=0;trip=null;arrivals++}return true}
function update(t,dt,p,sunIntensity){const target=p[0]>8?Math.max(0,Math.min(1,(p[1]+11.5)/5.9)):0;mix+=(target-mix)*(1-Math.exp(-6*dt));if(Math.abs(mix-target)<.0001)mix=target;const m=Math.max(0,Math.min(1,(sunIntensity-.42)/1.03));if(Math.abs(m-palette)>.001||m===0&&palette!==0||m===1&&palette!==1){palette=m;grass.diffuseColor.set(.35-.12*m,.63-.20*m,.43-.16*m);water.diffuseColor.set(.19-.09*m,.55-.15*m,.70-.15*m)}
moonMix=Math.max(0,Math.min(1,1-(sunIntensity-.42)/.45));moonMix=moonMix*moonMix;moon.setEnabled(moonMix>.025&&onFlow(...p));moonMat.alpha=moonMix*(reduced?.58:.59+.06*Math.sin(t*1.6));if(moonMix>.025&&onFlow(...p)){water.diffuseColor.set(.10+.035*moonMix,.40+.08*moonMix,.55+.19*moonMix);water.emissiveColor.set(.024,.07+.04*moonMix,.10+.05*moonMix)}else{water.diffuseColor.set(.19-.09*m,.55-.15*m,.70-.15*m);water.emissiveColor.set(.020,.080,.110)}
boat.position.set(boatX,-.10+height,boatZ);boat.rotation.y=trip?.dir==='back'?Math.PI:0;waterPhase=reduced?0:t;wake=0;
for(let i=0;i<ripples.length;i++){const r=ripples[i],q=(waterPhase*(i<3?.27:.65)+i*.32)%1;const on=i<3||!!trip;r.setEnabled(on);if(!on)continue;if(i<3){r.position.set(pool[0],.066,pool[1]);r.scaling.set(.20+1.05*q,1,.16+.87*q);r.alpha=.66*Math.sin(Math.PI*q)}else{r.position.set(boatX,-.139,boatZ+(trip?.dir==='back'?1:-1)*(.55+q*.70));r.scaling.set(.32+.48*q,1,.19+.33*q);r.alpha=.75*Math.sin(Math.PI*q);wake++}}
for(let i=0;i<foam.length;i++){const q=(waterPhase*1.3+i*.25)%1;foam[i].position.set(16.59+q*.14,-2.59+q*.20,-2.25+i*.16);foam[i].scaling.set(.14+.13*q,.11+.08*q,.16+.12*q)}
}
function hud(p,a,done,windActive){const r=trip?'water':onFlow(...p)?'flow':'other';if(r!=='other'){$('top').querySelector('h1').textContent=r==='flow'?'流水岛':'行云流水';$('worldHint').textContent=r==='flow'?'荷花、瀑布 · 静享此刻':'荷叶轻舟 · 摇杆轻拨'}else if(region==='flow'||region==='water'){$('top').querySelector('h1').textContent='风行岛';$('worldHint').textContent='风车与云海 · 荷叶舟往返'}region=r;const i=nearby(p);button.hidden=!trip&&(done||windActive||i<0);button.disabled=!!trip||a.distance>1.85;button.textContent=trip?'荷叶漂流中':i===0?'乘荷叶舟':'乘舟返程';if(!trip&&i>=0&&!done&&!windActive){$('worldHint').textContent=i===0?'荷叶舟通往流水岛':'荷叶舟返回风行岛';if(a.distance>1.85)$('worldHint').textContent='稍等阿云一起乘舟'}}
function reset(){trip=null;height=mix=trips=arrivals=steerPeak=wake=waterPhase=0;region='';boatX=docks[0][0];boatZ=docks[0][1];boat.position.set(boatX,-.10,boatZ);button.hidden=true}
reset();return {onFlow,begin,advance,update,hud,reset,get active(){return !!trip},get height(){return height},get mix(){return mix},inspect(){return {region,active:!!trip,height,mix,trips,arrivals,steerPeak,progress:trip?trip.t/trip.duration:0,boat:[boatX,boat.position.y,boatZ],waterPhase,wake,meshCount:meshes.length,triangles:meshes.reduce((s,m)=>s+m.getTotalIndices()/3,0),ripples:ripples.slice(0,3).map(m=>({radius:m.scaling.x,alpha:m.alpha})),foam:foam.map(m=>m.position.asArray()),docks:docks.map(a=>[...a]),pool:[...pool],moonMix,moonAlpha:moonMat.alpha,moonVisible:moon.isEnabled(),reduced}}};
}
const flowWorld=createFlowWorld(BABYLON,scene,matchMedia('(prefers-reduced-motion: reduce)').matches);


// WORLD IV · Star-dream island, walkable rainbow cloud bridge and optional sky lantern.
function createDreamWorld(B,scene,reduced){
const cx=12.4,cz=10.5,bridgeStart=1.22,bridgeEnd=7.0,halfWidth=1.24,wish=[12.4,10.3],button=$('dreamAction'),groups=new Map(),bridge=new Map(),lampParts=new Map(),meshes=[],flies=[],obstacles=[];
let mix=0,region='',visits=0,returns=0,wishes=0,elapsed=-1,peak=0,phase=0,seen=false,lastPalette=-1,flyGather=0,flyCenter=[11.35,.95,10.25];
function mat(n,c,e=.05){const m=new B.StandardMaterial('DREAM_MAT_'+n,scene);m.diffuseColor=new B.Color3(...c);m.emissiveColor=new B.Color3(...c.map(x=>x*e));m.specularColor=new B.Color3(.05,.05,.05);m.specularPower=24;return m}
const turf=mat('indigo',[.21,.21,.43],.07),cliff=mat('amethyst',[.29,.25,.44]),bark=mat('bark',[.32,.21,.39]),lavender=mat('lavender',[.44,.28,.65],.26),cyan=mat('moon cyan',[.19,.51,.68],.34),rose=mat('dream pink',[.66,.32,.55],.27),gold=mat('lantern gold',[.78,.49,.15],.48),cream=mat('moon ivory',[.72,.72,.66],.13),cloud=mat('cloud',[.70,.78,.91],.10),ink=mat('frame',[.36,.25,.42]),paper=mat('lantern silk',[.86,.50,.21],.57),star=mat('star',[.78,.63,.29],.65);
function add(m,ma,p,s,g,rot){m.material=ma;m.isPickable=false;if(p)m.position.set(...p);if(s)m.scaling.set(...s);if(rot)m.rotation.set(...rot);if(!g.has(ma))g.set(ma,[]);g.get(ma).push(m);return m}
function ball(n,p,s,m,g=groups,seg=6,rot=null){return add(B.MeshBuilder.CreateSphere('DREAM_PART_'+n,{diameter:1,segments:seg},scene),m,p,s,g,rot)}
function cyl(n,p,s,m,g=groups,top=1,bottom=1,tess=20){return add(B.MeshBuilder.CreateCylinder('DREAM_PART_'+n,{height:1,diameterTop:top,diameterBottom:bottom,tessellation:tess},scene),m,p,s,g)}
function box(n,p,s,m,g=groups,rot=null){return add(B.MeshBuilder.CreateBox('DREAM_PART_'+n,{size:1},scene),m,p,s,g,rot)}
function tube(n,pts,r,m,g=groups){return add(B.MeshBuilder.CreateTube('DREAM_PART_'+n,{path:pts.map(p=>new B.Vector3(...p)),radius:r,tessellation:7},scene),m,null,null,g)}
function merge(g,n,parent=null){for(const [m,a] of g){for(const p of a)p.computeWorldMatrix(true);const q=a.length===1?a[0]:B.Mesh.MergeMeshes(a,true,true,undefined,false,false);if(!q)throw Error('dream merge '+n);q.name='DREAM_'+n+'_'+m.name;q.material=m;q.isPickable=false;if(parent)q.parent=parent;meshes.push(q)}}
cyl('meadow',[cx,-.085,cz],[8.6,.20,8.4],turf,groups,1,1,44);
cyl('cliff',[cx,-.61,cz],[8.6,1.03,8.4],cliff,groups,1,.78,30);
cyl('cliff middle',[cx,-1.66,cz],[6.7,1.07,6.55],cliff,groups,1,.43,22);
cyl('cliff tip',[cx,-2.57,cz],[2.88,.75,2.81],cliff,groups,1,.06,14);
function tree(x,z,h,r,m){tube('curving trunk',[[x,.025,z],[x-.13,h*.35,z],[x+.12,h*.64,z],[x,h*.85,z]],.16,bark);for(let i=0;i<3;i++){const a=i*Math.PI*2/3+.4,dx=Math.cos(a),dz=Math.sin(a);tube('branch',[[x,h*.47,z],[x+dx*r*.47,h*.66,z+dz*r*.47],[x+dx*r*.67,h*.78,z+dz*r*.67]],.075,bark);ball('star tree crown',[x+dx*r*.52,h*.86,z+dz*r*.52],[r*1.35,r*.95,r*1.18],m,groups,9);ball('crown light',[x+dx*r*.68,h*.91+r*.25,z+dz*r*.68],[.16,.16,.16],gold,groups,4)}ball('crown top',[x,h+r*.29,z],[r*1.4,r*.96,r*1.22],m,groups,10);obstacles.push([x,z,.42])}
tree(10.1,10.0,2.15,1.06,lavender);tree(14.65,11.85,2.45,1.17,cyan);tree(10.8,13.15,1.7,.86,rose);
for(let i=0;i<8;i++){const a=i*Math.PI/4+.2;ball('rim cloud',[cx+4.32*Math.cos(a),-.59,cz+4.27*Math.sin(a)],[1.20,.56,.88],cloud,groups,5)}
// Pale path and low star inlay. No obstacle at the central wishing spot.
for(let i=0;i<9;i++)box('moon path',[cx,.031,6.85+i*.72],[.92,.026,.64],cream);
function inlay(x,z,r){for(let i=0;i<5;i++){const a=i*Math.PI*2/5;box('star inlay',[x+Math.sin(a)*r*.44,.048,z+Math.cos(a)*r*.44],[r*.24,.025,r*.79],star,groups,[0,a,0])}}
inlay(wish[0],wish[1],.52);
for(let i=0;i<12;i++){const a=i*2.399963,r=.76+.09*Math.sin(i*1.9),x=cx+4*r*Math.cos(a),z=cz+3.8*r*Math.sin(a);if(Math.abs(x-cx)<1.2||obstacles.some(([u,v,s])=>Math.hypot(u-x,v-z)<s+.4))continue;ball('moon flower',[x,.22,z],[.26,.32,.26],i%2?cyan:rose,groups,5);cyl('moon flower stem',[x,.09,z],[.035,.18,.035],bark,groups,1,1,6)}
function lantern(x,z){cyl('post',[x,.42,z],[.085,.80,.085],ink,groups,1,1,8);box('lamp base',[x,.8,z],[.29,.075,.29],ink);box('silk lamp',[x,.99,z],[.24,.32,.24],paper);cyl('lamp roof',[x,1.2,z],[.36,.19,.36],ink,groups,0,1,4);obstacles.push([x,z,.13])}
lantern(11.0,7.8);lantern(13.8,7.8);lantern(11.5,11.7);lantern(13.3,13.1);
// Continuous bridge, small contiguous planks and six rainbow colors on the visible outer strips.
const colors=[rose,gold,cream,cyan,lavender];
// Continuous substrate top .037; separated decorative panels top .056.
// Previous top .015 coincided with both islands; repeated .31m planks overlapped.
const deckA=bridgeStart-.155,deckB=bridgeEnd+.155,deckLen=deckB-deckA,panelLen=deckLen/20;
box('continuous rainbow substrate',[cx,-.033,(deckA+deckB)/2],[2.86,.14,deckLen],cream,bridge);
for(let i=0;i<20;i++){const z=deckA+(i+.5)*panelLen;box('rainbow panel',[cx,.042,z],[2.86,.028,panelLen-.008],cream,bridge);for(const s of [-1,1])box('rainbow rim',[cx+s*1.35,.0675,z],[.16,.027,panelLen-.008],colors[i%colors.length],bridge)}
for(const s of [-1,1]){tube('rail',[[cx+s*1.43,.42,bridgeStart],[cx+s*1.43,.42,bridgeEnd]],.055,ink,bridge);for(let i=0;i<7;i++){const z=bridgeStart+i*(bridgeEnd-bridgeStart)/6;box('rail post',[cx+s*1.43,.23,z],[.09,.45,.09],ink,bridge);ball('rail light',[cx+s*1.43,.46,z],[.14,.14,.14],gold,bridge,4)}}
merge(groups,'island');merge(bridge,'bridge');
// Individually animated low-poly luminous fireflies; fixed pool, no per-frame allocation of meshes.
const flyMat=mat('firefly',[.76,.80,.37],.88);
for(let i=0;i<12;i++){const a=i*2.399963,r=1.42+1.42*(i%4)/3,m=B.MeshBuilder.CreateSphere('DREAM_firefly_'+i,{diameter:1,segments:4},scene);m.material=flyMat;m.isPickable=false;meshes.push(m);flies.push({m,x:cx+Math.cos(a)*r,z:cz+Math.sin(a)*r,y:.65+(i%4)*.31,phase:a})}
// A paper lantern, visible before launch. No reward, no quest mutation.
const lamp=new B.TransformNode('DREAM_WISH_LANTERN',scene);
const wishSilk=mat('wish silk',[.69,.56,.42],.025),wishRib=mat('wish ribs',[.60,.39,.16],.02),wishCore=mat('wish flame',[.38,.22,.09],0);
let lanternGlow=0,lanternOpacity=1,lanternPhase='unlit';
cyl('lantern silk',[0,.28,0],[.48,.56,.48],wishSilk,lampParts,.86,1,12);
for(const y of [.045,.55])cyl('lantern ring',[0,y,0],[.47,.055,.47],ink,lampParts,1,1,12);
for(let i=0;i<6;i++){const a=i*Math.PI/3;tube('lantern rib',[[Math.cos(a)*.21,.06,Math.sin(a)*.21],[Math.cos(a)*.24,.30,Math.sin(a)*.24],[Math.cos(a)*.18,.55,Math.sin(a)*.18]], .014,wishRib,lampParts)}
ball('lantern light',[0,.19,0],[.19,.19,.19],wishCore,lampParts,6);merge(lampParts,'wish',lamp);
const wishMeshes=lamp.getChildMeshes(),wishLight=new B.PointLight('DREAM_WISH_WARM_LIGHT',new B.Vector3(wish[0],.55,wish[1]),scene);wishLight.diffuse.set(1,.63,.27);wishLight.specular.set(0,0,0);wishLight.range=2.15;wishLight.intensity=0;wishLight.includedOnlyMeshes=meshes.filter(m=>m.name.startsWith('DREAM_island_')&&[turf,cream,star].includes(m.material));
function lanternLook(glow,opacity){lanternGlow=glow;lanternOpacity=opacity;wishSilk.diffuseColor.set(.69+.23*glow,.56+.13*glow,.42-.16*glow);wishSilk.emissiveColor.set(.018+.83*glow,.014+.43*glow,.010+.085*glow);wishRib.emissiveColor.set(.012+.34*glow,.008+.17*glow,.003+.022*glow);wishCore.emissiveColor.set(.94*glow,.50*glow,.12*glow);for(const m of wishMeshes)m.visibility=opacity;wishLight.position.set(lamp.position.x,lamp.position.y+.23,lamp.position.z);wishLight.intensity=glow*opacity*.82*Math.max(0,1-(lamp.position.y-.24)/2.7);}
function onDream(x,z){return ((x-cx)/4.08)**2+((z-cz)/3.98)**2<=1&&!obstacles.some(([u,v,r])=>Math.hypot(x-u,z-v)<r)}
function onBridge(x,z){return Math.abs(x-cx)<=halfWidth&&z>=bridgeStart&&z<=bridgeEnd}
function near(p){return Math.hypot(p[0]-wish[0],p[1]-wish[1])<1.05}
function begin(p,done){if(done||!onDream(...p)||!near(p)||elapsed>=0)return false;elapsed=0;wishes++;return true}
function update(t,dt,p,sunIntensity,ecology=false){const target=p[0]>8?Math.max(0,Math.min(1,(p[1]-bridgeStart)/(bridgeEnd-bridgeStart))):0;mix+=(target-mix)*(1-Math.exp(-6*dt));if(Math.abs(target-mix)<.0001)mix=target;
const m=Math.max(0,Math.min(1,(sunIntensity-.42)/1.03));if(Math.abs(m-lastPalette)>.001||m===0&&lastPalette!==0||m===1&&lastPalette!==1){lastPalette=m;turf.diffuseColor.set(.30-.09*m,.27-.06*m,.56-.13*m)}
phase=reduced?0:t;
const local=ecology&&!reduced&&onDream(...p)&&Math.hypot(p[0]-11.35,p[1]-10.25)<2.6,night=Math.max(0,Math.min(1,1-(sunIntensity-.42)/.65)),wishActive=elapsed>=0;
const targetGather=local?(wishActive?.92:.30+.40*night):0;flyGather=ecology?flyGather+(targetGather-flyGather)*(1-Math.exp(-2.8*dt)):0;if(flyGather<.001)flyGather=0;
const centerTarget=wishActive?[lamp.position.x,Math.min(2.12,lamp.position.y+.28),lamp.position.z]:[11.35,.95,10.25];for(let i=0;i<3;i++)flyCenter[i]+=(centerTarget[i]-flyCenter[i])*(1-Math.exp(-3*dt));
for(let i=0;i<flies.length;i++){const f=flies[i],q=phase*.82+f.phase,a=phase*.68+i*Math.PI*2/flies.length,r=.70+.13*(i%3);const x=f.x+.18*Math.sin(q),y=f.y+.15*Math.sin(q*1.4),z=f.z+.18*Math.cos(q);f.m.position.set(x+(flyCenter[0]+r*Math.cos(a)-x)*flyGather,y+(flyCenter[1]+.19*Math.sin(a*2+i)-y)*flyGather,z+(flyCenter[2]+r*Math.sin(a)-z)*flyGather);const s=.075+.055*(.5+.5*Math.sin(q*1.9));f.m.scaling.set(s,s,s)}
if(elapsed>=0){elapsed+=dt;if(elapsed>=6){elapsed=-1;lamp.setEnabled(true)}}
const q=elapsed<0?0:Math.max(0,Math.min(1,(elapsed-.8)/4.55)),rise=q*q*(3-2*q),y=.24+rise*3.25;peak=Math.max(peak,y-.24);lamp.position.set(wish[0]+(reduced?0:.25*rise*Math.sin(phase)),y,wish[1]+rise*.35);lamp.rotation.y=reduced?0:rise*.3*Math.sin(phase*.8);const ignition=elapsed<0?0:Math.min(1,elapsed/.6),glow=ignition*ignition*(3-2*ignition),opacity=elapsed<5.35?1:Math.max(0,1-(elapsed-5.35)/.65);lanternPhase=elapsed<0?'unlit':elapsed<.6?'ignite':elapsed<.8?'hold':elapsed<5.35?'rise':'fade';lanternLook(glow,opacity);
}
function hud(p,done){const next=onDream(...p)?'dream':onBridge(...p)&&p[1]>1.48?'rainbow':'other';if(next!==region){if(next==='dream'&&!seen){visits++;seen=true}if(next==='other'&&seen){returns++;seen=false}if(next==='dream'){$('top').querySelector('h1').textContent='星梦岛';$('worldHint').textContent='星树与天灯 · 与阿云共赏'}else if(next==='rainbow'){$('top').querySelector('h1').textContent='虹光云桥';$('worldHint').textContent='循着星光 · 自由往返'}else if(region==='rainbow'||region==='dream'){$('top').querySelector('h1').textContent='流水岛';$('worldHint').textContent='荷花、瀑布 · 静享此刻'}region=next}if(next==='dream'||next==='rainbow'){$('top').querySelector('h1').textContent=next==='dream'?'星梦岛':'虹光云桥';$('worldHint').textContent=next==='dream'?'星树与天灯 · 与阿云共赏':'循着星光 · 自由往返'}if(next==='dream'&&near(p)&&!done)$('worldHint').textContent=elapsed>=0?'愿望随天灯飘向云端':'点一盏天灯 · 不必许下任务';button.hidden=done||next!=='dream'||!near(p);button.disabled=elapsed>=0;button.textContent=elapsed>=0?(elapsed<.8?'天灯点亮中':'天灯升空中'):'点亮天灯'}
function reset(){mix=visits=returns=wishes=peak=phase=flyGather=0;flyCenter=[11.35,.95,10.25];region='';seen=false;elapsed=-1;lamp.position.set(wish[0],.24,wish[1]);lamp.rotation.y=0;lamp.setEnabled(true);lanternPhase='unlit';lanternLook(0,1);button.hidden=true}
reset();return {onDream,onBridge,begin,update,hud,reset,get mix(){return mix},inspect(){return {region,mix,visits,returns,wishes,lanternActive:elapsed>=0,lanternPhase,lanternTime:elapsed,lanternGlow,lanternOpacity,lanternLight:wishLight.intensity,lanternLightRange:wishLight.range,lanternLightTargets:wishLight.includedOnlyMeshes.length,lantern:lamp.position.asArray(),lanternRise:Math.max(0,lamp.position.y-.24),peak,flyGather,flyCenter:[...flyCenter],fireflies:flies.map(f=>({p:f.m.position.asArray(),s:f.m.scaling.x})),meshCount:meshes.length,triangles:meshes.reduce((s,m)=>s+m.getTotalIndices()/3,0),wish:[...wish],bridge:{x:cx,start:bridgeStart,end:bridgeEnd,width:halfWidth*2},reduced}}}
}
const dreamWorld=createDreamWorld(BABYLON,scene,matchMedia('(prefers-reduced-motion: reduce)').matches);


// WORLD V · Horizon sanctuary. All paths remain directly walkable and reversible.
function createHorizonWorld(B,scene,reduced){
const cx=0,cz=10.5,rest=[0,12.25],bell=[1.30,12.45],groups=new Map(),meshes=[],obstacles=[],clouds=[],bellParts=new Map();
let mix=0,route='home',region='',idle=0,quiet=false,visits=0,rests=0,armed=true,phase=0,lastPalette=-1;
function mat(n,c,e=.035){const m=new B.StandardMaterial('HORIZON_MAT_'+n,scene);m.diffuseColor=new B.Color3(...c);m.emissiveColor=new B.Color3(...c.map(v=>v*e));m.specularColor=new B.Color3(.08,.08,.08);m.specularPower=36;return m}
const jade=mat('jade',[.80,.88,.83],.12),white=mat('ivory',[.94,.91,.79],.12),rock=mat('cloudstone',[.62,.64,.65]),gold=mat('roof gold',[.83,.59,.24],.19),deep=mat('eaves',[.43,.34,.24]),mint=mat('mist pine',[.38,.65,.57],.10),cloud=mat('cloud',[.91,.94,.97],.17),bronze=mat('bell',[.86,.66,.28],.27),trim=mat('warm stone',[.73,.71,.56]);
function add(m,ma,p,s,g,rot){m.material=ma;m.isPickable=false;if(p)m.position.set(...p);if(s)m.scaling.set(...s);if(rot)m.rotation.set(...rot);if(!g.has(ma))g.set(ma,[]);g.get(ma).push(m);return m}
function ball(n,p,s,m,g=groups,seg=7){return add(B.MeshBuilder.CreateSphere('HORIZON_PART_'+n,{diameter:1,segments:seg},scene),m,p,s,g)}
function cyl(n,p,s,m,g=groups,top=1,bottom=1,tess=24){return add(B.MeshBuilder.CreateCylinder('HORIZON_PART_'+n,{height:1,diameterTop:top,diameterBottom:bottom,tessellation:tess},scene),m,p,s,g)}
function box(n,p,s,m,g=groups,rot=null){return add(B.MeshBuilder.CreateBox('HORIZON_PART_'+n,{size:1},scene),m,p,s,g,rot)}
function tube(n,pts,r,m,g=groups){return add(B.MeshBuilder.CreateTube('HORIZON_PART_'+n,{path:pts.map(p=>new B.Vector3(...p)),radius:r,tessellation:8},scene),m,null,null,g)}
function merge(g,n,parent=null){for(const [m,a] of g){for(const p of a)p.computeWorldMatrix(true);const q=a.length===1?a[0]:B.Mesh.MergeMeshes(a,true,true,undefined,false,false);if(!q)throw Error('horizon merge '+n);q.name='HORIZON_'+n+'_'+m.name;q.material=m;q.isPickable=false;if(parent)q.parent=parent;meshes.push(q)}}
cyl('island',[cx,-.085,cz],[8.6,.20,8.4],jade,groups,1,1,44);
cyl('stone rim',[cx,-.57,cz],[8.6,.94,8.4],rock,groups,1,.83,32);
cyl('stone middle',[cx,-1.46,cz],[7.1,.92,6.95],rock,groups,1,.50,24);
cyl('stone tip',[cx,-2.29,cz],[3.55,.78,3.48],rock,groups,1,.04,16);
// ART HOTFIX: independent warm-jade treads and approach; do not recolor pavilion columns.
const treadJade=mat('terrace warm jade',[.91,.78,.56],.12),approachJade=mat('terrace approach jade',[.96,.87,.69],.12),terracePalette=[treadJade,approachJade];for(const m of terracePalette){m.disableLighting=true;m.specularColor.set(0,0,0);m.ambientColor.set(0,0,0);m.emissiveColor.copyFrom(m.diffuseColor.scale(.92))}
// Three real treads, 0.12m rise each; unchanged walking heights.
for(const [a,b,h] of [[9.65,10.15,.12],[10.15,10.65,.24],[10.65,13.45,.36]])box('jade tread',[0,.015+h/2,(a+b)/2],[3.0,h,b-a],treadJade);
for(let i=0;i<7;i++)box('approach tile',[0,.029,6.85+i*.39],[1.15,.028,.35],approachJade);
const pavilionParts=new Map();
for(const x of [-1.38,1.38])for(const z of [11.42,13.02]){
cyl('pavilion column',[x,1.4725,z],[.17,1.755,.17],white,pavilionParts,1,1,12);cyl('gold foot',[x,.485,z],[.32,.22,.32],trim,pavilionParts,1,1,12);cyl('column capital',[x,2.43,z],[.30,.16,.30],gold,pavilionParts,1,1,12);obstacles.push([x,z,.18])}
box('cross beam',[0,2.58,12.22],[3.13,.14,1.95],deep,pavilionParts);
add(pavilionRoof(B,scene,'HORIZON_pavilion_hipped',0,12.22,[[2.65,3.78,2.56],[2.76,4.05,2.78],[2.99,2.72,1.91],[3.28,1.57,1.10],[3.50,.24,.20]]),gold,null,null,pavilionParts);
cyl('finial',[0,3.60,12.22],[.23,.20,.23],bronze,pavilionParts,.18,1,12);
ball('finial pearl',[0,3.75,12.22],[.16,.10,.16],white,pavilionParts,6);
merge(pavilionParts,'pavilion');
function pine(x,z,h){tube('pine trunk',[[x,.02,z],[x-.12,h*.40,z],[x+.08,h*.77,z]],.13,deep);for(let i=0;i<3;i++){let y=h*(.48+i*.24),r=.99-i*.20;cyl('pine canopy',[x+.12*(i-1),y,z],[r*1.35,.56,r*1.20],mint,groups,.18,1,12)}obstacles.push([x,z,.38])}
pine(-2.7,9.25,2.05);pine(2.75,11.6,2.32);
for(let i=0;i<5;i++){const a=.4+i*1.21,x=3.25*Math.cos(a),z=cz+3.5*Math.sin(a);if(Math.abs(x)<1.7||x>2.7&&z<10.3)continue;ball('rim stone',[x,.13,z],[.53,.27,.48],trim,groups,5)}
// Open viewing plaza; posts set outside the safe center path.
for(const x of [-2.65,2.65])for(const z of [12.8,13.5]){cyl('view post',[x,.30,z],[.16,.56,.16],trim,groups,1,1,8);ball('post cap',[x,.61,z],[.22,.15,.22],gold,groups,5);obstacles.push([x,z,.12])}
// Star bridge (east-west) and home bridge (north-south), full continuous deck.
const petal=mat('starway petal',[.94,.69,.78],.13),blush=mat('starway ivory',[.98,.87,.82],.12),lilac=mat('starway lilac',[.88,.77,.93],.14),starwayParts=new Map();
// The previous bright sun clipped all three colors to white. Use a controlled, sky-responsive unlit ceramic palette only on this bridge.
const starwayPalette=[petal,blush,lilac];for(const m of starwayPalette){m.disableLighting=true;m.specularColor.set(0,0,0);m.ambientColor.set(0,0,0);m.emissiveColor.copyFrom(m.diffuseColor.scale(.92));}
// HOMEWAY TINT: isolated warm ceramic deck and soft gold rail; geometry unchanged.
const homeIvory=mat('homeway ivory',[.96,.86,.69],.12),homeHoney=mat('homeway honey',[.91,.78,.58],.12),homeEdge=mat('homeway edge',[.87,.71,.43],.12),homewayParts=new Map();
const homewayPalette=[homeIvory,homeHoney,homeEdge];for(const m of homewayPalette){m.disableLighting=true;m.specularColor.set(0,0,0);m.ambientColor.set(0,0,0);m.emissiveColor.copyFrom(m.diffuseColor.scale(.92))}
function bridge(name,a,b,axis){const len=b-a,N=Math.ceil(len/.30),step=len/N;
if(axis==='x'){box('starway continuous substrate',[(a+b)/2,-.033,9],[len,.14,2.94],blush,starwayParts);const palette=[petal,blush,petal,lilac];for(let i=0;i<N;i++){const v=a+step*(i+.5);box('starway panel',[v,.042,9],[step-.008,.028,2.94],palette[i%4],starwayParts)}}else{box('homeway continuous substrate',[0,-.045,(a+b)/2],[2.94,.14,len],homeIvory,homewayParts);for(let i=0;i<N;i++){const v=a+step*(i+.5);box(name+' panel',[0,.0285,v],[2.94,.013,step-.008],i%4===3?homeHoney:homeIvory,homewayParts)}}
for(const side of [-1,1]){const v=side*1.43,pt=(u,y)=>axis==='x'?[u,y,9+v]:[v,y,u];tube(name+' rail',[pt(a,.43),pt(b,.43)], .048,axis==='z'?homeEdge:trim,axis==='z'?homewayParts:groups);for(let i=0;i<=7;i++){const u=a+len*i/7;box(name+' post',pt(u,.22),[.09,.44,.09],axis==='z'?homeIvory:white,axis==='z'?homewayParts:groups);ball(name+' cap',pt(u,.47),[.13,.13,.13],gold,groups,4)}}}
bridge('starway',3.25,9.1,'x');bridge('homeway',3.46,7.18,'z');
// Bell group anchored under eaves; physical visual swing is independent of collision.
const bellRoot=new B.TransformNode('HORIZON_BELL_ROOT',scene);bellRoot.position.set(bell[0],2.51,bell[1]);
tube('bell cord',[[0,0,0],[0,-.31,0]],.022,deep,bellParts);cyl('bell crown',[0,-.37,0],[.27,.18,.27],bronze,bellParts,.62,1,18);cyl('bell body',[0,-.52,0],[.39,.23,.39],bronze,bellParts,.63,1,24);cyl('bell lip',[0,-.65,0],[.48,.075,.48],bronze,bellParts,.83,1,24);ball('clapper',[0,-.70,0],[.09,.12,.09],deep,bellParts,6);
merge(groups,'static');merge(starwayParts,'starway');merge(homewayParts,'homeway');merge(bellParts,'bell',bellRoot);
for(let i=0;i<7;i++){const a=.25+i*2.399963,x=cx+4.35*Math.cos(a),z=cz+4.20*Math.sin(a),m=B.MeshBuilder.CreateSphere('HORIZON_cloud_'+i,{diameter:1,segments:7},scene);m.material=cloud;m.isPickable=false;m.scaling.set(1.75+(i%3)*.35,.55+(i%2)*.15,1.08);meshes.push(m);clouds.push({m,x,z,y:-.68-(i%3)*.25,a})}
function onIsland(x,z){return (x/4.08)**2+((z-cz)/3.98)**2<=1&&!obstacles.some(([u,v,r])=>Math.hypot(x-u,z-v)<r)}
function onStar(x,z){return x>=3.25&&x<=9.1&&Math.abs(z-9)<=1.24}
function onHome(x,z){return z>=3.46&&z<=7.18&&Math.abs(x)<=1.24}
function surface(x,z){if(Math.abs(x)>1.50||z<9.65||z>13.45)return 0;return z<10.15?.12:z<10.65?.24:.36}
function update(t,dt,p,moving,sunIntensity,angle,comp,audio){const [x,z]=p,next=onIsland(x,z)?'horizon':onStar(x,z)?'starway':onHome(x,z)?'homeway':'other';
if(next==='starway')route='star';else if(next==='homeway')route='home';
const target=next==='horizon'?1:next==='starway'?Math.max(0,Math.min(1,(9.1-x)/(9.1-3.25))):next==='homeway'?Math.max(0,Math.min(1,(z-3.46)/(7.18-3.46))):0;
mix+=(target-mix)*(1-Math.exp(-6*dt));if(Math.abs(target-mix)<.0001)mix=target;
if(next==='horizon'&&region!=='horizon')visits++;
const near=next==='horizon'&&Math.hypot(x-rest[0],z-rest[1])<.85;
idle=near&&!moving?idle+dt:0;const calm=idle>=2.5&&comp.safe&&comp.distance<1.85;if(calm&&!quiet)rests++;quiet=calm;
const d=Math.hypot(x-bell[0],z-bell[1]);if(d>4)armed=true;if(next==='horizon'&&d<2.55&&armed&&audio.horizonBell(p,angle,bell))armed=false;
phase=reduced?0:t;bellRoot.rotation.z=reduced?0:.12*Math.sin(phase*1.7);bellRoot.rotation.x=reduced?0:.055*Math.sin(phase*1.23);
for(const f of clouds)f.m.position.set(f.x+.25*Math.sin(phase*.24+f.a),f.y+.08*Math.cos(phase*.19+f.a),f.z+.15*Math.cos(phase*.23+f.a));
const m=Math.max(0,Math.min(1,(sunIntensity-.42)/1.03));if(Math.abs(m-lastPalette)>.001||m===0&&lastPalette!==0||m===1&&lastPalette!==1){lastPalette=m;jade.diffuseColor.set(.68+.12*m,.77+.11*m,.84-.01*m);for(const material of starwayPalette)material.emissiveColor.copyFrom(material.diffuseColor.scale(.48+.44*m));for(const material of homewayPalette)material.emissiveColor.copyFrom(material.diffuseColor.scale(.48+.44*m));for(const material of terracePalette)material.emissiveColor.copyFrom(material.diffuseColor.scale(.52+.40*m))}
region=next;
}
function hud(p){if(region==='other')return;$('top').querySelector('h1').textContent=region==='horizon'?'云梦台':region==='starway'?'星河云桥':'归家云梯';$('worldHint').textContent=quiet?'与阿云共听风铃 · 此心安处':region==='horizon'?'白玉阶梯 · 云海观景':region==='starway'?'往返星梦岛 · 云梦台':'归心岛 · 自由往返'}
function reset(){mix=visits=rests=idle=phase=0;quiet=false;armed=true;region='other';route='home'}
reset();return {onIsland,onStar,onHome,surface,update,hud,reset,get mix(){return mix},get quiet(){return quiet},get focusX(){return route==='star'?12.4*(1-mix):0},get focusZ(){return route==='star'?10.5:10.5*mix},inspect(){return {region,mix,route,visits,rests,quiet,idle,armed,bell:[...bell],bellAngle:bellRoot.rotation.z,rest:[...rest],meshCount:meshes.length,triangles:meshes.reduce((s,m)=>s+m.getTotalIndices()/3,0),clouds:clouds.map(f=>f.m.position.asArray()),reduced}}}
}
const horizonWorld=createHorizonWorld(BABYLON,scene,matchMedia('(prefers-reduced-motion: reduce)').matches);


// LIVING SOUL I — Bloom micro lab. Original procedural soft-toy rabbit and seed flight.
// No obstacle, inventory, task, persistence or new global input. All entities pooled.
function createBloomSoul(B,scene,reduced){
const V=B.Vector3,root=new B.TransformNode('SOUL_BLOOM_ROOT',scene),rabbit=new B.TransformNode('SOUL_RABBIT',scene),body=new B.TransformNode('SOUL_RABBIT_BODY',scene),head=new B.TransformNode('SOUL_RABBIT_HEAD',scene),plant=new B.TransformNode('SOUL_DANDELION',scene);
rabbit.parent=root;body.parent=rabbit;head.parent=body;head.position.set(0,.42,.15);plant.parent=root;
const meshes=[],seedRoots=[],ears=[],feet=[],eyes=[];const origin=[1.62,-11.35],nest=[-.83,-11.85],tau=Math.PI*2;
function mat(n,c,e=.06){const m=new B.StandardMaterial('SOUL_MAT_'+n,scene);m.diffuseColor=new B.Color3(...c);m.emissiveColor=new B.Color3(...c.map(v=>v*e));m.specularColor.set(.08,.08,.08);m.specularPower=28;return m}
const fur=mat('peach fur',[.93,.65,.43]),cream=mat('cream',[.96,.88,.70]),pink=mat('ear rose',[.88,.36,.43]),ink=mat('eyes',[.15,.09,.12]),white=mat('glints',[.98,.98,.90],.18),green=mat('stem',[.36,.62,.25]),puff=mat('seed silk',[.92,.89,.72],.20);
function ball(n,p,size,m,parent,seg=10){const q=B.MeshBuilder.CreateSphere('SOUL_'+n,{diameter:1,segments:seg},scene);q.parent=parent;q.position.set(...p);q.scaling.set(...size);q.material=m;q.isPickable=false;meshes.push(q);return q}
function tube(n,pts,r,m,parent){const q=B.MeshBuilder.CreateTube('SOUL_'+n,{path:pts.map(p=>new V(...p)),radius:r,tessellation:6,cap:B.Mesh.CAP_ALL},scene);q.parent=parent;q.material=m;q.isPickable=false;meshes.push(q);return q}
ball('rabbit body',[0,.31,-.09],[.64,.56,.73],fur,body,12);
ball('rabbit bib',[0,.30,.23],[.43,.43,.19],cream,body,10);
ball('rabbit head',[0,.13,.09],[.70,.62,.63],fur,head,12);
ball('rabbit muzzle',[0,.015,.365],[.37,.25,.16],cream,head,10);
ball('rabbit nose',[0,.064,.451],[.10,.075,.06],pink,head,8);
ball('rabbit tail',[0,.29,-.48],[.26,.28,.24],cream,body,10);
for(const s of [-1,1]){
 const ear=new B.TransformNode('SOUL_ear_'+s,scene);ear.parent=head;ear.position.set(s*.19,.34,-.005);ears.push({ear,s});
 ball('ear fur',[0,.24,0],[.22,.57,.17],fur,ear,10);ball('ear lining',[0,.25,.071],[.12,.43,.04],pink,ear,8);
 const eye=ball('eye',[s*.195,.19,.355],[.10,.145,.055],ink,head,8);eyes.push(eye);ball('eye shine',[s*.195-.014,.217,.381],[.032,.040,.014],white,head,6);
 ball('cheek',[s*.25,.035,.33],[.105,.055,.035],pink,head,6);
 const foot=ball('hind paw',[s*.21,.082,-.16],[.25,.15,.40],fur,rabbit,10);feet.push({foot,s});
 ball('fore paw',[s*.16,.14,.23],[.17,.24,.19],cream,body,8);
}
const shadow=B.MeshBuilder.CreateDisc('SOUL_rabbit_shadow',{radius:.40,tessellation:20},scene);shadow.parent=root;shadow.rotation.x=Math.PI/2;shadow.scaling.y=.75;const shade=mat('shadow',[.15,.30,.20],0);shade.alpha=.16;shade.disableLighting=true;shadow.material=shade;shadow.isPickable=false;meshes.push(shadow);
plant.position.set(origin[0],.024,origin[1]);tube('dandelion stem',[[0,0,0],[.05,.30,0],[-.04,.57,.02],[0,.79,0]],.036,green,plant);
for(const s of [-1,1]){const leaf=ball('dandelion leaf',[s*.20,.14,0],[.49,.065,.18],green,plant,8);leaf.rotation.z=s*.38}
const crown=new B.TransformNode('SOUL_seed_crown',scene);crown.parent=plant;crown.position.y=.81;ball('dandelion core',[0,0,0],[.20,.20,.20],cream,crown,8);
function seedTuft(n,p,size,parent){const q=B.MeshBuilder.CreateIcoSphere('SOUL_'+n,{radius:.5,subdivisions:1,flat:false},scene);q.parent=parent;q.position.set(...p);q.scaling.set(...size);q.material=puff;q.isPickable=false;meshes.push(q);return q}
const parts=[];
for(let i=0;i<17;i++){const y=1-2*(i+.5)/17,a=i*2.399963,rr=Math.sqrt(1-y*y),d=new V(Math.cos(a)*rr,y,Math.sin(a)*rr),tip=d.scale(.245);const p=tube('crown ray',[[0,0,0],tip.asArray()],.009,puff,crown);const b=seedTuft('crown tuft',tip.asArray(),[.115,.115,.115],crown);parts.push(p,b)}
// Merge the fixed crown into one draw call, then retain one dynamic pool of individual seeds.
for(const p of parts){p.parent=null;p.computeWorldMatrix(true)}const merged=B.Mesh.MergeMeshes(parts,true,true,undefined,false,false);merged.name='SOUL_dandelion_crown';merged.parent=crown;merged.material=puff;merged.isPickable=false;for(const p of parts){const ix=meshes.indexOf(p);if(ix>=0)meshes.splice(ix,1)}meshes.push(merged);
for(let i=0;i<14;i++){const n=new B.TransformNode('SOUL_seed_'+i,scene);n.parent=root;const tuft=seedTuft('floating tuft',[0,.065,0],[.115,.095,.115],n);const stem=tube('floating stem',[[0,-.11,0],[0,.04,0]],.009,cream,n);n.setEnabled(false);seedRoots.push(n)}
let x=nest[0],z=nest[1],heading=.4,mode='hidden',phase=0,burst=-1,cooldown=0,near=false,events=0,hopCount=0,visible=false,play=null,nightMix=0,hop=0,clock=0,travel=0,regrow=1,lastMode='hidden',lastSky='day';
const routes=[[-.83,-11.85],[-.70,-12.60],[-.45,-11.25],[-1.03,-11.42]];
function safe(a,b){if(!bloomWorld.onBloom(a,b))return false;for(let i=0;i<8;i++){const q=i*tau/8;if(!bloomWorld.onBloom(a+.38*Math.cos(q),b+.38*Math.sin(q)))return false}return true}
function reset(){x=nest[0];z=nest[1];heading=.4;mode=lastMode='hidden';phase=0;burst=-1;cooldown=0;near=false;events=hopCount=travel=hop=clock=nightMix=0;regrow=1;play=null;visible=false;root.setEnabled(false);for(const n of seedRoots)n.setEnabled(false);crown.scaling.setAll(1)}
function update(t,dt,p,moving,sky,busy,audio,enabled){
 const active=enabled&&bloomWorld.onBloom(...p)&&!busy;visible=active;root.setEnabled(active);play=null;if(!active){near=false;mode='hidden';return}
 lastSky=sky;clock+=dt;cooldown=Math.max(0,cooldown-dt);const sleeping=sky==='night';nightMix+=(Number(sleeping)-nightMix)*(1-Math.exp(-3*dt));const dist=Math.hypot(x-p[0],z-p[1]);const want=sleeping?nest:routes[Math.floor(clock/4.6)%routes.length];let tx=want[0],tz=want[1];if(dist<.85&&!sleeping){let best=null;for(const q of routes){if(safe(...q)&&Math.hypot(q[0]-p[0],q[1]-p[1])>.95&&(!best||Math.hypot(q[0]-x,q[1]-z)<Math.hypot(best[0]-x,best[1]-z)))best=q}if(best){tx=best[0];tz=best[1]}}
 const dx=tx-x,dz=tz-z,d=Math.hypot(dx,dz);let movingRabbit=false;if(d>.04&&!reduced){const k=Math.min(d,dt*(sleeping?.55:.72)),nx=x+dx/d*k,nz=z+dz/d*k;if(safe(nx,nz)&&Math.hypot(nx-p[0],nz-p[1])>=Math.min(.54,dist)){x=nx;z=nz;travel+=k;movingRabbit=true;const a=Math.atan2(dx,dz);heading+=Math.atan2(Math.sin(a-heading),Math.cos(a-heading))*(1-Math.exp(-9*dt))}}
 mode=movingRabbit?(sleeping?'return':'hop'):sleeping?'sleep':dist<1.65?'curious':'sniff';if(mode!==lastMode){phase=0;lastMode=mode}phase+=dt;
 const gait=movingRabbit&&!reduced?Math.sin(phase*7.6):0;const h=Math.max(0,gait)*.125;if(hop<=.004&&h>.004)hopCount++;hop=h;
 rabbit.position.set(x,.024+hop,z);rabbit.rotation.y=heading;const breath=reduced?0:.017*Math.sin(t*2.5);body.scaling.set(1+breath,1-breath-.19*nightMix,1+breath+.08*nightMix);body.position.y=-.045*nightMix;body.rotation.x=movingRabbit?-.11*Math.sin(phase*7.6):0;
 head.rotation.x=.23*nightMix+(reduced?0:mode==='sniff'?.13*Math.sin(phase*3.1):.05*Math.sin(t*2));head.rotation.y=mode==='curious'?Math.max(-.42,Math.min(.42,Math.atan2(Math.sin(Math.atan2(p[0]-x,p[1]-z)-heading),Math.cos(Math.atan2(p[0]-x,p[1]-z)-heading)))):0;
 for(const {ear,s} of ears){ear.rotation.z=s*(.22+.34*nightMix)+(reduced?0:.075*Math.sin(t*3.2+s));ear.rotation.x=.15*nightMix+(reduced?0:.18*gait)}for(const {foot,s} of feet)foot.rotation.x=movingRabbit?.20*gait:0;
 const blink=nightMix>.85?.10:reduced?1:Math.abs((t+.7)%4.1-2)<.09?.17:1;for(const eye of eyes)eye.scaling.y=.145*blink;
 shadow.position.set(x,.038,z);shadow.scaling.set(1-hop*1.5,.75*(1-hop*1.5),1);
 const pd=Math.hypot(p[0]-origin[0],p[1]-origin[1]);const nowNear=pd<.86;if(nowNear&&!near&&cooldown===0&&burst<0&&!sleeping&&!reduced){burst=0;cooldown=9;events++;audio.soul();}near=nowNear;
 if(burst>=0){burst+=dt;regrow=burst<3.9?0:Math.min(1,(burst-3.9)/2.2);for(let i=0;i<seedRoots.length;i++){const n=seedRoots[i],a=i*2.399963,q=burst,enabled=q<3.8; n.setEnabled(enabled);if(enabled){n.position.set(origin[0]+.20*Math.cos(a)+q*(.22+.035*i)+.10*Math.sin(q*2+a),.81+.19*Math.sin(a)+.25*q+.11*Math.sin(q*3+a),origin[1]+.20*Math.sin(a)+q*.19*Math.sin(a)+.10*Math.cos(q*2+a));n.rotation.set(q*.7+i,.4*q,a+q*.35)}}if(burst<3.4&&pd<2.0)play=[origin[0]+.35*Math.sin(burst*2.2),origin[1]+.30*Math.cos(burst*2.2)];if(burst>=6.1){burst=-1;regrow=1;for(const n of seedRoots)n.setEnabled(false)}}else regrow=1;
 crown.setEnabled(regrow>.02);crown.scaling.setAll(Math.max(.02,regrow));plant.rotation.z=reduced?0:.055*Math.sin(t*1.8);
}
reset();return {reset,update,get play(){return play},inspect(){return {visible,mode,sky:lastSky,rabbit:[x,rabbit.position.y,z],heading,hop,hopCount,travel,safe:safe(x,z),seedOrigin:origin.slice(),events,burst,cooldown,regrow,seeds:seedRoots.filter(n=>n.isEnabled()).map(n=>n.position.asArray()),ears:ears.map(q=>q.ear.rotation.asArray()),head:head.rotation.asArray(),nightMix,play:play&&[...play],meshCount:meshes.length,triangles:meshes.reduce((n,m)=>n+m.getTotalIndices()/3,0),reduced}}}
}

const ayun=createAyun(BABYLON,scene,walkable,$('ayunMode'),matchMedia('(prefers-reduced-motion: reduce)').matches);

// LIVING SOUL II · 锦鲤逐波. Surface-swimming stylized koi; no change to pond collision.
function createFlowSoul(B,scene,reduced){
const root=new B.TransformNode('KOI_ROOT',scene),V=B.Vector3,pool=[14.55,-2],fish=[],rings=[],meshes=[],tau=2*Math.PI;
function material(name,c){const m=new B.StandardMaterial('KOI_MAT_'+name,scene);m.diffuseColor=new B.Color3(...c);m.emissiveColor=new B.Color3(...c.map(x=>x*.12));m.specularColor.set(.12,.12,.12);return m}
const ivory=material('ivory',[.97,.89,.71]),orange=material('persimmon',[1,.36,.13]),gold=material('gold',[1,.71,.23]),ink=material('ink',[.10,.10,.13]),silk=material('fin',[1,.67,.40]);
silk.backFaceCulling=false;const water=material('wave',[.67,.96,.96]);water.disableLighting=true;water.alpha=.55;
function ball(n,p,sc,m,parent,seg=8){const q=B.MeshBuilder.CreateSphere('KOI_'+n,{diameter:1,segments:seg},scene);q.parent=parent;q.position.set(...p);q.scaling.set(...sc);q.material=m;q.isPickable=false;meshes.push(q);return q}
function fin(n,pts,idx,parent,m){const q=new B.Mesh('KOI_'+n,scene),vd=new B.VertexData();vd.positions=pts.flat();vd.indices=idx;vd.normals=[];B.VertexData.ComputeNormals(vd.positions,idx,vd.normals);vd.applyToMesh(q);q.parent=parent;q.material=m;q.isPickable=false;meshes.push(q);return q}
for(let i=0;i<3;i++){const n=new B.TransformNode('KOI_fish_'+i,scene);n.parent=root;const tail=new B.TransformNode('KOI_tail_'+i,scene);tail.parent=n;tail.position.z=-.23;
const b=ball('body_'+i,[0,0,0],[.235,.175,.51],ivory,n,12);const pos=b.getVerticesData(B.VertexBuffer.PositionKind),colors=[];for(let j=0;j<pos.length;j+=3){const x=pos[j],y=pos[j+1],z=pos[j+2],p=Math.sin(11*z+2.7*x+i*1.7)+.7*Math.cos(8*x-5*z+i);const c=p>.20?(i===1?[1,.63,.16]:[.98,.27,.09]):i===2&&p<-.99?[.26,.20,.16]:[.98,.94,.82];colors.push(...c,1)}b.setVerticesData(B.VertexBuffer.ColorKind,colors);
for(const s of [-1,1]){ball('eye_'+i,[s*.084,.035,.176],[.041,.039,.039],ink,n,5);fin('side_fin_'+i,[[s*.075,0,.09],[s*.21,-.018,-.09],[s*.085,-.025,-.13]],[0,1,2],n,silk)}
fin('dorsal_'+i,[[0,.072,.10],[0,.135,-.04],[0,.068,-.15]],[0,1,2],n,silk);
fin('tail_'+i,[[0,0,0],[-.15,.006,-.21],[0,0,-.14],[.15,.006,-.21]],[0,1,2,0,2,3],tail,silk);
fish.push({n,tail,x:pool[0],z:pool[1],heading:0,phase:i*tau/3,travel:0})}
for(let i=0;i<3;i++){const q=B.MeshBuilder.CreateTorus('KOI_wave_'+i,{diameter:1,thickness:.025,tessellation:24},scene);q.parent=root;q.position.y=.069;q.material=water;q.isPickable=false;meshes.push(q);rings.push(q)}
let visible=false,near=false,bankLatched=false,visits=0,clock=0,blend=0,play=null,ringPhase=-1,sky='day';
function reset(){visible=near=bankLatched=false;visits=clock=blend=0;play=null;ringPhase=-1;sky='day';root.setEnabled(false);for(const [i,f] of fish.entries()){f.x=pool[0]+.61*Math.cos(f.phase);f.z=pool[1]+.33*Math.sin(f.phase);f.heading=0;f.travel=0;f.n.position.set(f.x,.121,f.z);f.tail.rotation.y=0}for(const r of rings)r.setEnabled(false)}
function update(t,dt,p,moving,mood,busy,audio,enabled){
 visible=enabled&&!busy&&flowWorld.onFlow(...p);root.setEnabled(visible);play=null;if(!visible){near=false;return}
 sky=mood.sky;const night=sky==='night';ivory.emissiveColor.set(night?.19:.1164,night?.16:.1068,night?.11:.0852);silk.emissiveColor.set(night?.15:.12,night?.095:.0804,night?.06:.048);const d=Math.hypot(p[0]-pool[0],p[1]-pool[1]),atBank=p[0]<13.22&&p[0]>12.22&&Math.abs(p[1]+2)<1.15&&d<2.5;
 const outsideBank=p[0]<11.92||p[0]>13.48||Math.abs(p[1]+2)>1.50||d>2.85;
 if(outsideBank)bankLatched=false;
 near=(atBank||(bankLatched&&!outsideBank))&&!night&&!reduced;
 if(near&&!bankLatched){bankLatched=true;visits++;ringPhase=0;audio.koi()}
 clock+=dt*(night?.38:1);blend+=(Number(near)-blend)*(1-Math.exp(-2.1*dt));
 for(const [i,f] of fish.entries()){const a=clock*.72+f.phase,rx=.61,rz=.32,tx=pool[0]+Math.cos(a)*rx*(1-.6*blend)-.47*blend,tz=pool[1]+Math.sin(a)*rz*(1-.4*blend)+(.22*(i-1))*blend;
 const dx=tx-f.x,dz=tz-f.z,step=1-Math.exp(-3*dt),nx=f.x+dx*step,nz=f.z+dz*step;f.travel+=Math.hypot(nx-f.x,nz-f.z);f.x=nx;f.z=nz;const h=Math.atan2(dx,dz);if(Math.hypot(dx,dz)>.008)f.heading+=Math.atan2(Math.sin(h-f.heading),Math.cos(h-f.heading))*(1-Math.exp(-6*dt));f.n.position.set(nx,.12+(reduced?0:.013*Math.sin(clock*5+i)),nz);f.n.rotation.y=f.heading;f.n.rotation.z=reduced?0:.045*Math.sin(clock*5+i);f.tail.rotation.y=reduced?0:(night?.12:.38)*Math.sin(clock*8+i*1.7)}
 if(ringPhase>=0){ringPhase+=dt;for(let i=0;i<rings.length;i++){const q=ringPhase-i*.35,r=rings[i],on=q>=0&&q<1.5;r.setEnabled(on);if(on){r.position.set(pool[0]-.47,.069,pool[1]);r.scaling.setAll(.17+q*.42);r.scaling.y=1}}if(ringPhase>2.2){ringPhase=-1;for(const r of rings)r.setEnabled(false)}}
 if(near&&!moving)play=[pool[0]-.48,pool[1]];
}
reset();return {reset,update,get play(){return play},inspect(){return {visible,near,bankLatched,sky,visits,blend,play:play&&[...play],rings:rings.filter(r=>r.isEnabled()).length,fish:fish.map(f=>({position:f.n.position.asArray(),heading:f.heading,tail:f.tail.rotation.y,travel:f.travel})),meshCount:meshes.length,triangles:meshes.reduce((a,m)=>a+m.getTotalIndices()/3,0),reduced}}}
}


// LIVING SOUL III: Lanlan, the wind spirit. Fixed geometry pool; no collision, reward or flight changes.
function createWindSoul(B,scene,reduced){
 const root=new B.TransformNode('WIND_SOUL_ROOT',scene),spirit=new B.TransformNode('WIND_SOUL_LANLAN',scene),bell=new B.TransformNode('WIND_SOUL_BELL',scene),V=B.Vector3;
 spirit.parent=root;bell.parent=root;const origin=[12.65,-15.25],meshes=[],grass=[],ribbons=[],wings=[],tau=2*Math.PI;
 function mat(n,c,e=.09){const m=new B.StandardMaterial('WIND_SOUL_MAT_'+n,scene);m.diffuseColor=new B.Color3(...c);m.emissiveColor=new B.Color3(...c.map(x=>x*e));m.specularColor.set(.08,.08,.08);m.specularPower=24;return m}
 const mint=mat('jade',[.39,.84,.71]),cream=mat('ivory',[1,.94,.74]),blue=mat('azure',[.30,.66,.91]),ink=mat('ink',[.08,.19,.25]),gold=mat('honey',[.99,.68,.22]),coral=mat('peach',[.97,.52,.43]),leaf=mat('grass',[.53,.77,.38]),leaf2=mat('grass light',[.78,.90,.44]);
 function mesh(q,p,sc,m,parent){q.parent=parent;q.position.set(...p);if(sc)q.scaling.set(...sc);q.material=m;q.isPickable=false;meshes.push(q);return q}
 function ball(n,p,sc,m,parent,seg=7){return mesh(B.MeshBuilder.CreateSphere('WIND_SOUL_'+n,{diameter:1,segments:seg},scene),p,sc,m,parent)}
 function tube(n,pts,r,m,parent){return mesh(B.MeshBuilder.CreateTube('WIND_SOUL_'+n,{path:pts.map(p=>new V(...p)),radius:r,tessellation:6,cap:B.Mesh.CAP_ALL},scene),[0,0,0],null,m,parent)}
 function cylinder(n,p,sc,m,parent,top=1,bottom=1){return mesh(B.MeshBuilder.CreateCylinder('WIND_SOUL_'+n,{height:1,diameterTop:top,diameterBottom:bottom,tessellation:12},scene),p,sc,m,parent)}
 // Round seed-shaped body with tapered swept tail and two articulated leaf fins.
 const body=ball('body',[0,.03,0],[.61,.67,.58],mint,spirit,12),v=body.getVerticesData(B.VertexBuffer.PositionKind),idx=body.getIndices(),normals=[];
 for(let i=0;i<v.length;i+=3){const y=v[i+1],k=1-.23*Math.max(0,-y*2);v[i]*=k;v[i+2]*=k;v[i+2]-=.14*Math.max(0,-y*2)**2}
 B.VertexData.ComputeNormals(v,idx,normals);body.setVerticesData(B.VertexBuffer.PositionKind,v);body.setVerticesData(B.VertexBuffer.NormalKind,normals);body.refreshBoundingInfo();
 ball('bib',[0,-.045,.245],[.42,.39,.14],cream,spirit,9);
 for(const side of [-1,1]){
  ball('eye'+side,[side*.115,.08,.28],[.067,.105,.045],ink,spirit,7);ball('glint'+side,[side*.115-.012,.107,.303],[.023,.025,.012],cream,spirit,4);ball('cheek'+side,[side*.20,-.035,.255],[.083,.038,.025],coral,spirit,5);
  const wing=new B.TransformNode('WIND_SOUL_WING_'+side,scene);wing.parent=spirit;wing.position.set(side*.24,.04,-.025);
  const q=ball('leaf fin'+side,[side*.14,.045,-.04],[.40,.12,.22],blue,wing,8);q.rotation.z=side*.43;wings.push({wing,side});
 }
 const smile=tube('smile',[[-.055,-.042,.313],[0,-.065,.323],[.055,-.042,.313]],.012,ink,spirit);
 const crest=ball('crest',[.065,.37,-.025],[.16,.35,.115],gold,spirit,8);crest.rotation.z=-.54;
 const tail=new B.TransformNode('WIND_SOUL_TAIL',scene);tail.parent=spirit;tail.position.set(0,-.25,-.10);
 tube('tail',[[0,0,0],[0,-.14,-.14],[.07,-.24,-.29],[.17,-.20,-.39]],.065,blue,tail);ball('tail tip',[.17,-.20,-.39],[.16,.14,.16],cream,tail,6);
 // An anchored miniature wind chime, with a movable clapper and suspended sail.
 cylinder('bell post',[origin[0],.48,origin[1]],[.10,.93,.10],cream,root);
 tube('bell arm',[[origin[0],.91,origin[1]],[origin[0]+.05,1.13,origin[1]],[origin[0]+.34,1.13,origin[1]]],.043,gold,root);
 bell.position.set(origin[0]+.34,1.13,origin[1]);
 tube('cord',[[0,0,0],[0,-.19,0]],.016,ink,bell);
 cylinder('bell cap',[0,-.22,0],[.18,.10,.18],gold,bell,.50,1);
 cylinder('bell cup',[0,-.34,0],[.31,.18,.31],gold,bell,.56,1);
 ball('clapper',[0,-.45,0],[.09,.09,.09],coral,bell,5);
 tube('sail cord',[[0,-.45,0],[0,-.57,0]],.012,ink,bell);
 const sail=ball('sail',[0,-.67,0],[.14,.25,.035],blue,bell,6);sail.rotation.z=.18;
 // Local tufts propagate a traveling wave; each blade is rooted at actual meadow height.
 for(let i=0;i<9;i++){const x=11.95+(i%3)*.42,z=-15.93+Math.floor(i/3)*.30;
  if(!windWorld.onWind(x,z)||!windWorld.onWind(x-.17,z)||!windWorld.onWind(x+.17,z))continue;
  const n=new B.TransformNode('WIND_SOUL_TUFT_'+i,scene);n.parent=root;n.position.set(x,.016,z);
  for(const side of [-1,0,1]){const a=ball('blade'+i+'_'+side,[side*.07,.17+(.04*(1-Math.abs(side))),0],[.095,.35+.06*(1-Math.abs(side)),.055],side===0?leaf2:leaf,n,4);a.rotation.z=-side*.32}
  grass.push({n,x,z});
 }
 // Three thin, stationary-rooted wind pennants show direction without particle spam.
 for(let i=0;i<3;i++){const n=new B.TransformNode('WIND_SOUL_RIBBON_'+i,scene);n.parent=root;n.position.set(12.05+i*.40,.045,-15.03);cylinder('ribbon stem'+i,[0,.23,0],[.026,.46,.026],cream,n);const pivot=new B.TransformNode('WIND_SOUL_RIBBON_PIVOT_'+i,scene);pivot.parent=n;pivot.position.y=.44;const q=ball('ribbon'+i,[.14,0,0],[.30,.085,.036],i===1?coral:cream,pivot,5);ribbons.push(pivot)}
 let visible=false,near=false,latched=false,visits=0,clock=0,travel=0,gust=0,play=null,sky='day',pending=false,events=0;
 function reset(){visible=near=latched=pending=false;visits=clock=travel=gust=events=0;play=null;sky='day';spirit.position.set(origin[0]+.55,.90,origin[1]);root.setEnabled(false);bell.rotation.set(0,0,0);for(const g of grass)g.n.rotation.set(0,0,0)}
 function update(dt,p,moving,mood,busy,audio,enabled){
  visible=enabled&&!busy&&windWorld.onWind(...p);root.setEnabled(visible);play=null;if(!visible){near=latched=pending=false;return}
  sky=mood.sky;const night=sky==='night',d=Math.hypot(p[0]-origin[0],p[1]-origin[1]);
  if(d>2.10){latched=false;pending=false}near=!night&&!reduced&&(d<1.55||latched&&d<=2.10);
  if(near&&!latched){latched=true;visits++;pending=true}
  if(pending&&near&&audio.windChime()){pending=false;events++}
  const speed=night?.26:1;clock+=dt*speed;gust=night?.12:.35+.65*Math.pow(.5+.5*Math.sin(clock*1.7),2);
  const a=clock*.83,tx=origin[0]+.63*Math.cos(a),tz=origin[1]+.30*Math.sin(a),ty=night?.66:.88+.15*Math.sin(clock*2.1);
  const prev=spirit.position;travel+=Math.hypot(tx-prev.x,tz-prev.z);spirit.position.set(tx,reduced?.83:ty,tz);
  spirit.rotation.y=Math.atan2(-.63*Math.sin(a),.30*Math.cos(a));spirit.rotation.z=reduced?0:.12*Math.sin(clock*2.1);
  for(const {wing,side} of wings)wing.rotation.z=reduced?0:side*(.21+.33*Math.sin(clock*6));
  tail.rotation.y=reduced?0:.45*Math.sin(clock*4.2);tail.rotation.x=reduced?0:.12*Math.cos(clock*4.2);
  bell.rotation.z=reduced?0:gust*.21*Math.sin(clock*4.0);bell.rotation.x=reduced?0:gust*.09*Math.sin(clock*2.9);
  for(const g of grass){const wave=gust*(.55+.45*Math.sin(clock*3.1-(g.x-12)*3.0-(g.z+16)*1.8));g.n.rotation.z=reduced?0:-.35*wave;g.n.rotation.x=reduced?0:.12*wave}
  for(let i=0;i<ribbons.length;i++)ribbons[i].rotation.z=reduced?0:-.18+.34*gust*Math.sin(clock*5-i*.75);
  if(near&&!moving){const q=[tx,tz];if(windWorld.onWind(...q))play=q}
 }
 reset();return {reset,update,get play(){return play},get visible(){return visible},inspect(){return {visible,near,latched,visits,events,pending,sky,clock,gust,play:play&&[...play],position:spirit.position.asArray(),heading:spirit.rotation.y,tail:tail.rotation.y,wings:wings.map(w=>w.wing.rotation.z),bell:bell.rotation.asArray(),grass:grass.map(g=>({p:[g.x,g.z],bend:g.n.rotation.z})),travel,meshCount:meshes.length,triangles:meshes.reduce((a,m)=>a+m.getTotalIndices()/3,0),reduced}}}
}


// LIVING SOUL IV: Mengmeng. Closed rounded five-point body, fixed geometry, no gameplay collision.
function createDreamSoul(B,scene,reduced){
 const root=new B.TransformNode('DREAM_SOUL_ROOT',scene),star=new B.TransformNode('DREAM_SOUL_MENGMENG',scene),V=B.Vector3,meshes=[],tau=2*Math.PI,origin=[11.35,10.25];star.parent=root;
 function mat(n,c,e=.10){const m=new B.StandardMaterial('DREAM_SOUL_MAT_'+n,scene);m.diffuseColor=new B.Color3(...c);m.emissiveColor=new B.Color3(...c.map(v=>v*e));m.specularColor.set(.09,.08,.07);m.specularPower=24;return m}
 const gold=mat('warm star',[1,.79,.39],.20),cream=mat('moon ivory',[1,.96,.79],.16),purple=mat('lilac',[.68,.55,.93],.18),rose=mat('blush',[.99,.53,.53]),ink=mat('face',[.16,.12,.26],.02);
 function add(m,p,s,ma,parent=star){m.parent=parent;m.position.set(...p);if(s)m.scaling.set(...s);m.material=ma;m.isPickable=false;meshes.push(m);return m}
 function ball(n,p,s,ma,parent=star,seg=7){return add(B.MeshBuilder.CreateSphere('DREAM_SOUL_'+n,{diameter:1,segments:seg},scene),p,s,ma,parent)}
 function tube(n,pts,r,ma,parent=star){return add(B.MeshBuilder.CreateTube('DREAM_SOUL_'+n,{path:pts.map(p=>new V(...p)),radius:r,tessellation:6,cap:B.Mesh.CAP_ALL},scene),[0,0,0],null,ma,parent)}
 const vertices=[0,0,.215],uv=[.5,1],indices=[],normals=[],n=40,rings=11;
 for(let j=1;j<=rings;j++){const phi=Math.PI*j/(rings+1),rad=Math.sin(phi);for(let k=0;k<n;k++){const a=tau*k/n,r=.39+.115*Math.cos(5*(a-Math.PI/2));vertices.push(r*rad*Math.cos(a),r*rad*Math.sin(a),.215*Math.cos(phi));uv.push(k/n,1-j/(rings+1))}}
 const end=vertices.length/3;vertices.push(0,0,-.215);uv.push(.5,0);
 for(let k=0;k<n;k++){const l=(k+1)%n;indices.push(0,1+k,1+l);for(let j=0;j<rings-1;j++){const a=1+j*n+k,b=1+j*n+l,c=a+n,d=b+n;indices.push(a,c,b,b,c,d)}indices.push(end,1+(rings-1)*n+l,1+(rings-1)*n+k)}
 B.VertexData.ComputeNormals(vertices,indices,normals);let dot=0;for(let i=0;i<vertices.length;i++)dot+=vertices[i]*normals[i];
 if(dot<0){for(let i=0;i<indices.length;i+=3){const a=indices[i+1];indices[i+1]=indices[i+2];indices[i+2]=a}B.VertexData.ComputeNormals(vertices,indices,normals)}
 const body=new B.Mesh('DREAM_SOUL_star_body',scene),vd=new B.VertexData();vd.positions=vertices;vd.indices=indices;vd.normals=normals;vd.uvs=uv;vd.applyToMesh(body);add(body,[0,0,0],null,gold);
 for(const side of [-1,1]){ball('eye'+side,[side*.112,.045,.201],[.071,.108,.043],ink,star,8);ball('glint'+side,[side*.112-.012,.073,.222],[.025,.027,.012],cream,star,5);ball('cheek'+side,[side*.195,-.058,.180],[.090,.042,.030],rose,star,6)}
 tube('smile',[[-.046,-.051,.210],[0,-.068,.219],[.046,-.051,.210]],.011,ink);
 const crown=ball('nightcap',[.055,.37,-.016],[.24,.17,.19],purple,star,9);crown.rotation.z=-.35;ball('cap tassel',[.17,.44,-.04],[.12,.12,.12],cream,star,6);
 const scarf=new B.TransformNode('DREAM_SOUL_SCARF',scene);scarf.parent=star;scarf.position.set(.04,-.21,-.115);tube('scarf fold',[[0,0,0],[.14,-.055,-.05],[.30,-.12,-.10],[.37,-.21,-.13]],.052,purple,scarf);ball('scarf tip',[.37,-.21,-.13],[.115,.12,.095],cream,scarf,6);
 ball('moonstone',[origin[0],.11,origin[1]],[.58,.19,.49],purple,root,9);ball('moonstone inlay',[origin[0],.204,origin[1]],[.22,.027,.22],cream,root,6);
 let visible=false,near=false,clock=0,travel=0,nightLatched=false,nightHold=0,nightCues=0,wishCues=0,wishSeen=0,pendingWish=0,gaze=null,sky='day',wishMix=0;
 function reset(){visible=near=nightLatched=false;clock=travel=nightHold=nightCues=wishCues=wishSeen=pendingWish=wishMix=0;gaze=null;sky='day';star.position.set(origin[0],.93,origin[1]);root.setEnabled(false);star.rotation.set(0,0,0);scarf.rotation.set(0,0,0)}
 function update(dt,p,moving,mood,busy,audio,enabled){
 const d=dreamWorld.inspect(),night=mood.sky==='night',dist=Math.hypot(p[0]-origin[0],p[1]-origin[1]);visible=enabled&&!busy&&dreamWorld.onDream(...p);root.setEnabled(visible);gaze=null;sky=mood.sky;
 if(d.wishes!==wishSeen){wishSeen=d.wishes;pendingWish=visible&&d.lanternActive?d.wishes:0}
 if(!visible){near=nightLatched=false;nightHold=wishMix=0;pendingWish=0;return}
 near=dist<1.85;if(!night||dist>2.35){nightLatched=false;nightHold=0}
 if(night&&near&&!moving&&!nightLatched&&!d.lanternActive){nightHold+=dt;if(nightHold>=1.1&&audio.dreamStar(false)){nightLatched=true;nightCues++}}else if(!nightLatched)nightHold=0;
 if(!d.lanternActive)pendingWish=0;if(pendingWish&&d.lanternTime>=1.55&&dist<2.6&&audio.dreamStar(true)){pendingWish=0;wishCues++}
 wishMix+=(Number(d.lanternActive)-wishMix)*(reduced?1:1-Math.exp(-3.5*dt));if(wishMix<.001)wishMix=0;
 if(!reduced)clock+=dt*(night?.72:1);const a=clock*.79,px=origin[0]+.31*Math.cos(a),pz=origin[1]+.23*Math.sin(a),py=.93+.095*Math.sin(clock*1.9)+.29*wishMix;
 travel+=Math.hypot(px-star.position.x,pz-star.position.z);star.position.set(px,reduced?.96:py,pz);star.rotation.y=reduced?.35:.35+.55*Math.sin(a);star.rotation.z=reduced?0:.10*Math.sin(clock*1.8);scarf.rotation.x=reduced?0:.23*Math.sin(clock*3.2);
 gold.emissiveColor.set(.15+.19*(night?1:0)+.14*wishMix,.09+.13*(night?1:0)+.07*wishMix,.025+.045*wishMix);
 if(!moving&&near&&(night||d.lanternActive))gaze=d.lanternActive?[d.lantern[0],d.lantern[2]]:[px,pz];
 }
 reset();return {reset,update,get gaze(){return gaze},get visible(){return visible},inspect(){return {visible,near,sky,clock,travel,position:star.position.asArray(),rotation:star.rotation.asArray(),scarf:scarf.rotation.asArray(),wishMix,nightCues,wishCues,nightLatched,gaze:gaze&&[...gaze],meshCount:meshes.length,triangles:meshes.reduce((a,m)=>a+m.getTotalIndices()/3,0),reduced}}}
}


// LIVING SOUL V: Xianxian. Original crane, local rigid articulated feather groups.
// No new gameplay collision, rewards or map geometry. The cloud banks are visual only.
function createHorizonSoul(B,scene,reduced){
 const root=new B.TransformNode('HORIZON_SOUL_ROOT',scene),bird=new B.TransformNode('HORIZON_SOUL_CRANE',scene),V=B.Vector3,meshes=[],wings=[],legs=[],banks=[],origin=[3.15,10.05],tau=2*Math.PI;bird.parent=root;
 function mat(n,c,e=.07){const m=new B.StandardMaterial('HORIZON_SOUL_MAT_'+n,scene);m.diffuseColor=new B.Color3(...c);m.emissiveColor=new B.Color3(...c.map(v=>v*e));m.specularColor.set(.08,.08,.08);m.specularPower=26;return m}
 const white=mat('ivory feather',[.96,.93,.82],.12),shade=mat('cool feather',[.78,.84,.86],.10),ink=mat('ink feather',[.13,.18,.25],.045),gold=mat('beak and feet',[.82,.60,.25]),red=mat('vermilion crown',[.88,.23,.24],.10),eye=mat('eyes',[.10,.09,.12]),mist=mat('cloud pearl',[.83,.90,.96],.17),mistFar=mat('cloud mist',[.71,.82,.93],.13);
 function add(m,p,s,ma,parent=bird){m.parent=parent;m.position.set(...p);if(s)m.scaling.set(...s);m.material=ma;m.isPickable=false;meshes.push(m);return m}
 function ball(n,p,s,ma,parent=bird,seg=8){return add(B.MeshBuilder.CreateSphere('HORIZON_SOUL_'+n,{diameter:1,segments:seg},scene),p,s,ma,parent)}
 function tube(n,pts,r,ma,parent=bird){return add(B.MeshBuilder.CreateTube('HORIZON_SOUL_'+n,{path:pts.map(p=>new V(...p)),radius:r,tessellation:7,cap:B.Mesh.CAP_ALL},scene),[0,0,0],null,ma,parent)}
 // Closed tapered loft, cross section follows the centerline. Endpoint poles are single vertices.
 // Each row [x,y,z,rx,ry] uses a local tangent; positive normal dot is enforced.
 function loft(n,rows,ma,parent=bird,segments=12){
  const p=[],idx=[],uv=[],norm=[];p.push(...rows[0].slice(0,3));uv.push(.5,0);
  for(let j=1;j<rows.length-1;j++){const q=rows[j],t=new V(...rows[j+1].slice(0,3)).subtract(new V(...rows[j-1].slice(0,3))).normalize(),ref=Math.abs(t.x)>.88?B.Axis.Y:B.Axis.X,a=V.Cross(t,ref).normalize(),b=V.Cross(t,a).normalize();for(let k=0;k<segments;k++){const th=tau*k/segments,v=new V(...q.slice(0,3)).add(a.scale(q[3]*Math.cos(th))).add(b.scale(q[4]*Math.sin(th)));p.push(...v.asArray());uv.push(k/segments,j/(rows.length-1))}}
  const end=p.length/3,last=rows.length-3;p.push(...rows.at(-1).slice(0,3));uv.push(.5,1);
  for(let k=0;k<segments;k++){const l=(k+1)%segments;idx.push(0,1+k,1+l);for(let j=0;j<last;j++){const a=1+j*segments+k,b=1+j*segments+l,c=a+segments,d=b+segments;idx.push(a,c,b,b,c,d)}idx.push(end,1+last*segments+l,1+last*segments+k)}
  // Babylon's left-handed ComputeNormals convention: outward radial normals.
  B.VertexData.ComputeNormals(p,idx,norm);let dot=0;for(let j=1;j<rows.length-1;j++)for(let k=0;k<segments;k++){const i=(1+(j-1)*segments+k)*3;dot+=(p[i]-rows[j][0])*norm[i]+(p[i+1]-rows[j][1])*norm[i+1]+(p[i+2]-rows[j][2])*norm[i+2]}
  if(dot<0){for(let i=0;i<idx.length;i+=3){const a=idx[i+1];idx[i+1]=idx[i+2];idx[i+2]=a}B.VertexData.ComputeNormals(p,idx,norm)}
  const m=new B.Mesh('HORIZON_SOUL_'+n,scene),d=new B.VertexData();d.positions=p;d.indices=idx;d.normals=norm;d.uvs=uv;d.applyToMesh(m);return add(m,[0,0,0],null,ma,parent)
 }
 ball('body',[0,.70,-.035],[.48,.47,.79],white,bird,12);
 // Gentle S neck and continuous head profile, joined into the body at the lower breast.
 const neck=new B.TransformNode('HORIZON_SOUL_NECK',scene);neck.parent=bird;neck.position.set(0,.76,.19);
 loft('neck',[[0,-.14,-.04,0,0],[0,-.07,.015,.145,.12],[0,.02,.09,.12,.106],[0,.13,.11,.088,.083],[0,.25,.075,.070,.067],[0,.35,.02,.064,.065],[0,.46,.055,.086,.090],[0,.52,.12,.105,.106],[0,.56,.18,.091,.095],[0,.57,.25,0,0]],white,neck,16);
 ball('head',[0,.52,.13],[.25,.24,.29],white,neck,10);
 ball('crown',[0,.621,.12],[.17,.065,.18],red,neck,8);
 for(const side of [-1,1]){ball('eye'+side,[side*.111,.548,.19],[.043,.049,.047],eye,neck,6);ball('glint'+side,[side*.132,.559,.201],[.014,.015,.014],white,neck,4)}
 loft('beak',[[0,.505,.24,0,0],[0,.505,.26,.045,.054],[0,.494,.36,.029,.036],[0,.482,.49,0,0]],gold,neck,10);
 // Black tail quills and two independently articulated wings; intentional feather overlaps.
 for(let i=0;i<3;i++){const q=ball('tail'+i,[(i-1)*.085,.73,-.39],[.13,.095,.35],ink,bird,7);q.rotation.y=(i-1)*.20}
 for(const side of [-1,1]){
  const wing=new B.TransformNode('HORIZON_SOUL_WING_'+side,scene);wing.parent=bird;wing.position.set(side*.18,.79,-.05);
  loft('wing'+side,[[0,0,0,0,0],[side*.09,.015,0,.115,.235],[side*.24,.023,-.04,.09,.26],[side*.41,.008,-.10,.068,.20],[side*.58,-.015,-.15,.035,.115],[side*.67,-.03,-.23,0,0]],white,wing,14);
  for(let j=0;j<4;j++){const q=ball('primary'+side+'_'+j,[side*(.33+j*.085),-.025,-.20-j*.028],[.15,.068,.36-j*.025],j>=1?ink:shade,wing,7);q.rotation.y=side*(.32+j*.08)}
  wings.push({wing,side});
  const leg=new B.TransformNode('HORIZON_SOUL_LEG_'+side,scene);leg.parent=bird;leg.position.set(side*.115,.53,.015);
  tube('leg'+side,[[0,0,0],[0,-.24,-.045],[0,-.49,.005]],.024,gold,leg);
  ball('foot'+side,[0,-.505,.075],[.12,.05,.20],gold,leg,7);
  for(let j=-1;j<=1;j++)tube('toe'+side+'_'+j,[[0,-.505,.08],[j*.043,-.505,.19]],.014,gold,leg);
  legs.push({leg,side});
 }
 // Three soft cloud banks, different altitude, drift direction and speed, all below deck height.
 for(const [i,x,y,z,s] of [[0,4.75,-1.35,10.55,1],[1,-4.65,-1.84,11.7,1.12],[2,1.1,-2.65,15.5,1.30]]){
  const parts=[];for(let j=0;j<5;j++){const m=B.MeshBuilder.CreateSphere('HORIZON_SOUL_BANK_PART',{diameter:1,segments:7},scene);m.position.set((j-2)*.48*s,.12*Math.sin(j*1.6),.16*Math.cos(j*2.2));m.scaling.set((1.35+.15*(j%2))*s,.63*s,(.85+.10*(j%3))*s);m.computeWorldMatrix(true);parts.push(m)}
  const m=B.Mesh.MergeMeshes(parts,true,true,undefined,false,false);if(!m)throw Error('horizon soul cloud merge');m.name='HORIZON_SOUL_BANK_'+i;add(m,[x,y,z],null,i===2?mistFar:mist,root);banks.push({m,x,y,z,i});
 }
 let visible=false,clock=0,mode='rest',flight=0,travel=0,gaze=null,quietCues=0,quietLatch=false,quietHold=0,sky='day',open=0;
 const smooth=q=>{q=Math.max(0,Math.min(1,q));return q*q*(3-2*q)};
 function pose(t){const k=t%16,q=Math.max(0,Math.min(1,(k-4.8)/8.4)),u=smooth(q),a=tau*u,air=Math.sin(Math.PI*u),h=1.38*air;
  mode=k<4.8?'rest':k<6.5?'takeoff':k<11.5?'circle':k<13.2?'landing':'rest';
  flight=h;open=reduced?0:smooth(q/.16)*smooth((1-q)/.16);if(mode==='rest')open=reduced?0:.10*Math.max(0,Math.sin(k*1.2));
  const x=origin[0]+.68*(1-Math.cos(a)),z=origin[1]+.59*Math.sin(a);travel+=Math.hypot(x-bird.position.x,z-bird.position.z);bird.position.set(x,.015+h,z);
  const yaw=Math.atan2(.68*Math.sin(a),.59*Math.cos(a));bird.rotation.y=.55+Math.atan2(Math.sin(yaw-.55),Math.cos(yaw-.55))*open;bird.rotation.z=.12*Math.sin(a)*open;
  neck.rotation.x=reduced?0:.09*Math.sin(t*1.6)-.15*open;
  for(const {wing,side} of wings){wing.rotation.y=side*(1-open)*.92;wing.rotation.z=side*(-.52*(1-open)+open*(.12+.31*Math.sin(t*5.6)));wing.rotation.x=.08*open}
  for(const {leg} of legs)leg.rotation.x=-open*1.08;
  for(const b of banks){const v=reduced?0:t*(.15+b.i*.055);b.m.position.set(b.x+(reduced?0:.57*Math.sin(v+b.i*1.8)),b.y+(reduced?0:.13*Math.sin(v*.67+b.i)),b.z+(reduced?0:.33*Math.cos(v+b.i*.8)))}
 }
 function reset(){visible=false;clock=flight=travel=quietCues=quietHold=open=0;quietLatch=false;gaze=null;sky='day';bird.position.set(origin[0],.015,origin[1]);pose(0);root.setEnabled(false)}
 function update(dt,p,moving,mood,busy,audio,enabled){
  visible=enabled&&!busy&&horizonWorld.onIsland(...p);root.setEnabled(visible);gaze=null;sky=mood.sky;
  if(!visible){quietLatch=false;quietHold=0;return}
  if(!reduced)clock+=dt*(sky==='night'?.78:1);pose(clock);
  const quiet=horizonWorld.quiet&&!moving;if(!quiet){quietLatch=false;quietHold=0}else{quietHold+=dt;if(!quietLatch&&quietHold>1.5&&audio.craneBreeze()){quietLatch=true;quietCues++}gaze=[bird.position.x,bird.position.z]}
 }
 reset();return {reset,update,get visible(){return visible},get gaze(){return gaze},inspect(){return {visible,clock,mode,flight,open,travel,position:bird.position.asArray(),rotation:bird.rotation.asArray(),neck:neck.rotation.asArray(),wings:wings.map(w=>w.wing.rotation.asArray()),legs:legs.map(l=>l.leg.rotation.asArray()),clouds:banks.map(b=>b.m.position.asArray()),quietCues,quietLatch,gaze:gaze&&[...gaze],meshCount:meshes.length,triangles:meshes.reduce((a,m)=>a+m.getTotalIndices()/3,0),reduced}}}
}

const horizonSoul=createHorizonSoul(BABYLON,scene,matchMedia('(prefers-reduced-motion: reduce)').matches);
const dreamSoul=createDreamSoul(BABYLON,scene,matchMedia('(prefers-reduced-motion: reduce)').matches);
const windSoul=createWindSoul(BABYLON,scene,matchMedia('(prefers-reduced-motion: reduce)').matches);
const bloomSoul=createBloomSoul(BABYLON,scene,matchMedia('(prefers-reduced-motion: reduce)').matches);
const flowSoul=createFlowSoul(BABYLON,scene,matchMedia('(prefers-reduced-motion: reduce)').matches);

function chime(final=false){islandAudio.chime(final)}


// Focus is a reversible camera overlay. Manual zoom/pan/angle remain authoritative.
const focusTargets=[
 {id:'pond',title:'夜荷静影 · 锦鲤逐波',region:'flow',p:[14.55,.17,-2],radius:1.18},
 {id:'flowPavilion',title:'流水小亭',region:'flow',p:[10.7,.94,-.3],radius:.95},
 {id:'dandelion',title:'风铃蒲公英',region:'bloom',p:[1.62,.80,-11.35],radius:.47},
 {id:'rabbit',title:'团团的小窝',region:'bloom',p:[-.83,.48,-11.85],radius:.70},
 {id:'horizonPavilion',title:'云梦台 · 此心安处',region:'horizon',p:[0,2.03,12.22],radius:1.55},
 {id:'windBell',title:'岚岚 · 御风而舞',region:'wind',p:[12.99,.78,-15.25],radius:.72},
 {id:'dreamStar',title:'梦梦 · 星梦有约',region:'dream',p:[11.35,.93,10.25],radius:.85},
 {id:'craneView',title:'仙仙 · 云海听禅',region:'horizon',p:[3.48,1.15,10.05],radius:1.05}
];
let focusTarget=null,focusWeight=0,focusPoint=[0,0,0],focusHits=0,focusLast=null;
function focusRegion(){return flowWorld.onFlow(...pos)?'flow':bloomWorld.onBloom(...pos)?'bloom':windWorld.onWind(...pos)&&windSoul.visible?'wind':dreamWorld.onDream(...pos)&&dreamSoul.visible?'dream':horizonWorld.onIsland(...pos)?'horizon':null}
function cancelFocus(immediate=false){focusTarget=null;if(immediate)focusWeight=0}
function scenicTap(p){
 if(menuOpen||Math.hypot(...vel)>.12||Math.hypot(...stick)>.12||windWorld.active||flowWorld.active)return false;
 const region=focusRegion(),w=engine.getRenderWidth(),h=engine.getRenderHeight(),viewport=camera.viewport.toGlobal(w,h),tr=camera.getTransformationMatrix();
 let best=null,score=Infinity;for(const q of focusTargets){if(q.region!==region||q.id==='craneView'&&!horizonSoul.visible)continue;const v=BABYLON.Vector3.Project(new BABYLON.Vector3(...q.p),BABYLON.Matrix.Identity(),tr,viewport),x=v.x/w*canvas.clientWidth,y=v.y/h*canvas.clientHeight,r=Math.max(13,q.radius*canvas.clientHeight/(camera.orthoTop-camera.orthoBottom));if(v.z<0||v.z>1)continue;const d=Math.hypot(p[0]-x,p[1]-y);if(d<=r&&d<score){best=q;score=d}}
 if(ayun.hit(p,camera,canvas,score))return false;if(focusTarget){cancelFocus();return true}if(!best)return false;
 focusTarget=best;focusPoint=[...best.p];focusLast=best.id;focusHits++;notify(best.title);return true;
}
function focusView(dt,base,hh,asp){
 if(focusTarget&&(menuOpen||moving||Math.hypot(...stick)>.12||keys.size||windWorld.active||flowWorld.active||(focusRegion()!==focusTarget.region||focusTarget.id==='craneView'&&!horizonSoul.visible)))cancelFocus();
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 focusWeight+=(Number(!!focusTarget)-focusWeight)*(reduced?1:1-Math.exp(-9*dt));if(focusWeight<.001)focusWeight=0;if(focusWeight>.999)focusWeight=1;
 const v=base.map((x,i)=>x+(focusPoint[i]-x)*focusWeight);
 const targetHalf=Math.max(6.65,6.45/asp)/2.4;return {v,hh:hh+(Math.min(hh,targetHalf)-hh)*focusWeight}
}

function notify(t){$('toast').textContent=t;$('toast').classList.add('show');clearTimeout(notify.timer);notify.timer=setTimeout(()=>$('toast').classList.remove('show'),1600)}function hud(){let n=got.filter(Boolean).length;[...$('orbs').children].forEach((e,i)=>e.classList.toggle('on',i<n));$('goal').textContent=done?'小岛已点亮':n===3?'回到亭前！':`灵珠 ${n} / 3`;if(n===3&&!done)$('hint').textContent='灵珠齐了！回到亭子前的小路';else $('hint').textContent='左侧摇杆移动 · 单指旋转 · 双指平移/缩放'}function reset(){rig.reset();garden.clear();atmosphere.clearRest();islandAudio.reset();ayun.reset();bloomWorld.reset();bloomSoul.reset();flowSoul.reset();windSoul.reset();dreamSoul.reset();horizonSoul.reset();windWorld.reset();flowWorld.reset();dreamWorld.reset();horizonWorld.reset();cancelFocus(true);focusHits=0;focusLast=null;distanceStep=0;pos=[0,2.45];yaw=.2;got=[false,false,false];done=false;releaseInput();follow=[0,0];viewPan=[0,0,0];targetViewPan=[0,0,0];setViewMode('orbit');$('banner').style.display='none';hud()}
function walkable(x,z){if(horizonWorld.onIsland(x,z)||horizonWorld.onStar(x,z)||horizonWorld.onHome(x,z)||dreamWorld.onDream(x,z)||dreamWorld.onBridge(x,z)||flowWorld.onFlow(x,z)||windWorld.onWind(x,z)||bloomWorld.onBloom(x,z)||bloomWorld.onBridge(x,z))return true;if((x/5.02)**2+(z/3.94)**2>1)return false;if(x>-3.36&&x<-.24&&z>-3.45&&z<-.79)return false;for(const [a,b,r] of [[2.45,-2.15,.48],[-4,-.45,.35]])if(Math.hypot(x-a,z-b)<r)return false;if(((x-3.25)/1.28)**2+((z-1.6)/.95)**2<1)return false;return true}
function update(dt){angle+=(targetAngle-angle)*smooth(14,dt);pitch+=(targetPitch-pitch)*smooth(14,dt);zoom+=(targetZoom-zoom)*smooth(14,dt);for(let i=0;i<3;i++){viewPan[i]+=(targetViewPan[i]-viewPan[i])*smooth(14,dt);if(Math.abs(viewPan[i]-targetViewPan[i])<.0001)viewPan[i]=targetViewPan[i]}let dx=(keys.has('right')?1:0)-(keys.has('left')?1:0),dz=(keys.has('down')?1:0)-(keys.has('up')?1:0);if(!dx&&!dz){[dx,dz]=stick;}let mag=Math.hypot(dx,dz);if(mag>1){dx/=mag;dz/=mag;mag=1;}if(done){dx=dz=mag=0;vel=[0,0];}let x=dx*Math.cos(angle)+dz*Math.sin(angle),z=-dx*Math.sin(angle)+dz*Math.cos(angle);if(flowWorld.advance(dt,pos,x,ayun)||windWorld.advance(dt,pos,z,ayun)){vel=[0,0];distanceStep=0;stepDT=dt;moving=false;return}const before=[...pos];for(let t=dt;t>1e-8;){let h=Math.min(t,1/120);t-=h;let k=smooth(mag?22:35,h);vel[0]+=(x*speed-vel[0])*k;vel[1]+=(z*speed-vel[1])*k;if(!mag&&Math.hypot(...vel)<.035)vel=[0,0];if(walkable(pos[0]+vel[0]*h,pos[1]))pos[0]+=vel[0]*h;else vel[0]=0;if(walkable(pos[0],pos[1]+vel[1]*h))pos[1]+=vel[1]*h;else vel[1]=0;}distanceStep=Math.hypot(pos[0]-before[0],pos[1]-before[1]);stepDT=dt;moving=!done&&distanceStep>.0005;if(mag){let aim=Math.atan2(x,z);let diff=Math.atan2(Math.sin(aim-yaw),Math.cos(aim-yaw));yaw+=clamp(diff,-16*dt,16*dt);}const fx=cameraMode==='follow'?clamp(pos[0]*.24,-1.05,1.05):0,fz=cameraMode==='follow'?clamp((pos[1]-2.45)*.24,-1.05,1.05):0;follow[0]+=(fx-follow[0])*smooth(5,dt);follow[1]+=(fz-follow[1])*smooth(5,dt);if(cameraMode==='fixed'&&Math.hypot(...follow)<.0001)follow=[0,0];if(!done){for(let i=0;i<3;i++)if(!got[i]&&Math.hypot(pos[0]-stars[i][0],pos[1]-stars[i][1])<.58){got[i]=true;chime();notify('灵珠 +1');hud()}if(got.every(Boolean)&&Math.hypot(pos[0]-home[0],pos[1]-home[1])<.65){done=true;releaseInput();chime(true);hud();$('banner').style.display='block'}}}

function render(){bloomWorld.update(clock,stepDT,pos);flowWorld.update(clock,stepDT,pos,sun.intensity);dreamWorld.update(clock,stepDT,pos,sun.intensity,islandLife.enabled);horizonWorld.update(clock,stepDT,pos,moving,sun.intensity,angle,ayun.inspect(),islandAudio);resizeHD();let w=engine.getRenderWidth(),h=engine.getRenderHeight(),asp=w/h,hh=Math.max(6.65,6.45/asp)/zoom;const horizontal=orbitRadius*Math.cos(pitch),baseFocusX=(windWorld.focus*(1-flowWorld.mix)+12.4*flowWorld.mix)*(1-dreamWorld.mix)+12.4*dreamWorld.mix,baseFocusZ=(bloomWorld.focus*(1-flowWorld.mix)-2.2*flowWorld.mix)*(1-dreamWorld.mix)+10.5*dreamWorld.mix,focusX=horizonWorld.mix>0?horizonWorld.focusX:baseFocusX,focusZ=horizonWorld.mix>0?horizonWorld.focusZ:baseFocusZ;const fv=focusView(stepDT,[follow[0]+focusX+viewPan[0],-.85+viewPan[1],follow[1]+focusZ+viewPan[2]],hh,asp);hh=fv.hh;const [vx,vy,vz]=fv.v;camera.position.set(Math.sin(angle)*horizontal+vx,vy+orbitRadius*Math.sin(pitch),Math.cos(angle)*horizontal+vz);camera.setTarget(new BABYLON.Vector3(vx,vy,vz));camera.orthoLeft=-hh*asp;camera.orthoRight=hh*asp;camera.orthoTop=hh;camera.orthoBottom=-hh;player.position.set(pos[0],(rig.mode==='A'?.045+(moving?Math.abs(Math.sin(clock*12))*.075:Math.sin(clock*2)*.012):.045)+windWorld.height+flowWorld.height+horizonWorld.surface(...pos),pos[1]);player.rotation.y=yaw;rig.pose(stepDT,distanceStep,clock,moving&&!done,Math.abs(pos[0])<1.85&&pos[1]>9.20&&pos[1]<13.90?horizonWorld.surface:null);for(let i=0;i<3;i++){const t=starPivots[i];t.setEnabled(!got[i]);t.position.set(stars[i][0],.05+Math.sin(clock*2.5+i)*.10,stars[i][1]);t.rotation.y=clock*1.7;}ring.setEnabled(got.every(Boolean)&&!done);atmosphere.update(stepDT,pos,moving,done);bloomWorld.balanceSurface(sun.intensity);islandLife.update(clock);garden.update(clock,stepDT,pos,distanceStep,moving&&!done);const mood=atmosphere.inspect();windWorld.update(clock,stepDT,pos,player.position.y,ayun.inspect(),done,sun.intensity);flowWorld.hud(pos,ayun.inspect(),done,windWorld.active);dreamWorld.hud(pos,done);horizonWorld.hud(pos);islandAudio.update(stepDT,pos,angle,distanceStep,moving&&!done,mood.sky,mood.quiet,mood.auto?mood.skyBlend:null);bloomSoul.update(clock,stepDT,pos,moving,mood.sky,windWorld.active||flowWorld.active,islandAudio,islandLife.enabled);flowSoul.update(clock,stepDT,pos,moving,mood,windWorld.active||flowWorld.active,islandAudio,islandLife.enabled);windSoul.update(stepDT,pos,moving,mood,windWorld.active||flowWorld.active,islandAudio,islandLife.enabled);dreamSoul.update(stepDT,pos,moving,mood,windWorld.active||flowWorld.active,islandAudio,islandLife.enabled);horizonSoul.update(stepDT,pos,moving,mood,windWorld.active||flowWorld.active,islandAudio,islandLife.enabled);if(!windWorld.gliding&&!flowWorld.active)ayun.update(clock,stepDT,pos,yaw,moving&&!done,mood.quiet||horizonWorld.quiet,mood.sky,done,angle,bloomSoul.play||flowSoul.play||windSoul.play,dreamSoul.gaze||horizonSoul.gaze);let start=performance.now();scene.render();lastFrameMS=performance.now()-start;renderedFrames++;}
function frame(t){if(prev){rafSamples.push(t-prev);if(rafSamples.length>120)rafSamples.shift();}let dt=prev?Math.min(.10,(t-prev)/1000):0;prev=t;clock+=dt;update(dt);render();raf=requestAnimationFrame(frame)}const km={ArrowUp:'up',w:'up',W:'up',ArrowDown:'down',s:'down',S:'down',ArrowLeft:'left',a:'left',A:'left',ArrowRight:'right',d:'right',D:'right'};addEventListener('keydown',e=>{if(km[e.key]&&!menuOpen){e.preventDefault();keys.add(km[e.key])}});addEventListener('keyup',e=>{if(km[e.key])keys.delete(km[e.key])});function stickVisual(x=0,z=0){$('knob').style.transform=`translate(${x}px,${z}px)`;}function clearStick(){const id=stickId,owner=stickOwner;stickId=null;stickOwner=null;stickOrigin=null;stick=[0,0];stickVisual();const pad=$('pad');pad.classList.remove('engaged');pad.style.left='';pad.style.top='';pad.style.bottom='';if(id!==null&&owner?.hasPointerCapture(id))owner.releasePointerCapture(id);}function releaseInput(){cancelFocus(true);keys.clear();tapStarts.clear();clearStick();vel=[0,0];const ids=[...viewPointers.keys()];viewPointers.clear();rightPanPointers.clear();multiViewGesture=false;pinchDistance=0;for(const id of ids)if(canvas.hasPointerCapture(id))canvas.releasePointerCapture(id);}addEventListener('blur',releaseInput);addEventListener('celestia-layout-change',releaseInput);document.addEventListener('visibilitychange',()=>{if(document.hidden){releaseInput();prev=0;}});const pad=$('pad');
function setJoystick(mode){clearStick();joystickMode=mode;$('stage').dataset.joystick=mode;$('joystickMode').textContent=mode==='floating'?'跟手':'固定';$('joystickMode').setAttribute('aria-pressed',String(mode==='fixed'))}
function showMenu(open){if(open)releaseInput();menuOpen=open;$('settingsMenu').hidden=!open;$('menuOpen').setAttribute('aria-expanded',String(open));if(!open){$('advancedSettings').hidden=true;$('advancedToggle').setAttribute('aria-expanded','false')}}
$('menuOpen').onclick=()=>showMenu(true);$('menuClose').onclick=()=>showMenu(false);$('settingsMenu').addEventListener('click',e=>{if(e.target===$('settingsMenu'))showMenu(false)});$('advancedToggle').onclick=()=>{const a=$('advancedSettings');a.hidden=!a.hidden;$('advancedToggle').setAttribute('aria-expanded',String(!a.hidden))};$('joystickMode').onclick=()=>setJoystick(joystickMode==='floating'?'fixed':'floating');addEventListener('keydown',e=>{if(e.key==='Escape'&&menuOpen){e.preventDefault();showMenu(false)}});setJoystick('floating');
function moveStick(e){const r=pad.clientWidth*.5-23,p=window.CELESTIA_PLATFORM.point(e.clientX,e.clientY),center=stickOrigin,dx=(p[0]-center[0])/r,dz=(p[1]-center[1])/r,len=Math.hypot(dx,dz),m=Math.min(1,len),nx=len?dx/len:0,nz=len?dz/len:0;stickVisual(nx*m*r,nz*m*r);let power=m<.12?0:(m-.12)/.88;stick=[nx*power,nz*power]}
function inFloatingZone(p){const w=canvas.clientWidth,h=canvas.clientHeight;return p[0]>=0&&p[0]<Math.min(w*.32,220)&&p[1]>=Math.max(58,h-Math.min(h*.48,200))&&p[1]<=h}
function startStick(e,owner,p){if(stickId!==null||done||menuOpen)return false;e.preventDefault();stickId=e.pointerId;stickOwner=owner;stickOrigin=p;if(joystickMode==='floating'){pad.style.left=(p[0]-pad.offsetWidth/2)+'px';pad.style.top=(p[1]-pad.offsetHeight/2)+'px';pad.style.bottom='auto';pad.classList.add('engaged')}owner.setPointerCapture(stickId);moveStick(e);return true}
pad.addEventListener('pointerdown',e=>{if(joystickMode!=='fixed'||e.button!==0)return;const b=pad.getBoundingClientRect();startStick(e,pad,window.CELESTIA_PLATFORM.point(b.left+b.width/2,b.top+b.height/2))});pad.addEventListener('pointermove',e=>{if(e.pointerId===stickId)moveStick(e)});for(const ev of ['pointerup','pointercancel','lostpointercapture'])pad.addEventListener(ev,e=>{if(e.pointerId===stickId)clearStick()});
function setViewMode(mode){cancelFocus();viewMode=mode;const b=$('panMode');b.textContent=mode==='pan'?'平移':'旋转';b.setAttribute('aria-pressed',String(mode==='pan'));}setViewMode('orbit');$('panMode').onclick=()=>setViewMode(viewMode==='orbit'?'pan':'orbit');$('viewReset').onclick=()=>{cancelFocus();targetAngle=angle+Math.atan2(Math.sin(.52-angle),Math.cos(.52-angle));targetPitch=defaultPitch;targetZoom=1;targetViewPan=[0,0,0];setViewMode('orbit');};$('turnL').onclick=()=>{cancelFocus();targetAngle-=Math.PI/4};$('turnR').onclick=()=>{cancelFocus();targetAngle+=Math.PI/4};$('reset').onclick=()=>{showMenu(false);reset()};$('again').onclick=reset;$('full').onclick=()=>{showMenu(false);void window.CELESTIA_PLATFORM.fullscreen(notify)};function viewDistance(){const [a,b]=viewPointers.values();return a&&b?Math.hypot(a[0]-b[0],a[1]-b[1]):0}
// Camera-plane pan moves both eye and target, never the player. Bounded to 8 world units.
function panView(dx,dy){const scale=(camera.orthoTop-camera.orthoBottom)/Math.max(1,canvas.clientHeight),ca=Math.cos(angle),sa=Math.sin(angle),sp=Math.sin(pitch),cp=Math.cos(pitch);targetViewPan[0]+=scale*(-dx*ca-dy*sa*sp);targetViewPan[1]+=scale*dy*cp;targetViewPan[2]+=scale*(dx*sa-dy*ca*sp);const n=Math.hypot(...targetViewPan);if(n>8)targetViewPan=targetViewPan.map(v=>v*8/n)}
function viewCenter(){const [a,b]=viewPointers.values();return a&&b?[(a[0]+b[0])*.5,(a[1]+b[1])*.5]:null}
canvas.addEventListener('contextmenu',e=>e.preventDefault());
canvas.addEventListener('pointerdown',e=>{if(menuOpen||viewPointers.size>=2||!(e.button===0||e.pointerType==='mouse'&&e.button===2))return;e.preventDefault();const p=window.CELESTIA_PLATFORM.point(e.clientX,e.clientY);if(e.button===0)tapStarts.set(e.pointerId,{p,time:performance.now(),moved:false});if(joystickMode==='floating'&&e.button===0&&inFloatingZone(p)&&!viewPointers.size&&stickId===null&&startStick(e,canvas,p))return;if(!viewPointers.size)multiViewGesture=false;viewPointers.set(e.pointerId,p);if(e.button===2)rightPanPointers.add(e.pointerId);canvas.setPointerCapture(e.pointerId);pinchDistance=viewDistance();if(viewPointers.size===2){multiViewGesture=true;cancelFocus()}});
canvas.addEventListener('pointermove',e=>{const p=window.CELESTIA_PLATFORM.point(e.clientX,e.clientY),tap=tapStarts.get(e.pointerId);if(tap&&Math.hypot(p[0]-tap.p[0],p[1]-tap.p[1])>9){tap.moved=true;cancelFocus()}if(e.pointerId===stickId){moveStick(e);return}const last=viewPointers.get(e.pointerId);if(!last)return;const before=viewCenter();viewPointers.set(e.pointerId,p);if(viewPointers.size===2){const d=viewDistance(),after=viewCenter();if(pinchDistance>8&&d>8)targetZoom=clamp(targetZoom*d/pinchDistance,minZoom,maxZoom);pinchDistance=d;if(before&&after)panView(after[0]-before[0],after[1]-before[1]);return}if(multiViewGesture)return;if(viewMode==='pan'||rightPanPointers.has(e.pointerId)){panView(p[0]-last[0],p[1]-last[1]);return}targetAngle+=(last[0]-p[0])*.008;targetPitch=clamp(targetPitch+(p[1]-last[1])*.006,minPitch,maxPitch)});
for(const ev of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(ev,e=>{const tap=tapStarts.get(e.pointerId);tapStarts.delete(e.pointerId);if(ev==='pointerup'&&tap&&!tap.moved&&!multiViewGesture&&performance.now()-tap.time<650){if(!scenicTap(tap.p)&&ayun.hit(tap.p,camera,canvas)&&ayun.pet())islandAudio.pet()}if(e.pointerId===stickId)clearStick();rightPanPointers.delete(e.pointerId);if(viewPointers.delete(e.pointerId))pinchDistance=viewDistance();if(!viewPointers.size)multiViewGesture=false});
canvas.addEventListener('wheel',e=>{e.preventDefault();cancelFocus();const d=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?canvas.clientHeight:1);targetZoom=clamp(targetZoom*Math.exp(-clamp(d,-600,600)*.0015),minZoom,maxZoom)},{passive:false});

$('cameraMode').onclick=()=>{cameraMode=cameraMode==='fixed'?'follow':'fixed';$('cameraMode').textContent=cameraMode==='fixed'?'稳镜':'跟随';$('cameraMode').setAttribute('aria-pressed',String(cameraMode==='follow'));rafSamples=[];};function percentile(q){if(!rafSamples.length)return null;const a=[...rafSamples].sort((x,y)=>x-y);return +a[Math.floor((a.length-1)*q)].toFixed(1);}
$('motion').onclick=()=>{rig.setMode(rig.mode==='A'?'B':'A');$('motion').textContent=rig.mode==='B'?'骨骼 B':'弹跳 A'};window.celestiaRig=()=>rig.inspect();
$('windAction').onclick=()=>{if(!done&&!flowWorld.active&&windWorld.begin(pos,ayun.inspect()))releaseInput()};$('flowAction').onclick=()=>{if(!done&&!windWorld.active&&flowWorld.begin(pos,ayun.inspect()))releaseInput()};addEventListener('keydown',e=>{if(e.code==='Space'&&!$('flowAction').hidden&&!$('flowAction').disabled){e.preventDefault();$('flowAction').click()}});addEventListener('keydown',e=>{if(e.code==='Space'&&!$('windAction').hidden&&!$('windAction').disabled){e.preventDefault();$('windAction').click()}});
$('dreamAction').onclick=()=>{if(dreamWorld.begin(pos,done))islandAudio.chime(false)};addEventListener('keydown',e=>{if(e.code==='Space'&&!$('dreamAction').hidden&&!$('dreamAction').disabled){e.preventDefault();$('dreamAction').click()}});
window.celestiaState=()=>({horizonSoul:horizonSoul.inspect(),dreamSoul:dreamSoul.inspect(),windSoul:windSoul.inspect(),scenicFocus:{active:focusTarget?.id||null,weight:focusWeight,point:[...focusPoint],hits:focusHits,last:focusLast},soul:bloomSoul.inspect(),flowSoul:flowSoul.inspect(),horizon:{...horizonWorld.inspect(),surface:horizonWorld.surface(...pos)},dream:dreamWorld.inspect(),flow:flowWorld.inspect(),wind:windWorld.inspect(),playerHeight:player.position.y,world:bloomWorld.inspect(),ayun:ayun.inspect(),audio:islandAudio.inspect(),atmosphere:atmosphere.inspect(),environment:islandLife.inspect(),garden:garden.inspect(),motion:rig.state,position:[...pos],got:[...got],done,angle,pitch,pitchDeg:pitch*180/Math.PI,targetPitch,zoom,targetZoom,viewPointers:viewPointers.size,joystickMode,stickOrigin:stickOrigin?[...stickOrigin]:null,menuOpen,viewMode,viewPan:[...viewPan],targetViewPan:[...targetViewPan],cameraTarget:camera.getTarget().asArray(),orthoHeight:camera.orthoTop-camera.orthoBottom,layout:window.CELESTIA_PLATFORM.layout,yaw,velocity:[...vel],stick:[...stick],cameraMode,cameraFollow:[...follow],cameraPosition:camera.position.asArray(),rafP50:percentile(.5),rafP95:percentile(.95),rafSamples:rafSamples.length,walkable:walkable(...pos),objects:data.length,triangles:data.reduce((s,o)=>s+o.count/3,0),renderer:'Babylon.js '+BABYLON.Engine.Version+' / '+initRenderer,unmaskedRenderer:unmasked,webGL:engine.webGLVersion,canvas:[canvas.width,canvas.height],css:[canvas.clientWidth,canvas.clientHeight],dpr:devicePixelRatio,scale:requestedScale,quality:window.CELESTIA_PLATFORM.quality,qualityAuto:window.CELESTIA_PLATFORM.autoScale,msaa:debugGL.getParameter(debugGL.SAMPLES),shadowMap:shadow.getShadowMap().getSize().width,shadowCasters:shadow.getShadowMap().renderList.length,shadowFilter:shadow.filter,activeMeshes:scene.getActiveMeshes().length,frames:renderedFrames,lastFrameMS,glError:debugGL.getError()});hud();raf=requestAnimationFrame(frame);window.CELESTIA_PLATFORM.ready();window.addEventListener('pagehide',()=>{releaseInput();islandAudio.dispose();cancelAnimationFrame(raf);scene.dispose();engine.dispose()},{once:true});
}catch(e){console.error(e);engine?.dispose();window.CELESTIA_PLATFORM.fail(e);error('高清模式无法启动：'+e.message+'。请使用支持 WebGL2 的 Chrome / Edge。');}})();