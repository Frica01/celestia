(async()=>{'use strict';
const B=BABYLON,$=id=>document.getElementById(id),canvas=$('view'),platform=window.CELESTIA_PLATFORM,V=(x,y,z)=>new B.Vector3(x,y,z),C=h=>B.Color3.FromHexString(h);let engine,scene,raf=0,disposed=false;
try{
engine=new B.Engine(canvas,true,{alpha:true,antialias:true,preserveDrawingBuffer:true,stencil:true,premultipliedAlpha:false},false);if(engine.webGLVersion!==2)throw Error('WebGL2 required');
scene=new B.Scene(engine);scene.useRightHandedSystem=true;scene.clearColor=new B.Color4(0,0,0,0);scene.ambientColor=C('#777a76').scale(.16);const camera=new B.FreeCamera('Jiangnan orbit',V(7,11,14),scene);camera.mode=B.Camera.ORTHOGRAPHIC_CAMERA;camera.minZ=.1;camera.maxZ=100;scene.activeCamera=camera;
const hemi=new B.HemisphericLight('Warm sky',V(0,1,0),scene),sun=new B.DirectionalLight('Jiangnan daylight',V(-.55,-.85,-.4),scene);sun.position=V(9,17,7);sun.shadowMinZ=.1;sun.shadowMaxZ=46;sun.shadowOrthoScale=.12;
const shadow=new B.ShadowGenerator(1024,sun);shadow.usePercentageCloserFiltering=true;shadow.filteringQuality=B.ShadowGenerator.QUALITY_LOW;shadow.bias=.0008;shadow.normalBias=.018;
const mat=(name,hex,shine=.04,em=0)=>{const m=new B.StandardMaterial('JIANGNAN_'+name,scene);m.diffuseColor=C(hex);m.specularColor=new B.Color3(shine,shine,shine);m.specularPower=28;m.emissiveColor=C(hex).scale(em);return m};
let seed=814103;const rand=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296};const groups=new Map(),dynamic=[],staticMeshes=[];
function group(m,material,cast=false){m.material=material;m.isPickable=false;const key=material.name+'|'+cast+'|'+m.getVerticesDataKinds().slice().sort().join(',');if(!groups.has(key))groups.set(key,{material,cast,meshes:[]});groups.get(key).meshes.push(m);return m}
function box(name,x,y,z,w,h,d,m,cast=false,rot=0){const q=B.MeshBuilder.CreateBox(name,{width:w,height:h,depth:d},scene);q.position.set(x,y,z);q.rotation.y=rot;return group(q,m,cast)}
function orb(name,x,y,z,sx,sy,sz,m,cast=false,seg=6){const q=B.MeshBuilder.CreateSphere(name,{diameter:1,segments:seg},scene);q.scaling.set(sx*2,sy*2,sz*2);q.position.set(x,y,z);q.rotation.y=rand()*Math.PI*2;return group(q,m,cast)}
function custom(name,p,idx,material,cast=false,up=false){const n=[];B.VertexData.ComputeNormals(p,idx,n);if(up){let total=0;for(let i=1;i<n.length;i+=3)total+=n[i];if(total<0){for(let i=0;i<idx.length;i+=3)[idx[i+1],idx[i+2]]=[idx[i+2],idx[i+1]];B.VertexData.ComputeNormals(p,idx,n)}}const q=new B.Mesh(name,scene),v=new B.VertexData();v.positions=p;v.indices=idx;v.normals=n;v.applyToMesh(q);return group(q,material,cast)}
function grid(name,rows,material,cast=false,up=true){const p=rows.flat(2),idx=[],w=rows[0].length;for(let j=0;j<rows.length-1;j++)for(let i=0;i<w-1;i++){const a=j*w+i,b=a+1,c=a+w,d=c+1;idx.push(a,c,b,b,c,d)}return custom(name,p,idx,material,cast,up)}

scene.fogMode=B.Scene.FOGMODE_EXP;scene.fogDensity=.012;scene.fogColor=C('#cfdbd5');
const mats={water:mat('canal','#64938d',.25,.06),bank:mat('wet-bank','#687e78',.13),paving:mat('wet-stone','#aab3a9',.18),paving2:mat('stone-joints','#9daaa0',.12),wall:mat('lime-plaster','#f2eee0',.02),base:mat('stone-plinth','#8a9690'),roof:mat('ink-tile','#344a51',.07),edge:mat('tile-eave','#364e52'),wood:mat('old-cedar','#7c6b56'),dark:mat('dark-timber','#5c5046'),gold:mat('lantern-paper','#ffd18a',.02,.45),leaf:mat('willow','#7c9e75'),leaf2:mat('willow-light','#a1b48a'),trunk:mat('willow-bark','#837760'),hill:mat('distant-hill','#9aafa6',0,.15),hill2:mat('mist-hill','#b9c9c0',0,.22),glint:mat('water-silk','#c6dfd0',0,.32),boat:mat('boat-timber','#775e46'),awning:mat('boat-awning','#424e4b')};
const canal=1.45,bridgeHalf=1.28,bridgeEnd=2.8,bridgePeak=.86,bridgeZ=z=>bridgePeak*Math.max(0,1-Math.abs(z)/bridgeEnd);
function bridgeAt(x,z){return Math.abs(x)<bridgeHalf-.25&&Math.abs(z)<bridgeEnd}
function height(x,z){return bridgeAt(x,z)?bridgeZ(z):0}
function walkable(x,z){if(!Number.isFinite(x+z)||Math.abs(x)>8.65||z>5.05||z< -4.65)return false;if(Math.abs(z)<1.72&&!bridgeAt(x,z))return false;return true}
function tube(name,points,radii,m,cast=false){return group(B.MeshBuilder.CreateTube(name,{path:points.map(p=>V(...p)),radiusFunction:i=>radii[i],tessellation:name==='tile-rib'?4:8,cap:B.Mesh.CAP_ALL},scene),m,cast)}
// Broad canal and two pedestrian embankments. Far scenery lies outside the playable footprint.
for(const side of [-1,1]){
box('bank-foundation',0,-.39,side*11.75,52,.68,20.6,mats.bank);
// Visual-only continuation beyond the existing movement boundary; no new walkable area.
box('distant-bank-continuation',0,-.065,side*14.02,52,.09,16.24,mats.hill2);
box('stone-quay',0,-.045,side*3.68,29.8,.09,4.45,mats.paving2);
for(let i=0;i<42;i++){const x=-14.7+i*.71;for(let j=0;j<3;j++){const z=side*(1.88+j*1.22);box('wet-paving-joint',x,.002,z,.68,.004,1.18,(i+j)%5?mats.paving:mats.paving2)}}
for(let i=0;i<30;i++)box('quay-edge-block',-14.5+i,.045,side*1.49,.97,.09,.22,mats.base,true);
}
box('canal-bed',0,-.43,0,52,.04,2.91,mats.bank);
box('canal-water',0,-.15,0,52,.024,2.9,mats.water);
mats.water.alpha=.86;mats.water.disableDepthWrite=true;
// Hero stone bridge: exact walkable, continuous deck profile, no water shortcuts.
const rows=Array.from({length:25},(_,i)=>{const z=-bridgeEnd+2*bridgeEnd*i/24;return [[-bridgeHalf,bridgeZ(z)+.004,z],[bridgeHalf,bridgeZ(z)+.004,z]]});
grid('arch-bridge-deck',rows,mats.base,true,true);
for(const side of [-1,1]){
const p=[],idx=[];for(let i=0;i<=24;i++){const z=-bridgeEnd+2*bridgeEnd*i/24,y=bridgeZ(z);p.push(side*bridgeHalf,y,z,side*bridgeHalf,Math.min(y,-.30+.95*Math.sqrt(Math.max(0,1-(z/1.78)**2))),z)}for(let i=0;i<24;i++){const a=i*2,b=a+2;idx.push(a,a+1,b,a+1,b+1,b)}const q=custom('stone-arch-side',p,idx,mats.base,true);q.material.backFaceCulling=false;
for(let j=0;j<9;j++){const z=-2.55+j*5.1/8;box('bridge-baluster',side*(bridgeHalf-.08),bridgeZ(z)+.19,z,.14,.38,.14,mats.base,true)}
tube('bridge-parapet',Array.from({length:13},(_,i)=>{const z=-2.65+i*5.3/12;return [side*(bridgeHalf-.08),bridgeZ(z)+.39,z]}),Array(13).fill(.085),mats.base,true);
}
// Distinct whitewashed waterfront houses: continuous curved double roofs and timber lattice.
function roof(x,z,w,d,y,rise){
for(const sign of [-1,1]){
const rows=Array.from({length:11},(_,i)=>{const u=i/10,xx=x-w*.58+w*1.16*u;return Array.from({length:9},(_,j)=>{const t=j/8;return [xx,y+rise*(1-t)+.15*t*t+.10*Math.pow(Math.abs(2*u-1),5)*t,z+sign*d*.59*t]})});
const q=grid('curved-black-tile-roof',rows,mats.roof,true);q.material.backFaceCulling=false;
tube('upturned-eave',rows.map(r=>r.at(-1)),Array(11).fill(.055),mats.edge,true);
for(let i=0;i<=8;i++){const xx=x-w*.55+w*1.1*i/8;const u=(xx-(x-w*.58))/(w*1.16);tube('tile-rib',Array.from({length:7},(_,j)=>{const t=j/6;return [xx,y+rise*(1-t)+.15*t*t+.10*Math.pow(Math.abs(2*u-1),5)*t+.018,z+sign*d*.59*t]}),Array(7).fill(.022),mats.edge)}
}
tube('roof-ridge',[[x-w*.64,y+rise+.13,z],[x-w*.4,y+rise+.045,z],[x+w*.4,y+rise+.045,z],[x+w*.64,y+rise+.13,z]],[.06,.075,.075,.06],mats.edge,true)
}
const houses=[[-10.9,-6.2,3.7,2.6,2.05],[-6.9,-6.35,3.6,2.85,2.5],[-2.9,-6.4,3.5,2.7,2.1],[1.1,-6.5,3.65,2.9,2.6],[5.35,-6.45,3.65,2.8,2.25],[9.6,-6.5,3.95,2.9,2.35],[13.6,-6.5,3.6,2.7,1.9]];
for(const [i,a] of houses.entries()){
const [x,z,w,d,h]=a;box('house-plinth',x,.13,z,w+.18,.26,d+.16,mats.base,true);box('white-wall',x,h/2+.23,z,w,h,d,mats.wall,true);const f=z+d/2;
for(const s of [-1,1])box('corner-post',x+s*(w/2-.055),h/2+.23,f+.025,.11,h,.10,mats.dark,true);
box('base-beam',x,.32,f+.05,w,.16,.13,mats.wood,true);box('lintel',x,h+.08,f+.05,w,.16,.13,mats.dark,true);
const dx=x-w*.28;box('door',dx,.91,f+.06,.66,1.35,.11,mats.dark,true);box('door-seam',dx,.91,f+.124,.027,1.24,.018,mats.wood);
for(const wx of [x+w*.04,x+w*.31]){box('window-frame',wx,1.31,f+.07,.58,.68,.1,mats.dark,true);box('window-paper',wx,1.31,f+.13,.46,.56,.025,mats.gold);for(const a of [-.14,0,.14])box('lattice',wx+a,1.31,f+.16,.026,.56,.026,mats.dark);box('lattice-cross',wx,1.31,f+.16,.46,.028,.025,mats.dark)}
if(i%2){box('upper-wood-band',x,1.95,f+.06,w,.12,.08,mats.wood);for(const wx of [x-.65,x+.65])box('upper-shutter',wx,2.15,f+.06,.46,.44,.08,mats.wood,true)}
roof(x,z,w,d,h+.21,.66+(i%2)*.13);
if(i%2===0){const lx=dx+.57;box('lantern-arm',lx,1.99,f+.24,.08,.08,.47,mats.dark,true);orb('amber-lantern',lx,1.70,f+.46,.13,.20,.13,mats.gold,true,5);box('lantern-tassel',lx,1.45,f+.46,.03,.12,.03,mats.wood)}
}
// Willow framing at the edges, not inside the safe player lane.
for(const [x,z,s] of [[-10,4.6,1.1],[10.8,4.8,.95],[-9.2,-2.5,.85],[10,-2.7,.82]]){
tube('willow-trunk',[[x,0,z],[x-.18*s,1.1*s,z],[x+.14*s,2.2*s,z+.08],[x+.32*s,2.75*s,z+.03]],[.22*s,.17*s,.11*s,.05*s],mats.trunk,true);
for(let i=0;i<7;i++){const a=i*2.39996,dx=Math.cos(a)*1.1*s,dz=Math.sin(a)*.82*s;const top=[x+dx,2.6*s+(i%3)*.19*s,z+dz];tube('willow-branch',[[x,1.7*s,z],[x+dx*.55,2.5*s,z+dz*.55],top],[.07*s,.04*s,.019*s],mats.trunk,true);orb('willow-crown',...top,.52*s,.31*s,.48*s,i%2?mats.leaf:mats.leaf2,true,5);for(let j=0;j<3;j++){const xx=top[0]+(j-1)*.19*s;orb('willow-curtain',xx,top[1]-.54*s,top[2]+.10*j*s,.13*s,.67*s,.15*s,i%2?mats.leaf2:mats.leaf,true,4)}}}
// Continuous layered hill silhouettes instead of isolated spherical hills.
function ridgeHeight(x,z){const u=Math.max(0,Math.min(1,(-z-8.6)/13)),a=Math.sin(x*.235+.8),b=Math.sin(x*.413-1.2),c=Math.cos(x*.106+1.7);return -.008+u*(2.5+1.2*a+.65*b+1.2*c)+1.7*Math.sin(Math.PI*u)**2*(.7+.3*Math.cos(x*.31+u*4))}
for(let layer=0;layer<3;layer++){const rows=Array.from({length:7},(_,j)=>{const z=-8.6-(layer*6+j)*.78;return Array.from({length:49},(_,i)=>{const x=-36+i*1.5;return [x,ridgeHeight(x,z),z]})});grid('continuous-misty-ridge-'+layer,rows,layer===0?mats.hill:mats.hill2,false,true)}
// Fixed original local art batches; moving boat and rain use separate bounded allocations.
for(const [key,g] of groups){const q=B.Mesh.MergeMeshes(g.meshes,true,true);if(!q)throw Error('merge '+key);q.name='JIANGNAN_ART_'+key;q.material=g.material;q.isPickable=false;q.receiveShadows=true;if(g.cast)shadow.addShadowCaster(q);staticMeshes.push(q)}
const boatRoot=new B.TransformNode('JIANGNAN_BOAT',scene),boatMeshes=[];
function boatBox(n,x,y,z,w,h,d,m){const q=B.MeshBuilder.CreateBox(n,{width:w,height:h,depth:d},scene);q.position.set(x,y,z);q.parent=boatRoot;q.material=m;q.isPickable=false;boatMeshes.push(q);return q}
const hull=B.MeshBuilder.CreateSphere('boat-hull',{diameter:1,segments:10},scene);hull.scaling.set(2.1,.31,.62);hull.position.y=.04;hull.parent=boatRoot;hull.material=mats.boat;boatMeshes.push(hull);
boatBox('boat-deck',0,.12,0,1.85,.09,.50,mats.wood);
for(const x of [-.6,.45])for(const z of [-.23,.23])boatBox('awning-post',x,.35,z,.055,.43,.055,mats.dark);
const ap=[],ai=[];for(const x of [-.68,.53])for(let i=0;i<=12;i++){const a=i*Math.PI/12;ap.push(x,.37+.22*Math.sin(a),.30*Math.cos(a))}for(let i=0;i<12;i++)ai.push(i,i+13,i+1,i+1,i+13,i+14);const an=[];B.VertexData.ComputeNormals(ap,ai,an);const aw=new B.Mesh('black-arched-awning',scene),av=new B.VertexData();av.positions=ap;av.indices=ai;av.normals=an;av.applyToMesh(aw);aw.parent=boatRoot;aw.material=mats.awning;aw.material.backFaceCulling=false;boatMeshes.push(aw);
const glints=Array.from({length:14},(_,i)=>{const q=B.MeshBuilder.CreateSphere('canal-glint-'+i,{diameter:1,segments:4},scene);q.material=mats.glint;q.isPickable=false;q.scaling.set(.6,.008,.048);return q});
const rings=Array.from({length:5},(_,i)=>{const q=B.MeshBuilder.CreateTorus('rain-ring-'+i,{diameter:1,thickness:.018,tessellation:24},scene);const m=mats.glint.clone('rain-ring-mat-'+i);m.disableLighting=true;m.alpha=0;q.material=m;q.isPickable=false;return q});
const rainCount=112,rainSeeds=Array.from({length:rainCount},()=>({x:(rand()*2-1)*13,z:(rand()*2-1)*7,q:rand(),v:.65+rand()*.35})),rainLines=rainSeeds.map(()=>[V(0,0,0),V(0,0,0)]);
let rain=B.MeshBuilder.CreateLineSystem('JIANGNAN_DRIZZLE',{lines:rainLines,updatable:true},scene);rain.color=C('#cfe8e8');rain.alpha=.62;rain.isPickable=false;
let rippleBlend=0,rippleTarget=0;
// Exact existing GLB player subset and original rig; no original world survives scene construction.
const raw=platform.raw,dv=new DataView(raw.buffer),d=JSON.parse(new TextDecoder().decode(raw.subarray(20,20+dv.getUint32(12,true))));
const result=await B.SceneLoader.ImportMeshAsync('','',raw,scene,undefined,'.glb'),nodes=new Map();for(const n of d.nodes){if(!nodes.has(n.name))nodes.set(n.name,[]);nodes.get(n.name).push(n)}
const loaded=result.meshes.filter(m=>m.getTotalVertices()>0),player=new B.TransformNode('Player runtime pivot',scene),parts=[];for(const m of loaded){const n=nodes.get(m.name)?.shift();if(!n)throw Error('missing original node '+m.name);if(n.extras.group==='PLAYER'){m.parent=player;m.position.set(0,0,0);m.receiveShadows=true;m.isPickable=false;parts.push({name:n.name,mesh:m,group:'PLAYER'});shadow.addShadowCaster(m)}else m.dispose(false,false)}
for(const m of result.meshes.filter(m=>!m.getTotalVertices()&&!m.isDisposed()))m.dispose(false,false);
if(!parts.length)throw Error('original player missing');const rig=createMiniRig(scene,parts,player);
let pos=[0,4.25],vel=[0,0],yaw=Math.PI,angle=.52,targetAngle=.52,pitch=.50,targetPitch=pitch,zoom=1,targetZoom=1,pan=[0,0,0],targetPan=[0,0,0],clock=0,prev=0,frames=0,rafSamples=[],requestedScale=1,cw0=0,ch0=0,lastMS=0,sky='day',menuOpen=false,joystick='floating',viewMode='orbit',stick=[0,0],stickId=null,stickOwner=null,stickOrigin=null,gesture=false,pinch=0;const pointers=new Map(),keys=new Set(),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),smooth=(k,dt)=>1-Math.exp(-k*dt);
const pad=$('pad'),knob=$('knob'),stage=$('stage');stage.dataset.joystick=joystick;
function setSky(v){sky=v;stage.dataset.sky=v;hemi.intensity=v==='night'?.55:.76;hemi.diffuse=C(v==='night'?'#b6cced':v==='dusk'?'#f2d8be':'#e0eae2');hemi.groundColor=C('#85948b');sun.intensity=v==='night'?.26:v==='dusk'?.49:.50;sun.diffuse=C(v==='night'?'#abc2e3':v==='dusk'?'#f6d8b8':'#eef0e5');mats.gold.emissiveColor=C('#ffd18a').scale(v==='night'?1.05:v==='dusk'?.68:.24);scene.fogColor=C(v==='night'?'#536b76':v==='dusk'?'#bdc2bc':'#cfdbd5');$('skyMode').textContent={day:'烟雨',dusk:'暮雨',night:'夜雨'}[v]}
setSky('day');
function clearStick(){const id=stickId,owner=stickOwner;stickId=null;stickOwner=null;stickOrigin=null;stick=[0,0];knob.style.transform='';pad.classList.remove('engaged');pad.style.left='';pad.style.top='';pad.style.bottom='';if(id!==null&&owner?.hasPointerCapture(id))owner.releasePointerCapture(id)}
function release(){clearStick();const ids=[...pointers.keys()];pointers.clear();gesture=false;pinch=0;keys.clear();vel=[0,0];for(const id of ids)if(canvas.hasPointerCapture(id))canvas.releasePointerCapture(id)}
function moveStick(e){const p=platform.point(e.clientX,e.clientY),r=pad.clientWidth*.5-23,dx=(p[0]-stickOrigin[0])/r,dz=(p[1]-stickOrigin[1])/r,len=Math.hypot(dx,dz),m=Math.min(1,len),nx=len?dx/len:0,nz=len?dz/len:0,power=m<.12?0:(m-.12)/.88;knob.style.transform='translate('+nx*m*r+'px,'+nz*m*r+'px)';stick=[nx*power,nz*power]}
function startStick(e,owner,p){if(stickId!==null||menuOpen||dream)return false;e.preventDefault();stickId=e.pointerId;stickOwner=owner;stickOrigin=p;if(joystick==='floating'){pad.style.left=(p[0]-pad.offsetWidth/2)+'px';pad.style.top=(p[1]-pad.offsetHeight/2)+'px';pad.style.bottom='auto';pad.classList.add('engaged')}owner.setPointerCapture(stickId);moveStick(e);return true}
pad.addEventListener('pointerdown',e=>{if(joystick!=='fixed'||e.button!==0)return;const r=pad.getBoundingClientRect();startStick(e,pad,platform.point(r.left+r.width/2,r.top+r.height/2))});
pad.addEventListener('pointermove',e=>{if(e.pointerId===stickId)moveStick(e)});for(const ev of ['pointerup','pointercancel','lostpointercapture'])pad.addEventListener(ev,e=>{if(e.pointerId===stickId)clearStick()});
const dist=()=>{const [a,b]=pointers.values();return a&&b?Math.hypot(a[0]-b[0],a[1]-b[1]):0},center=()=>{const [a,b]=pointers.values();return a&&b?[(a[0]+b[0])/2,(a[1]+b[1])/2]:null};
function panView(dx,dy){const s=(camera.orthoTop-camera.orthoBottom)/Math.max(1,canvas.clientHeight),ca=Math.cos(angle),sa=Math.sin(angle),sp=Math.sin(pitch),cp=Math.cos(pitch);targetPan[0]+=s*(-dx*ca-dy*sa*sp);targetPan[1]+=s*dy*cp;targetPan[2]+=s*(dx*sa-dy*ca*sp);const n=Math.hypot(...targetPan);if(n>8)targetPan=targetPan.map(v=>v*8/n)}
canvas.addEventListener('pointerdown',e=>{if(menuOpen||dream||pointers.size>=2||e.button!==0&&e.button!==2)return;e.preventDefault();const p=platform.point(e.clientX,e.clientY);if(joystick==='floating'&&e.button===0&&p[0]<canvas.clientWidth*.42&&p[1]>58&&!pointers.size&&stickId===null&&startStick(e,canvas,p))return;if(!pointers.size)gesture=false;pointers.set(e.pointerId,p);canvas.setPointerCapture(e.pointerId);pinch=dist();if(pointers.size===2)gesture=true});
canvas.addEventListener('pointermove',e=>{if(e.pointerId===stickId){moveStick(e);return}const last=pointers.get(e.pointerId);if(!last)return;const p=platform.point(e.clientX,e.clientY),before=center();pointers.set(e.pointerId,p);if(pointers.size===2){const d=dist(),after=center();if(pinch>8&&d>8)targetZoom=clamp(targetZoom*d/pinch,.65,2.4);pinch=d;if(before&&after)panView(after[0]-before[0],after[1]-before[1]);return}if(gesture)return;if(viewMode==='pan'||e.buttons===2)panView(p[0]-last[0],p[1]-last[1]);else{targetAngle+=(last[0]-p[0])*.008;targetPitch=clamp(targetPitch+(p[1]-last[1])*.006,-18*Math.PI/180,78*Math.PI/180)}});
for(const ev of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(ev,e=>{if(e.pointerId===stickId)clearStick();pointers.delete(e.pointerId);if(!pointers.size){gesture=false;pinch=0}if(canvas.hasPointerCapture(e.pointerId))canvas.releasePointerCapture(e.pointerId)});
canvas.addEventListener('contextmenu',e=>e.preventDefault());canvas.addEventListener('wheel',e=>{e.preventDefault();if(dream)return;const d=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?canvas.clientHeight:1);targetZoom=clamp(targetZoom*Math.exp(-clamp(d,-600,600)*.0015),.65,2.4)},{passive:false});
const km={ArrowUp:'up',w:'up',W:'up',ArrowDown:'down',s:'down',S:'down',ArrowLeft:'left',a:'left',A:'left',ArrowRight:'right',d:'right',D:'right'};addEventListener('keydown',e=>{if(km[e.key]&&!menuOpen&&!dream){e.preventDefault();keys.add(km[e.key])}});addEventListener('keyup',e=>{if(km[e.key])keys.delete(km[e.key])});
addEventListener('blur',release);addEventListener('celestia-layout-change',release);document.addEventListener('visibilitychange',()=>{if(document.hidden){release();prev=0}});
function showMenu(v){if(v)release();menuOpen=v;$('settingsMenu').hidden=!v;$('menuOpen').setAttribute('aria-expanded',String(v))}
function resetView(){targetAngle=angle+Math.atan2(Math.sin(.52-angle),Math.cos(.52-angle));targetPitch=.50;targetZoom=1;targetPan=[0,0,0];viewMode='orbit';$('panMode').textContent='旋转'}
$('viewReset').onclick=resetView;$('menuOpen').onclick=()=>showMenu(true);$('menuClose').onclick=()=>showMenu(false);$('skyMode').onclick=()=>setSky(sky==='day'?'dusk':sky==='dusk'?'night':'day');$('panMode').onclick=()=>{viewMode=viewMode==='orbit'?'pan':'orbit';$('panMode').textContent=viewMode==='orbit'?'旋转':'平移';$('panMode').setAttribute('aria-pressed',String(viewMode==='pan'))};$('joystickMode').onclick=()=>{release();joystick=joystick==='floating'?'fixed':'floating';stage.dataset.joystick=joystick;$('joystickMode').textContent=joystick==='fixed'?'固定':'跟手'};$('full').onclick=()=>{showMenu(false);void platform.fullscreen()};$('reset').onclick=()=>{release();pos=[0,4.25];yaw=Math.PI;rig.reset();resetView();showMenu(false);rippleBlend=rippleTarget=0};
function zone(){const [x,z]=pos;if(bridgeAt(x,z))return '青石桥 · 听雨';if(z< -2)return '白墙黛瓦 · 人家';if(Math.abs(z)<2.5)return '河埠 · 观水';return '青石长街 · 漫游'}
let location='',dream=false,dreamCount=0;let followX=0,followZ=1.1;function setDream(v){if(dream===v)return;release();if(v){showMenu(false);dreamCount++}dream=v;stage.dataset.dream=String(v);$('dreamExit').hidden=!v} $('dreamMode').onclick=()=>setDream(true);$('dreamExit').onclick=()=>setDream(false);addEventListener('keydown',e=>{if(dream&&e.key==='Escape'){e.preventDefault();setDream(false)}});

function frame(t){if(disposed)return;const dt=prev?Math.min(.1,(t-prev)/1000):0;if(prev){rafSamples.push(t-prev);if(rafSamples.length>120)rafSamples.shift()}prev=t;clock+=dt;angle+=(targetAngle-angle)*smooth(14,dt);pitch+=(targetPitch-pitch)*smooth(14,dt);zoom+=(targetZoom-zoom)*smooth(14,dt);pan=pan.map((v,i)=>v+(targetPan[i]-v)*smooth(14,dt));
let dx=Number(keys.has('right'))-Number(keys.has('left')),dz=Number(keys.has('down'))-Number(keys.has('up'));if(!dx&&!dz)[dx,dz]=stick;const mag=Math.hypot(dx,dz);if(mag>1){dx/=mag;dz/=mag}const x=dx*Math.cos(angle)+dz*Math.sin(angle),z=-dx*Math.sin(angle)+dz*Math.cos(angle),before=[...pos];for(let a=dt;a>1e-8;){const h=Math.min(a,1/120);a-=h;const k=smooth(mag?22:35,h);vel[0]+=(x*2.7-vel[0])*k;vel[1]+=(z*2.7-vel[1])*k;if(!mag&&Math.hypot(...vel)<.035)vel=[0,0];if(walkable(pos[0]+vel[0]*h,pos[1]))pos[0]+=vel[0]*h;else vel[0]=0;if(walkable(pos[0],pos[1]+vel[1]*h))pos[1]+=vel[1]*h;else vel[1]=0}const distance=Math.hypot(pos[0]-before[0],pos[1]-before[1]);if(mag){const a=Math.atan2(x,z);yaw+=clamp(Math.atan2(Math.sin(a-yaw),Math.cos(a-yaw)),-16*dt,16*dt)}
player.position.set(pos[0],.045+height(...pos),pos[1]);player.rotation.y=yaw;rig.pose(dt,distance,clock,distance>.0005,height);
const a=reduced?0:clock;boatRoot.position.set(-5.7+2.2*Math.sin(a*.19),-.07+.018*Math.sin(a*1.3),.12*Math.cos(a*.32));boatRoot.rotation.z=.018*Math.sin(a*1.2);
for(let i=0;i<glints.length;i++){const q=glints[i],x=-14+28*((i/glints.length+a*.023)%1);q.position.set(x,-.123,Math.sin(i*4.9)*1.01);q.scaling.x=.38+.26*(1+Math.sin(a*.7+i));}
rippleTarget=!menuOpen&&!document.hidden&&Math.abs(pos[1])<3.7?clamp((3.7-Math.abs(pos[1]))/1.3,0,1):0;rippleBlend=reduced?rippleTarget:rippleBlend+(rippleTarget-rippleBlend)*smooth(3.4,dt);
for(let i=0;i<rings.length;i++){const q=rings[i],u=reduced?.5:(a*.55+i*.2)%1,rad=.12+.34*u;const xx=clamp(pos[0]+(i-2)*.82,-12,12),zz=Math.sign(pos[1]||1)*(.60+(i%2)*.13);q.position.set(xx,-.122,zz);q.scaling.set(rad,1,rad);q.material.alpha=rippleBlend*(reduced?.23:.65*Math.sin(Math.PI*u));q.setEnabled(q.material.alpha>.005)}
for(let i=0;i<rainCount;i++){const p=rainSeeds[i],u=(p.q+a*p.v)%1,y=.18+6*(1-u),x=p.x+.26*u,z=p.z+.08*u;rainLines[i][0].set(x,y,z);rainLines[i][1].set(x+.055,y-.22,z+.015)}rain=B.MeshBuilder.CreateLineSystem('JIANGNAN_DRIZZLE',{lines:rainLines,instance:rain});rain.setEnabled(!reduced);
const cw=Math.max(1,canvas.clientWidth),ch=Math.max(1,canvas.clientHeight);requestedScale=platform.scale(cw,ch,rafSamples);if(cw!==cw0||ch!==ch0||Math.abs(engine.getHardwareScalingLevel()-1/requestedScale)>.0001){cw0=cw;ch0=ch;engine.setHardwareScalingLevel(1/requestedScale);engine.resize()}followX+=(pos[0]*.68-followX)*smooth(5,dt);followZ+=(pos[1]*.28-followZ)*smooth(5,dt);const asp=engine.getRenderWidth()/engine.getRenderHeight(),hh=Math.max(5.7,7.0/asp)/zoom,rad=Math.hypot(14,10.85),horizontal=rad*Math.cos(pitch),target=V(pan[0]+followX,.65+pan[1],pan[2]+followZ);camera.position.set(Math.sin(angle)*horizontal+target.x,target.y+rad*Math.sin(pitch),Math.cos(angle)*horizontal+target.z);camera.setTarget(target);camera.orthoLeft=-hh*asp;camera.orthoRight=hh*asp;camera.orthoTop=hh;camera.orthoBottom=-hh;const label=zone();if(label!==location){location=label;$('location').textContent=label}const start=performance.now();scene.render();lastMS=performance.now()-start;frames++;raf=requestAnimationFrame(frame)}
const gl=engine._gl;
window.jiangnanState=()=>({frames,clock,position:[...pos],velocity:[...vel],walkable:walkable(...pos),surface:height(...pos),bridge:bridgeAt(...pos),playerY:player.position.y,sky,angle,pitch,zoom,targetZoom,pan:[...pan],viewPointers:pointers.size,joystick,stick:[...stick],menuOpen,dream,dreamCount,location,quality:platform.quality,scale:requestedScale,canvas:[canvas.width,canvas.height],glError:gl.getError(),webGL:engine.webGLVersion,envTriangles:[...staticMeshes,...boatMeshes,...glints,...rings].reduce((n,m)=>n+m.getTotalIndices()/3,0),meshCount:scene.meshes.length,materials:scene.materials.length,playerParts:parts.length,rain:{count:rainCount,enabled:rain.isEnabled(),first:rainLines[0].map(v=>v.asArray())},boat:boatRoot.position.asArray(),ripples:{blend:rippleBlend,target:rippleTarget,rings:rings.map(q=>({position:q.position.asArray(),scale:q.scaling.asArray(),alpha:q.material.alpha}))},layout:platform.layout,raf:[...rafSamples],lastMS,reduced,disposed});
window.jiangnanProbe=(x,z)=>({x,z,walkable:walkable(x,z),surface:height(x,z),bridge:bridgeAt(x,z)});
window.jiangnanGeometry=()=>[...staticMeshes,...boatMeshes,...glints,...rings].map(m=>{const p=m.getVerticesData(B.VertexBuffer.PositionKind),idx=m.getIndices();return {name:m.name,vertices:p.length/3,triangles:idx.length/3,finite:p.every(Number.isFinite),valid:idx.every(i=>i>=0&&i<p.length/3)}});
addEventListener('pagehide',()=>{if(disposed)return;disposed=true;release();cancelAnimationFrame(raf);scene.dispose();engine.dispose();window.jiangnanDisposed=true},{once:true});raf=requestAnimationFrame(frame);platform.ready();
}catch(e){console.error(e);platform.fail(e);scene?.dispose();engine?.dispose()}})();
