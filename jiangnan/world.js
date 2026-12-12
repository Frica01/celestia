(async()=>{'use strict';
const B=BABYLON,$=id=>document.getElementById(id),canvas=$('view'),platform=window.CELESTIA_PLATFORM,V=(x,y,z)=>new B.Vector3(x,y,z),C=h=>B.Color3.FromHexString(h);let engine,scene,raf=0,disposed=false;
try{
engine=new B.Engine(canvas,true,{alpha:true,antialias:true,preserveDrawingBuffer:true,stencil:true,premultipliedAlpha:false},false);if(engine.webGLVersion!==2)throw Error('WebGL2 required');
scene=new B.Scene(engine);scene.useRightHandedSystem=true;scene.clearColor=new B.Color4(0,0,0,0);scene.ambientColor=C('#777a76').scale(.16);const camera=new B.FreeCamera('Jiangnan orbit',V(7,11,14),scene);camera.mode=B.Camera.PERSPECTIVE_CAMERA;camera.fov=.86;camera.minZ=.065;camera.maxZ=95;scene.activeCamera=camera;
const hemi=new B.HemisphericLight('Warm sky',V(0,1,0),scene),sun=new B.DirectionalLight('Jiangnan daylight',V(-.55,-.85,-.4),scene);sun.position=V(9,17,7);sun.shadowMinZ=.1;sun.shadowMaxZ=46;sun.shadowOrthoScale=.12;
const shadow=new B.ShadowGenerator(1024,sun);shadow.usePercentageCloserFiltering=true;shadow.filteringQuality=B.ShadowGenerator.QUALITY_LOW;shadow.bias=.0017;shadow.normalBias=.035;
const mat=(name,hex,shine=.04,em=0)=>{const m=new B.StandardMaterial('JIANGNAN_'+name,scene);m.diffuseColor=C(hex);m.specularColor=new B.Color3(shine,shine,shine);m.specularPower=28;m.emissiveColor=C(hex).scale(em);return m};
let seed=814103;const rand=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296};const groups=new Map(),dynamic=[],staticMeshes=[];
function group(m,material,cast=false){m.material=material;m.isPickable=false;const key=material.name+'|'+cast+'|'+m.getVerticesDataKinds().slice().sort().join(',');if(!groups.has(key))groups.set(key,{material,cast,meshes:[]});groups.get(key).meshes.push(m);return m}
function box(name,x,y,z,w,h,d,m,cast=false,rot=0){const q=B.MeshBuilder.CreateBox(name,{width:w,height:h,depth:d},scene);q.position.set(x,y,z);q.rotation.y=rot;return group(q,m,cast)}
function orb(name,x,y,z,sx,sy,sz,m,cast=false,seg=6){const q=B.MeshBuilder.CreateSphere(name,{diameter:1,segments:seg},scene);q.scaling.set(sx*2,sy*2,sz*2);q.position.set(x,y,z);q.rotation.y=rand()*Math.PI*2;return group(q,m,cast)}
function custom(name,p,idx,material,cast=false,up=false){const n=[];B.VertexData.ComputeNormals(p,idx,n);if(up){let total=0;for(let i=1;i<n.length;i+=3)total+=n[i];if(total<0){for(let i=0;i<idx.length;i+=3)[idx[i+1],idx[i+2]]=[idx[i+2],idx[i+1]];B.VertexData.ComputeNormals(p,idx,n)}}const q=new B.Mesh(name,scene),v=new B.VertexData();v.positions=p;v.indices=idx;v.normals=n;v.applyToMesh(q);return group(q,material,cast)}
function grid(name,rows,material,cast=false,up=true){const p=rows.flat(2),idx=[],w=rows[0].length;for(let j=0;j<rows.length-1;j++)for(let i=0;i<w-1;i++){const a=j*w+i,b=a+1,c=a+w,d=c+1;idx.push(a,c,b,b,c,d)}return custom(name,p,idx,material,cast,up)}

scene.fogMode=B.Scene.FOGMODE_EXP2;scene.fogDensity=.036;scene.fogColor=C('#cfdbd5');
const mats={water:mat('canal','#64938d',.25,.06),bank:mat('wet-bank','#687e78',.13),paving:mat('wet-stone','#aab3a9',.18),paving2:mat('stone-joints','#9daaa0',.12),wall:mat('lime-plaster','#f2eee0',.02),base:mat('stone-plinth','#8a9690'),roof:mat('ink-tile','#344a51',.07),edge:mat('tile-eave','#364e52'),wood:mat('old-cedar','#7c6b56'),dark:mat('dark-timber','#5c5046'),gold:mat('lantern-paper','#ffd18a',.02,.45),leaf:mat('willow','#7c9e75'),leaf2:mat('willow-light','#a1b48a'),trunk:mat('willow-bark','#837760'),hill:mat('distant-hill','#9aafa6',0,.15),hill2:mat('mist-hill','#b9c9c0',0,.22),glint:mat('water-silk','#c6dfd0',0,.32),boat:mat('boat-timber','#775e46'),awning:mat('boat-awning','#424e4b')};
const canal=1.45,bridgeHalf=1.28,bridgeEnd=2.8,bridgePeak=.48,bridgeSegments=56;
const deckSample=z=>Math.abs(z)>=bridgeEnd?0:bridgePeak*.5*(1+Math.cos(Math.PI*z/bridgeEnd));
function bridgeZ(z){if(Math.abs(z)>=bridgeEnd)return 0;const u=(z+bridgeEnd)*bridgeSegments/(2*bridgeEnd),i=Math.floor(u),a=-bridgeEnd+i*2*bridgeEnd/bridgeSegments,b=a+2*bridgeEnd/bridgeSegments;return deckSample(a)+(deckSample(b)-deckSample(a))*(u-i)}
let playerRadius=.60;const blockers=[];
function blockRect(name,x,z,w,d){blockers.push({name,x,z,w,d})}
function rectGap(x,z,b){return Math.hypot(Math.max(0,Math.abs(x-b.x)-b.w/2),Math.max(0,Math.abs(z-b.z)-b.d/2))}
function physicalGap(x,z){let g=Infinity;for(const b of blockers)g=Math.min(g,rectGap(x,z,b));return g}
const clamp01=v=>Math.max(0,Math.min(1,v)),ease=v=>{v=clamp01(v);return v*v*(3-2*v)};
function center(x){return 1.7*Math.sin(x*.20)*ease((Math.abs(x)-1.5)/4.3)}
function waterHalf(x){return 1.45+.32*ease((Math.abs(x)-1.5)/4.3)*(.5+.5*Math.cos(x*.25))}
function bankQ(x,z){return z-center(x)}
function bridgeAt(x,z){return Math.abs(x)<=1.13-playerRadius&&Math.abs(z)<bridgeEnd}
function height(x,z){return Math.abs(x)<=bridgeHalf&&Math.abs(z)<bridgeEnd?bridgeZ(z):0}
const buildings=[],legacyFootprints=[];
function clearance(x,z){const q=bankQ(x,z),waterGap=(Math.abs(q)-waterHalf(x)-.10)/1.25,bridgeGap=1.13-Math.abs(x),insideBridge=Math.abs(z)<bridgeEnd&&bridgeGap>=playerRadius;return {physical:physicalGap(x,z),water:waterGap,bridge:bridgeGap,insideBridge}}
function walkable(x,z){if(!Number.isFinite(x+z)||Math.abs(x)>8.65)return false;const q=bankQ(x,z);if(q>4.45||q< -4.35)return false;if(legacyFootprints.some(b=>Math.abs(x-b.x)<b.w/2+.24&&Math.abs(z-b.z)<b.d/2+.24))return false;const g=clearance(x,z);if(g.physical<playerRadius)return false;if(Math.abs(z)<bridgeEnd&&Math.abs(x)<bridgeHalf+playerRadius&&!g.insideBridge)return false;return g.insideBridge||g.water>=playerRadius}
const startPos=[7,center(7)+3.0];

function tube(name,points,radii,m,cast=false){return group(B.MeshBuilder.CreateTube(name,{path:points.map(p=>V(...p)),radiusFunction:i=>radii[i],tessellation:name==='tile-rib'?4:8,cap:B.Mesh.CAP_ALL},scene),m,cast)}
// True curved canal and continuous ground strips, not an elevated rectangular diorama.
const xs=Array.from({length:121},(_,i)=>-29+58*i/120);
function strip(name,side,a,b,y,material){return grid(name,xs.map(x=>[[x,y,center(x)+side*(waterHalf(x)+a)],[x,y,center(x)+side*(waterHalf(x)+b)]]),material,false,true)}
for(const side of [-1,1]){
strip('continuous-ground',side,0,24,-.055,mats.bank);
strip('curving-wet-quay',side,.04,3.18,0,mats.paving2);
const bankRows=xs.map(x=>[[x,-.38,center(x)+side*waterHalf(x)],[x,.015,center(x)+side*waterHalf(x)]]);const bankWall=grid('river-edge-retaining-stone',bankRows,mats.base,true,false);bankWall.material.backFaceCulling=false;
for(let i=0;i<51;i++){const x=-20+i*.79,dx=.01,slope=(center(x+dx)-center(x-dx))/(2*dx),rot=-Math.atan(slope);for(let j=0;j<3;j++){const z=center(x)+side*(waterHalf(x)+.57+j*.93);box('staggered-slate',x+(j%2)*.29,.003,z,.74,.006,.87,(i+j)%6?mats.paving:mats.paving2,false,rot)}
box('stone-coping',x,.047,center(x)+side*waterHalf(x),.77,.09,.19,mats.base,true,rot)}
}
grid('canal-bed',xs.map(x=>[[x,-.39,center(x)-waterHalf(x)],[x,-.39,center(x)+waterHalf(x)]]),mats.bank);
grid('jade-canal-surface',xs.map(x=>[[x,-.125,center(x)-waterHalf(x)],[x,-.125,center(x)+waterHalf(x)]]),mats.water,false,true);
mats.water.alpha=1;mats.water.disableDepthWrite=false;
// Hero stone bridge: exact walkable, continuous deck profile, no water shortcuts.
const rows=Array.from({length:bridgeSegments+1},(_,i)=>{const z=-bridgeEnd+2*bridgeEnd*i/bridgeSegments;return [[-bridgeHalf,bridgeZ(z)+.004,z],[bridgeHalf,bridgeZ(z)+.004,z]]});
grid('arch-bridge-deck',rows,mats.base,true,true);
for(const side of [-1,1]){
const p=[],idx=[];for(let i=0;i<=bridgeSegments;i++){const z=-bridgeEnd+2*bridgeEnd*i/bridgeSegments,y=bridgeZ(z);p.push(side*bridgeHalf,y,z,side*bridgeHalf,Math.min(y-.09,-.28+.64*Math.sqrt(Math.max(0,1-(z/1.65)**2))),z)}for(let i=0;i<bridgeSegments;i++){const a=i*2,b=a+2;idx.push(a,a+1,b,a+1,b+1,b)}const q=custom('stone-arch-side',p,idx,mats.base,true);q.material.backFaceCulling=false;
for(let j=0;j<9;j++){const z=-2.55+j*5.1/8;box('bridge-baluster',side*(bridgeHalf-.08),bridgeZ(z)+.19,z,.14,.38,.14,mats.base,true)}
tube('bridge-parapet',Array.from({length:29},(_,i)=>{const z=-2.65+i*5.3/28;return [side*(bridgeHalf-.08),bridgeZ(z)+.39,z]}),Array(29).fill(.072),mats.base,true);
}
// Weathered masonry, carved lotus finials and irregular moss on the OUTER face only.
const moss=mat('old-bridge-moss','#748c63',.02),mossDark=mat('old-bridge-moss-shadow','#526d50',.02),stoneLight=mat('carved-old-stone','#b0b9aa',.02);
for(const side of [-1,1]){
for(let i=0;i<17;i++){const z=-2.40+i*.30,y=bridgeZ(z)-.055-.035*Math.sin(i*2.3);box('aged-bridge-masonry',side*(bridgeHalf+.003),y,z,.014,.045,.19,i%3===0?mossDark:moss,false)}
for(const z of [-2.52,2.52]){const x=side*1.19,y=bridgeZ(z);box('bridge-carved-end-pier',x,y+.23,z,.19,.46,.21,mats.base,true);orb('bridge-lotus-finial',x,y+.51,z,.105,.075,.105,stoneLight,true,4)}
for(const z of [-1.65,0,1.65]){const q=box('bridge-carved-diamond',side*1.194,bridgeZ(z)+.22,z,.028,.115,.115,stoneLight);q.rotation.x=Math.PI/4}
}
for(let i=0;i<12;i++){const z=-2.5+i*5/11;const y=bridgeZ(z)+.007;box('bridge-worn-joint',0,y,z,1.92,.004,.014,mats.paving2)}
// Distinct whitewashed waterfront houses: continuous curved double roofs and timber lattice.
function roof(x,z,w,d,y,rise){
for(const sign of [-1,1]){
const rows=Array.from({length:11},(_,i)=>{const u=i/10,xx=x-w*.49+w*.98*u;return Array.from({length:9},(_,j)=>{const t=j/8;return [xx,y+rise*(1-t)+.15*t*t+.10*Math.pow(Math.abs(2*u-1),5)*t,z+sign*d*.59*t]})});
const q=grid('curved-black-tile-roof',rows,mats.roof,true);q.material.backFaceCulling=false;
tube('upturned-eave',rows.map(r=>r.at(-1)),Array(11).fill(.055),mats.edge,true);
for(let i=0;i<=4;i++){const xx=x-w*.46+w*.92*i/4;const u=(xx-(x-w*.49))/(w*.98);tube('tile-rib',Array.from({length:7},(_,j)=>{const t=j/6;return [xx,y+rise*(1-t)+.15*t*t+.10*Math.pow(Math.abs(2*u-1),5)*t+.018,z+sign*d*.59*t]}),Array(7).fill(.022),mats.edge)}
}
tube('roof-ridge',[[x-w*.515,y+rise+.13,z],[x-w*.36,y+rise+.045,z],[x+w*.36,y+rise+.045,z],[x+w*.515,y+rise+.13,z]],[.06,.075,.075,.06],mats.edge,true)
}
// Uneven roofline, north-side whitewashed residences, south-side covered shops.
const shopSpecs=[{i:3,name:'茶肆',kind:'tea',tone:'#97664b'},{i:4,name:'布庄',kind:'cloth',tone:'#507f81'},{i:9,name:'伞铺',kind:'umbrella',tone:'#ad7752'},{i:5,name:'灯坊',kind:'lantern',tone:'#936050'}],shopSigns=[],shopMats={brick:mat('warm-plaster','#d9c4a1'),paint:mat('muted-ink','#537572'),red:mat('lacquer-red','#a65d49'),blue:mat('indigo-cloth','#527c90'),jade:mat('celadon','#81a98a'),bamboo:mat('bamboo','#b2a179')};
const houses=[[-15,-1,3.9,3.0,2.4],[-10.8,-1,3.6,2.7,3.15],[-6.5,-1,4.2,3.0,2.2],[-1.9,-1,3.0,2.8,3.3],[2.0,-1,3.5,2.8,2.45],[6.3,-1,4.0,3.1,2.9],[11.0,-1,3.5,2.8,2.35],[-13,1,4.3,2.9,2.75],[-7.7,1,3.6,2.7,2.25],[2.8,1,3.8,2.8,2.5],[13.5,1,3.8,2.9,3.0]];
for(const [i,a] of houses.entries()){
const [x,side,w,d,h]=a,oldZ=center(x)+side*(waterHalf(x)+2.88+d/2+(i%3)*.18),z=oldZ+(i===9?side*.85:0),front=-side,f=z+front*d/2;
legacyFootprints.push({x,z:oldZ,w,d});
buildings.push({x,z,w,d,h:h+1});blockRect('house-'+i,x,z,w+.18,d+.16);blockRect('facade-'+i,x,f+front*.22,w,.54);
box('house-plinth',x,.13,z,w+.18,.26,d+.16,mats.base,true);box('white-wall',x,h/2+.23,z,w,h,d,mats.wall,true);
for(const sign of [-1,1]){box('corner-post',x+sign*(w/2-.055),h/2+.23,f+front*.025,.11,h,.10,mats.dark,true);
// Stepped gable walls form the characteristic horse-head silhouette.
const gx=x+sign*w*.502;for(let step=0;step<3;step++){const width=d*(1.16-step*.32),gy=h+.21+(step+.5)*.32;box('horse-head-gable',gx,gy,z,.17,.32,width,mats.wall,true);if(step===2)box('gable-black-cap',gx,gy+.18,z,.24,.055,width+.10,mats.edge,true);else{const inner=d*(1.16-(step+1)*.32);for(const side of [-1,1])box('gable-stepped-tread',gx,gy+.18,z+side*(width+inner)/4,.24,.055,(width-inner)/2+.05,mats.edge,true)}}}
box('base-beam',x,.32,f+front*.05,w,.16,.13,mats.wood,true);box('lintel',x,h+.08,f+front*.05,w,.16,.13,mats.dark,true);
const dx=x-w*.28;box('door',dx,.96,f+front*.06,.76,1.43,.11,mats.dark,true);box('door-seam',dx,.96,f+front*.124,.027,1.32,.018,mats.wood);
for(const wx of [x+w*.04,x+w*.31]){box('window-frame',wx,1.42,f+front*.07,.64,.75,.1,mats.dark,true);box('window-paper',wx,1.42,f+front*.13,.51,.62,.025,mats.gold);for(const v of [-.16,0,.16])box('lattice',wx+v,1.42,f+front*.16,.026,.62,.026,mats.dark);box('lattice-cross',wx,1.42,f+front*.16,.51,.028,.025,mats.dark)}
if(h>2.7){for(const wx of [x-.63,x+.63]){box('upper-window',wx,h-.48,f+front*.08,.48,.54,.08,mats.dark,true);box('upper-paper',wx,h-.48,f+front*.13,.36,.42,.025,mats.gold)}}
roof(x,z,w,d,h+.21,.64+(i%3)*.10);
if(i%3===0||side===1){const lx=dx+.66;box('lantern-arm',lx,2.08,f+front*.24,.08,.08,.47,mats.dark,true);orb('amber-lantern',lx,1.79,f+front*.46,.14,.22,.14,mats.gold,true,5);box('lantern-tassel',lx,1.49,f+front*.46,.03,.12,.03,mats.wood)}
if(side===1){const az=f+front*.52;for(const u of [-1,1]){const px=x+u*w*.43;box('arcade-post',px,1.05,az,.12,2.1,.12,mats.wood,true);blockRect('arcade-post-'+i,px,az,.12,.12)}const rr=Array.from({length:9},(_,i)=>{const xx=x-w*.54+w*1.08*i/8;return [[xx,2.35,f],[xx,2.06,az+front*.32]]});const aw=grid('shop-awning',rr,mats.roof,true);aw.material.backFaceCulling=false}
const shop=shopSpecs.find(v=>v.i===i);if(shop){
const signX=shop.kind==='lantern'?x-.65:x,signZ=f+front*(shop.kind==='umbrella'?.90:.185),signY=shop.kind==='umbrella'?2.07:Math.min(h-.20,2.15),signW=shop.kind==='lantern'?w*.46:w*.65;box('shop-sign-wood',signX,signY,signZ,signW,.34,.11,shopMats.red,true);
shopSigns.push({name:shop.name,kind:shop.kind,x:signX,y:signY,z:signZ+front*.066,width:signW-.07,front,tone:shop.tone});
// Painted plinths and local timber variation change the façade rather than adding another identical white wall.
for(const u of [-1,1])box('shop-pigment-plinth',x+u*w*.36,.57,f+front*.084,w*.20,.50,.035,shopMats.brick);
if(shop.kind==='cloth'){for(let j=0;j<4;j++)box('indigo-hanging-cloth',x-w*.36+j*.23,1.66,f+front*.19,.18,.68+(j%2)*.14,.035,j%2?shopMats.blue:shopMats.jade)}
if(shop.kind==='tea'){for(let j=0;j<4;j++)box('bamboo-window-blind',x+w*.15,1.63+j*.065,f+front*.20,.88,.038,.024,shopMats.bamboo)}
if(shop.kind==='umbrella'){for(let j=0;j<3;j++){const q=box('folded-umbrella-display',x+w*.28+j*.12,.81,f+front*.22,.075,.62,.07,j%2?shopMats.red:shopMats.bamboo);q.rotation.z=.20-j*.13}}
if(shop.kind==='lantern')for(let j=0;j<3;j++)orb('lantern-shop-display',x-w*.25+j*.28,1.76,f+front*.23,.10,.16,.10,j%2?shopMats.red:mats.gold,false,4);
}
}
// Secondary courtyard silhouettes close the visibly empty outer banks.
// All scenery is beyond relative q=5.5; it never changes the playable strip.
const courtyardMats={wall:mat('courtyard-lime','#d6ddd0',.02),roof:mat('courtyard-slate','#53686a',.04),wallShade:mat('courtyard-base','#9eaaa0',.03),leaf:mat('courtyard-foliage','#809d80',.01)};
for(const [i,row] of [[-22,1,4.6,2.9,2.5],[-16.8,1,4.1,3.3,3.2],[-11.5,1,4.7,2.7,2.2],[-5.8,1,4.6,3.4,3.1],[.2,1,4.9,3.3,2.9],[6.1,1,4.4,3.1,2.5],[11.9,1,4.2,3.4,3.3],[-18,-1,4.6,3.0,2.8],[-10.3,-1,4.9,3.2,3.0],[-4.7,-1,4.3,3.5,2.6],[4.3,-1,4.7,3.2,3.1],[12.7,-1,4.5,3.4,2.6]].entries()){
const [x,side,w,d,h]=row,z=center(x)+side*(8.1+(i%3)*.46+d/2),f=z-side*d/2;
buildings.push({x,z,w,d,h:h+1.0});
box('courtyard-foundation',x,.08,z,w+.16,.26,d+.12,courtyardMats.wallShade);
box('courtyard-white-wall',x,h/2+.18,z,w,h,d,courtyardMats.wall);
for(const sign of [-1,1]){
const rows=Array.from({length:7},(_,j)=>{const xx=x-w*.49+w*.98*j/6;return Array.from({length:5},(_,k)=>{const t=k/4;return [xx,h+.18+.83*(1-t)+.10*t*t,z+sign*d*.58*t]})});
const q=grid('courtyard-distant-roof',rows,courtyardMats.roof);q.material.backFaceCulling=false;
const gx=x+sign*w*.50;for(let k=0;k<3;k++){const width=d*(1.16-k*.32),gy=h+.18+(k+.5)*.32;box('courtyard-gable',gx,gy,z,.15,.32,width,courtyardMats.wall);if(k===2)box('courtyard-gable-cap',gx,gy+.18,z,.21,.055,width+.08,courtyardMats.roof)}
}
for(const wx of [x-w*.26,x+w*.25]){box('courtyard-window',wx,1.36,f-side*.055,.48,.58,.065,mats.dark);box('courtyard-window-paper',wx,1.36,f-side*.095,.35,.45,.015,mats.gold)}
// Behind the reachable path, close courtyard openings with capped low plaster walls.
if(i%2===0){const qz=center(x)+side*6.1;box('courtyard-garden-wall',x,.57,qz,w*.85,1.18,.22,courtyardMats.wall);box('courtyard-wall-cap',x,1.19,qz,w*.88,.10,.34,courtyardMats.roof);
for(let j=0;j<3;j++){const xx=x-w*.32+j*w*.32,zz=qz+side*.64;orb('courtyard-shrub',xx,.39,zz,.46,.43,.41,courtyardMats.leaf,false,4)}}
}
// Wispy willow curtains: rooted curved branches, thin drooping leaf ribbons, open sight corridors.
for(const [x,side,scale] of [[10.5,-1,.95],[-4.8,1,1.05],[6.6,-1,.82],[-10.8,1,1.0]]){
const z=center(x)+side*(waterHalf(x)+2.45),s=scale;blockRect('willow-trunk',x,z,.34*s,.34*s);
tube('willow-trunk',[[x,0,z],[x-.16*s,1.0*s,z],[x+.10*s,2.0*s,z],[x+.25*s,2.8*s,z]],[.16*s,.13*s,.075*s,.025*s],mats.trunk,true);
for(let i=0;i<9;i++){const a=i*2.39996,dx=Math.cos(a)*.94*s,dz=Math.sin(a)*.88*s,top=[x+dx,2.6*s+(i%3)*.15*s,z+dz];tube('willow-branch',[[x,1.65*s,z],[x+dx*.60,2.4*s,z+dz*.60],top],[.048*s,.032*s,.013*s],mats.trunk,true);
for(let j=0;j<5;j++){const xx=top[0]+(j-2)*.15*s,zz=top[2]+.15*Math.sin(j*3.5)*s,L=(.95+rand()*.55)*s;const rows=Array.from({length:7},(_,k)=>{const t=k/6,cx=xx+.12*s*Math.sin(t*2.6+j),cz=zz+.11*s*Math.sin(t*3.0+i),y=top[1]-L*t,half=.045*s*Math.sin(Math.PI*(.12+.80*t));return [[cx-half,y,cz],[cx+half,y,cz]]});const q=grid('willow-leaf-curtain',rows,j%2?mats.leaf:mats.leaf2,false,false);q.material.backFaceCulling=false}
}}
// Continuous layered hill silhouettes instead of isolated spherical hills.
function ridgeHeight(x,z){const u=Math.max(0,Math.min(1,(-z-8.6)/13)),a=Math.sin(x*.235+.8),b=Math.sin(x*.413-1.2),c=Math.cos(x*.106+1.7);return -.008+u*(2.5+1.2*a+.65*b+1.2*c)+1.7*Math.sin(Math.PI*u)**2*(.7+.3*Math.cos(x*.31+u*4))}
for(let layer=0;layer<3;layer++){const rows=Array.from({length:7},(_,j)=>{const z=-8.6-(layer*6+j)*.78;return Array.from({length:37},(_,i)=>{const x=-36+i*2;return [x,ridgeHeight(x,z),z]})});grid('continuous-misty-ridge-'+layer,rows,layer===0?mats.hill:mats.hill2,false,true)}
for(let layer=0;layer<2;layer++){const rows=Array.from({length:7},(_,j)=>{const x=-27-layer*8-j*1.2;return Array.from({length:31},(_,i)=>{const z=-30+i*2,u=j/6,h=(2.8+1.5*Math.sin(z*.19+layer)+.85*Math.cos(z*.44))*Math.sin(u*Math.PI/2);return [x,h,z]})});grid('longitudinal-distant-hills',rows,layer?mats.hill2:mats.hill,false,true)}

// A quiet oil-paper umbrella bearer, anchored outside the main walking lane.
const lifeMats={skin:mat('villager-skin','#edc6a0',.02),hair:mat('villager-hair','#4c4239'),teal:mat('villager-teal','#557f79'),cream:mat('villager-cream','#d4b987'),rose:mat('villager-rose','#ae7769'),ink:mat('villager-shoes','#494f4c'),paper:mat('oil-paper-amber','#e6c98b',.03,.08),rib:mat('umbrella-bamboo','#8f7351'),hat:mat('boatman-hat','#c0a475')};
const umbrellaX=7.95,umbrellaZ=center(umbrellaX)-4.07;
blockRect('umbrella-person',umbrellaX,umbrellaZ,.34,.34);
orb('umbrella-robe',umbrellaX,.43,umbrellaZ,.19,.40,.15,lifeMats.rose,true,5);
orb('umbrella-head',umbrellaX,.92,umbrellaZ,.16,.16,.15,lifeMats.skin,true,5);
orb('umbrella-hair',umbrellaX,1.035,umbrellaZ,.164,.07,.151,lifeMats.hair,true,5);
for(const u of [-1,1])orb('umbrella-shoe',umbrellaX+u*.09,.055,umbrellaZ+.04,.072,.055,.11,lifeMats.ink,true,4);
tube('umbrella-held-handle',[[umbrellaX+.17,.59,umbrellaZ+.08],[umbrellaX+.17,1.59,umbrellaZ+.08]],[.018,.018],lifeMats.rib,true);
orb('umbrella-hand',umbrellaX+.17,.71,umbrellaZ+.08,.065,.063,.064,lifeMats.skin,true,4);
const ux=umbrellaX+.17,uz=umbrellaZ+.08,uy=1.62;
const umbrellaRows=Array.from({length:17},(_,i)=>{const a=i*Math.PI/8;return Array.from({length:5},(_,j)=>{const r=.58*j/4;return [ux+r*Math.cos(a),uy+.24*(1-(r/.58)**1.65),uz+r*Math.sin(a)]})});
const uq=grid('oil-paper-umbrella-canopy',umbrellaRows,lifeMats.paper,true,true);uq.material.backFaceCulling=false;
for(let i=0;i<8;i++){const a=i*Math.PI/4;tube('umbrella-ribs',Array.from({length:5},(_,j)=>{const r=.58*j/4;return [ux+r*Math.cos(a),uy+.24*(1-(r/.58)**1.65)-.012,uz+r*Math.sin(a)]}),Array(5).fill(.009),lifeMats.rib,false)}
// Fixed original local art batches; moving boat and rain use separate bounded allocations.
for(const [key,g] of groups){const q=B.Mesh.MergeMeshes(g.meshes,true,true);if(!q)throw Error('merge '+key);q.name='JIANGNAN_ART_'+key;q.material=g.material;q.isPickable=false;q.receiveShadows=g.material!==mats.wall;if(g.cast)shadow.addShadowCaster(q);staticMeshes.push(q)}
const boatRoot=new B.TransformNode('JIANGNAN_BOAT',scene),boatMeshes=[],signMeshes=[];
// Small procedural sign paintings: real icons remain legible even without a CJK system font.
for(const spec of shopSigns){const tex=new B.DynamicTexture('painted-sign-'+spec.kind,{width:384,height:96},scene,false),ctx=tex.getContext();ctx.fillStyle=spec.tone;ctx.fillRect(0,0,384,96);ctx.strokeStyle='#dfc49a';ctx.lineWidth=3;ctx.strokeRect(5,5,374,86);ctx.strokeStyle='#f3dfb9';ctx.fillStyle='#f3dfb9';ctx.lineWidth=5;ctx.beginPath();if(spec.kind==='tea'){ctx.moveTo(30,40);ctx.lineTo(85,40);ctx.lineTo(77,70);ctx.lineTo(40,70);ctx.closePath();ctx.stroke();ctx.beginPath();ctx.arc(88,49,13,-Math.PI/2,Math.PI/2);ctx.stroke();ctx.beginPath();ctx.moveTo(42,30);ctx.quadraticCurveTo(55,16,48,9);ctx.stroke()}else if(spec.kind==='umbrella'){ctx.arc(58,53,31,Math.PI,2*Math.PI);ctx.stroke();ctx.beginPath();ctx.moveTo(58,22);ctx.lineTo(58,77);ctx.quadraticCurveTo(72,84,76,72);ctx.stroke()}else if(spec.kind==='cloth'){ctx.strokeRect(32,22,55,56);for(let i=0;i<4;i++){ctx.beginPath();ctx.moveTo(36,31+i*12);ctx.lineTo(83,31+i*12);ctx.stroke()}}else{ctx.ellipse(58,49,26,32,0,0,Math.PI*2);ctx.stroke();ctx.beginPath();ctx.moveTo(58,12);ctx.lineTo(58,88);ctx.stroke()}ctx.font='bold 48px "Noto Sans CJK SC", "Microsoft YaHei", sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(spec.name,234,48);tex.update();const m=new B.StandardMaterial('sign-'+spec.kind,scene);m.diffuseTexture=tex;m.emissiveColor=C('#b3a38b').scale(.24);m.specularColor=B.Color3.Black();m.backFaceCulling=false;const q=B.MeshBuilder.CreatePlane('shop-sign-painted-'+spec.kind,{width:spec.width,height:.31},scene);q.position.set(spec.x,spec.y,spec.z);q.rotation.y=spec.front===1?0:Math.PI;q.material=m;q.isPickable=false;signMeshes.push(q)}
function boatBox(n,x,y,z,w,h,d,m){const q=B.MeshBuilder.CreateBox(n,{width:w,height:h,depth:d},scene);q.position.set(x,y,z);q.parent=boatRoot;q.material=m;q.isPickable=false;boatMeshes.push(q);return q}
const hull=B.MeshBuilder.CreateSphere('boat-hull',{diameter:1,segments:10},scene);hull.scaling.set(3.02,.34,.91);hull.position.y=.04;hull.parent=boatRoot;hull.material=mats.boat;boatMeshes.push(hull);
boatBox('boat-deck',0,.12,0,2.70,.09,.77,mats.wood);
for(const x of [-.30,.48])for(const z of [-.37,.37])boatBox('awning-post',x,.48,z,.055,.67,.055,mats.dark);
const ap=[],ai=[];for(const x of [-.34,.53])for(let i=0;i<=12;i++){const a=i*Math.PI/12;ap.push(x,.68+.26*Math.sin(a),.42*Math.cos(a))}for(let i=0;i<12;i++)ai.push(i,i+13,i+1,i+1,i+13,i+14);const an=[];B.VertexData.ComputeNormals(ap,ai,an);const aw=new B.Mesh('black-arched-awning',scene),av=new B.VertexData();av.positions=ap;av.indices=ai;av.normals=an;av.applyToMesh(aw);aw.parent=boatRoot;aw.material=mats.awning;aw.material.backFaceCulling=false;boatMeshes.push(aw);
function lifeOrb(name,x,y,z,sx,sy,sz,material,parent=boatRoot){const q=B.MeshBuilder.CreateSphere(name,{diameter:1,segments:4},scene);q.scaling.set(2*sx,2*sy,2*sz);q.position.set(x,y,z);q.parent=parent;q.material=material;q.isPickable=false;boatMeshes.push(q);return q}
function boatPerson(name,x,z,seated,cloth){const root=new B.TransformNode(name,scene);root.parent=boatRoot;root.position.set(x,.165,z);const bh=seated?.20:.34,head=seated?.38:.61;
lifeOrb(name+'-robe',0,bh,0,.13,seated?.15:.28,.105,cloth,root);lifeOrb(name+'-head',0,head,0,.11,.12,.105,lifeMats.skin,root);lifeOrb(name+'-hair',0,head+.085,0,.112,.052,.106,lifeMats.hair,root);
for(const d of [-1,1]){lifeOrb(name+'-foot',d*.07,.035,.06,.058,.035,.09,lifeMats.ink,root);lifeOrb(name+'-arm',d*.13,bh+.025,.055,.045,.10,.045,cloth,root)}
return root}
const boatman=boatPerson('JIANGNAN_BOATMAN',1.00,0,false,lifeMats.teal);
lifeOrb('boatman-bamboo-hat',0,.74,0,.18,.043,.18,lifeMats.hat,boatman);
boatBox('tourist-stern-seat',-.98,.19,0,.29,.05,.46,mats.wood);boatBox('tourist-aft-seat',-.55,.19,0,.29,.05,.46,mats.wood);
const tourist1=boatPerson('JIANGNAN_TOURIST_A',-.98,0,true,lifeMats.cream),tourist2=boatPerson('JIANGNAN_TOURIST_B',-.55,-.05,true,lifeMats.rose);
// Hand/pole share a pivot. A gentle bounded rowing gesture; no movement during reduced motion.
const polePivot=new B.TransformNode('BOATMAN_GRIP',scene);polePivot.parent=boatman;polePivot.position.set(.02,.38,.16);
const pole=B.MeshBuilder.CreateCylinder('bamboo-punting-pole',{height:1.48,diameter:.028,tessellation:6},scene);pole.parent=polePivot;pole.position.y=-.28;pole.material=lifeMats.rib;pole.isPickable=false;boatMeshes.push(pole);
lifeOrb('boatman-gripping-hand',0,0,0,.052,.052,.052,lifeMats.skin,polePivot);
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
// Original mesh bind radius plus conservative gait/rotation allowance. No point-only collision.
let bindRadius=0;for(const o of parts){const v=o.mesh.getVerticesData(B.VertexBuffer.PositionKind);for(let i=0;i<v.length;i+=3)bindRadius=Math.max(bindRadius,Math.hypot(v[i],v[i+2]))}playerRadius=bindRadius+.16;if(playerRadius>=.95)throw Error('player cannot fit bridge: '+playerRadius);if(!walkable(...startPos))throw Error('unsafe initial player clearance '+playerRadius);
let pos=[...startPos],vel=[0,0],yaw=-Math.PI/2,angle=1.75,targetAngle=1.75,pitch=.21,targetPitch=pitch,zoom=1,targetZoom=1,pan=[0,0,0],targetPan=[0,0,0],clock=0,prev=0,frames=0,rafSamples=[],requestedScale=1,cw0=0,ch0=0,lastMS=0,sky='day',menuOpen=false,joystick='floating',viewMode='orbit',stick=[0,0],stickId=null,stickOwner=null,stickOrigin=null,gesture=false,pinch=0;const pointers=new Map(),keys=new Set(),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),smooth=(k,dt)=>1-Math.exp(-k*dt);
const pad=$('pad'),knob=$('knob'),stage=$('stage');stage.dataset.joystick=joystick;
function setSky(v){sky=v;stage.dataset.sky=v;hemi.intensity=v==='night'?.43:v==='dusk'?.68:.84;hemi.diffuse=C(v==='night'?'#b6cced':v==='dusk'?'#f2d8be':'#e0eae2');hemi.groundColor=C('#85948b');sun.intensity=v==='night'?.26:v==='dusk'?.49:.50;sun.diffuse=C(v==='night'?'#abc2e3':v==='dusk'?'#f6d8b8':'#eef0e5');mats.gold.emissiveColor=C('#ffd18a').scale(v==='night'?1.30:v==='dusk'?.88:.23);mats.water.diffuseColor=C(v==='night'?'#496e78':v==='dusk'?'#739391':'#75a49a');mats.glint.emissiveColor=C(v==='night'?'#cbb995':v==='dusk'?'#dfc79c':'#b9ddd0').scale(v==='night'?.68:v==='dusk'?.48:.32);rain.alpha=v==='night'?.72:v==='dusk'?.57:.45;scene.fogDensity=v==='night'?.031:v==='dusk'?.030:.039;scene.fogColor=C(v==='night'?'#536b76':v==='dusk'?'#bdc2bc':'#cfdbd5');$('skyMode').textContent={day:'烟雨',dusk:'暮雨',night:'夜雨'}[v]}
setSky('day');
// WORLD FREEDOM II: portable, validated clock snapshot; no global persistent preference mutation.
const makeFreedomClock=(start)=>{const cycle=120,keys=['day','dusk','night'];let mode='auto',epoch=Date.now()-start*1000,fixed='day',held=start,last=Date.now();function restore(q){if(!q||q.cycle!==120||!['auto','fixed'].includes(q.mode)||!Number.isFinite(q.epoch)||q.epoch>Date.now()||Date.now()-q.epoch>86400000||!keys.includes(q.fixed)||!Number.isFinite(q.held)||q.held<0||q.held>=120)return false;mode=q.mode;epoch=q.epoch;fixed=q.fixed;held=q.held;return true}restore(window.CELESTIA_CLOCK_HANDOFF);function read(){const now=Date.now(),total=mode==='auto'?Math.max(0,(now-epoch)/1000):held,phase=total%120;return {cycle,mode,epoch,fixed,held,phase,total,dayCount:Math.floor(total/120),now}}function freeze(k){held=read().phase;fixed=k;mode='fixed'}function resume(){epoch=Date.now()-held*1000;mode='auto'}return {read,freeze,resume,restore}};
const worldClock=makeFreedomClock(40);window.celestiaClock=worldClock;
const cycleProfiles={},cycleBG=[["#c9dbd7","#e7e9db","#b6cdc5"],["#aeb9c1","#e6cbbb","#9fb9b7"],["#203343","#536b76","#6e8585"]];for(const v of ['day','dusk','night']){setSky(v);cycleProfiles[v]={h:hemi.intensity,s:sun.intensity,hemi:hemi.diffuse.clone(),sun:sun.diffuse.clone(),fog:scene.fogColor.clone(),gold:mats.gold.emissiveColor.clone(),bg:cycleBG[['day','dusk','night'].indexOf(v)].map(C),water:mats.water.diffuseColor.clone(),glint:mats.glint.emissiveColor.clone(),rain:rain.alpha,density:scene.fogDensity}}setSky('day');
const cycleAnchors=[[0,'night'],[22.5,'night'],[30,'dusk'],[40,'day'],[77.5,'day'],[92.5,'dusk'],[105,'night'],[120,'night']],rgbClock=c=>'rgb('+c.asArray().map(v=>Math.round(Math.max(0,Math.min(1,v))*255)).join(',')+')';let lastFixed=null;
function updateFreedomSky(){const q=worldClock.read();if(q.mode==='fixed'){if(lastFixed!==q.fixed||sky!==q.fixed){setSky(q.fixed);stage.style.background='';lastFixed=q.fixed}$('skyMode').textContent='固定 · '+({day:'晴昼',dusk:'暮色',night:'星夜'}[q.fixed]);return}lastFixed=null;let i=0;while(i<cycleAnchors.length-2&&q.phase>cycleAnchors[i+1][0])i++;const [a,ka]=cycleAnchors[i],[b,kb]=cycleAnchors[i+1],u=Math.max(0,Math.min(1,(q.phase-a)/(b-a))),v=u*u*(3-2*u),A=cycleProfiles[ka],D=cycleProfiles[kb],mix=(x,y)=>x+(y-x)*v,col=(x,y)=>B.Color3.Lerp(x,y,v),phaseSky=v<.5?ka:kb;if(sky!==phaseSky)setSky(phaseSky);hemi.intensity=mix(A.h,D.h);sun.intensity=mix(A.s,D.s);hemi.diffuse=col(A.hemi,D.hemi);sun.diffuse=col(A.sun,D.sun);scene.fogColor=col(A.fog,D.fog);mats.gold.emissiveColor=col(A.gold,D.gold);mats.water.diffuseColor=col(A.water,D.water);mats.glint.emissiveColor=col(A.glint,D.glint);rain.alpha=mix(A.rain,D.rain);scene.fogDensity=mix(A.density,D.density);stage.style.background='linear-gradient(180deg,'+rgbClock(col(A.bg[0],D.bg[0]))+','+rgbClock(col(A.bg[1],D.bg[1]))+' 72%,'+rgbClock(col(A.bg[2],D.bg[2]))+')';$('skyMode').textContent='流转 · '+({day:'晴昼',dusk:'暮色',night:'星夜'}[sky])}
function clickFreedomSky(){const q=worldClock.read();if(q.mode==='auto')worldClock.freeze(sky);else if(q.fixed==='night')worldClock.resume();else worldClock.freeze(q.fixed==='day'?'dusk':'night');updateFreedomSky()}
window.freedomSkyState=()=>({...worldClock.read(),auto:worldClock.read().mode==='auto',cycleSeconds:120,elapsed:worldClock.read().phase,sky,hemi:hemi.intensity,sun:sun.intensity,sunColor:sun.diffuse.asArray(),background:stage.style.background});

function clearStick(){const id=stickId,owner=stickOwner;stickId=null;stickOwner=null;stickOrigin=null;stick=[0,0];knob.style.transform='';pad.classList.remove('engaged');pad.style.left='';pad.style.top='';pad.style.bottom='';if(id!==null&&owner?.hasPointerCapture(id))owner.releasePointerCapture(id)}
function release(){clearStick();const ids=[...pointers.keys()];pointers.clear();gesture=false;pinch=0;keys.clear();vel=[0,0];for(const id of ids)if(canvas.hasPointerCapture(id))canvas.releasePointerCapture(id)}
function moveStick(e){const p=platform.point(e.clientX,e.clientY),r=pad.clientWidth*.5-23,dx=(p[0]-stickOrigin[0])/r,dz=(p[1]-stickOrigin[1])/r,len=Math.hypot(dx,dz),m=Math.min(1,len),nx=len?dx/len:0,nz=len?dz/len:0,power=m<.12?0:(m-.12)/.88;knob.style.transform='translate('+nx*m*r+'px,'+nz*m*r+'px)';stick=[nx*power,nz*power]}
function inFloatingZone(p){const w=canvas.clientWidth,h=canvas.clientHeight;return p[0]>=0&&p[0]<Math.min(w*.32,220)&&p[1]>=Math.max(58,h-Math.min(h*.48,200))&&p[1]<=h}
function startStick(e,owner,p){if(stickId!==null||menuOpen||dream)return false;e.preventDefault();stickId=e.pointerId;stickOwner=owner;stickOrigin=p;if(joystick==='floating'){pad.style.left=(p[0]-pad.offsetWidth/2)+'px';pad.style.top=(p[1]-pad.offsetHeight/2)+'px';pad.style.bottom='auto';pad.classList.add('engaged')}owner.setPointerCapture(stickId);moveStick(e);return true}
pad.addEventListener('pointerdown',e=>{if(joystick!=='fixed'||e.button!==0)return;const r=pad.getBoundingClientRect();startStick(e,pad,platform.point(r.left+r.width/2,r.top+r.height/2))});
pad.addEventListener('pointermove',e=>{if(e.pointerId===stickId)moveStick(e)});for(const ev of ['pointerup','pointercancel','lostpointercapture'])pad.addEventListener(ev,e=>{if(e.pointerId===stickId)clearStick()});
const dist=()=>{const [a,b]=pointers.values();return a&&b?Math.hypot(a[0]-b[0],a[1]-b[1]):0},touchCenter=()=>{const [a,b]=pointers.values();return a&&b?[(a[0]+b[0])/2,(a[1]+b[1])/2]:null};
function panView(dx,dy){const s=2*5.6/zoom*Math.tan(camera.fov/2)/Math.max(1,canvas.clientHeight),ca=Math.cos(angle),sa=Math.sin(angle),sp=Math.sin(pitch),cp=Math.cos(pitch);targetPan[0]+=s*(-dx*ca-dy*sa*sp);targetPan[1]+=s*dy*cp;targetPan[2]+=s*(dx*sa-dy*ca*sp);const n=Math.hypot(...targetPan);if(n>8)targetPan=targetPan.map(v=>v*8/n)}
canvas.addEventListener('pointerdown',e=>{if(menuOpen||dream||pointers.size>=2||e.button!==0&&e.button!==2)return;e.preventDefault();const p=platform.point(e.clientX,e.clientY);if(joystick==='floating'&&e.button===0&&inFloatingZone(p)&&!pointers.size&&stickId===null&&startStick(e,canvas,p))return;if(!pointers.size)gesture=false;pointers.set(e.pointerId,p);canvas.setPointerCapture(e.pointerId);pinch=dist();if(pointers.size===2)gesture=true});
canvas.addEventListener('pointermove',e=>{if(e.pointerId===stickId){moveStick(e);return}const last=pointers.get(e.pointerId);if(!last)return;const p=platform.point(e.clientX,e.clientY),before=touchCenter();pointers.set(e.pointerId,p);if(pointers.size===2){const d=dist(),after=touchCenter();if(pinch>8&&d>8)targetZoom=clamp(targetZoom*d/pinch,.65,2.4);pinch=d;if(before&&after)panView(after[0]-before[0],after[1]-before[1]);return}if(gesture)return;if(viewMode==='pan'||e.buttons===2)panView(p[0]-last[0],p[1]-last[1]);else{targetAngle+=(last[0]-p[0])*.008;targetPitch=clamp(targetPitch+(p[1]-last[1])*.006,.08,1.15)}});
for(const ev of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(ev,e=>{if(e.pointerId===stickId)clearStick();pointers.delete(e.pointerId);if(!pointers.size){gesture=false;pinch=0}if(canvas.hasPointerCapture(e.pointerId))canvas.releasePointerCapture(e.pointerId)});
canvas.addEventListener('contextmenu',e=>e.preventDefault());canvas.addEventListener('wheel',e=>{e.preventDefault();if(dream)return;const d=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?canvas.clientHeight:1);targetZoom=clamp(targetZoom*Math.exp(-clamp(d,-600,600)*.0015),.65,2.4)},{passive:false});
const km={ArrowUp:'up',w:'up',W:'up',ArrowDown:'down',s:'down',S:'down',ArrowLeft:'left',a:'left',A:'left',ArrowRight:'right',d:'right',D:'right'};addEventListener('keydown',e=>{if(km[e.key]&&!menuOpen&&!dream){e.preventDefault();keys.add(km[e.key])}});addEventListener('keyup',e=>{if(km[e.key])keys.delete(km[e.key])});
addEventListener('blur',release);addEventListener('celestia-layout-change',release);document.addEventListener('visibilitychange',()=>{if(document.hidden){release();prev=0}});
function showMenu(v){if(v)release();menuOpen=v;$('settingsMenu').hidden=!v;$('menuOpen').setAttribute('aria-expanded',String(v))}
function resetView(){targetAngle=angle+Math.atan2(Math.sin(1.75-angle),Math.cos(1.75-angle));targetPitch=.21;targetZoom=1;targetPan=[0,0,0];viewMode='orbit';$('panMode').textContent='旋转'}
$('viewReset').onclick=resetView;$('menuOpen').onclick=()=>showMenu(true);$('menuClose').onclick=()=>showMenu(false);$('skyMode').onclick=clickFreedomSky;$('panMode').onclick=()=>{viewMode=viewMode==='orbit'?'pan':'orbit';$('panMode').textContent=viewMode==='orbit'?'旋转':'平移';$('panMode').setAttribute('aria-pressed',String(viewMode==='pan'))};$('joystickMode').onclick=()=>{release();joystick=joystick==='floating'?'fixed':'floating';stage.dataset.joystick=joystick;$('joystickMode').textContent=joystick==='fixed'?'固定':'跟手'};$('full').onclick=()=>{showMenu(false);void platform.fullscreen()};$('reset').onclick=()=>{release();pos=[...startPos];followX=pos[0];followZ=pos[1];yaw=-Math.PI/2;rig.reset();resetView();showMenu(false);rippleBlend=rippleTarget=0};
function zone(){const [x,z]=pos;if(bridgeAt(x,z))return '青石桥 · 听雨';if(bankQ(x,z)< -2)return '白墙黛瓦 · 人家';if(Math.abs(bankQ(x,z))<2.5)return '河埠 · 观水';return '青石长街 · 漫游'}
let location='',dream=false,dreamCount=0;let followX=startPos[0],followZ=startPos[1];function setDream(v){if(dream===v)return;release();if(v){showMenu(false);dreamCount++}dream=v;stage.dataset.dream=String(v);$('dreamExit').hidden=!v} $('dreamMode').onclick=()=>setDream(true);$('dreamExit').onclick=()=>setDream(false);addEventListener('keydown',e=>{if(dream&&e.key==='Escape'){e.preventDefault();setDream(false)}});

// Original deterministic drizzle PCM, one bounded looping source, trusted gesture unlock.
let rainCtx=null,rainGain=null,rainAnalyser=null,rainSource=null,rainOn=true,rainStats=null;
function rainBuffer(ctx){const buf=ctx.createBuffer(1,Math.round(ctx.sampleRate*5.2),ctx.sampleRate),p=buf.getChannelData(0);let seed=51241,low=0,mid=0,drop=0,sum=0,peak=0;for(let i=0;i<p.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const n=seed/2147483648-1;low+=.014*(n-low);mid+=.12*(n-mid);drop*=.996;if(seed%1543===0)drop=.12;const fade=Math.min(1,i/(ctx.sampleRate*.08),(p.length-1-i)/(ctx.sampleRate*.08));p[i]=fade*(.19*(mid-low)+.035*n+drop*(n-mid));sum+=p[i]*p[i];peak=Math.max(peak,Math.abs(p[i]))}rainStats={rms:Math.sqrt(sum/p.length),peak,first:p[0],last:p[p.length-1],duration:buf.duration};return buf}
async function unlockRain(e){if(e&&!e.isTrusted||disposed||!rainOn||document.hidden)return;try{if(!rainCtx){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;rainCtx=new A();rainGain=rainCtx.createGain();rainGain.gain.value=.32;rainAnalyser=rainCtx.createAnalyser();rainAnalyser.fftSize=1024;rainGain.connect(rainAnalyser);rainAnalyser.connect(rainCtx.destination);rainSource=rainCtx.createBufferSource();rainSource.buffer=rainBuffer(rainCtx);rainSource.loop=true;rainSource.connect(rainGain);rainSource.start()}if(rainCtx.state==='suspended')await rainCtx.resume()}catch{}}
function rainAudioState(){let rms=0;if(rainAnalyser&&rainCtx?.state==='running'){const a=new Float32Array(rainAnalyser.fftSize);rainAnalyser.getFloatTimeDomainData(a);rms=Math.sqrt(a.reduce((s,x)=>s+x*x,0)/a.length)}return {on:rainOn,state:rainCtx?.state||'uninitialized',pcm:rainStats,outputRms:rms,loop:!!rainSource?.loop}}
addEventListener('pointerdown',unlockRain,{passive:true});addEventListener('keydown',unlockRain);
$('rainSound').onclick=e=>{if(!e.isTrusted)return;rainOn=!rainOn;$('rainSound').textContent=rainOn?'开启':'关闭';if(rainGain)rainGain.gain.setTargetAtTime(rainOn?.32:0,rainCtx.currentTime,.035);if(rainOn)void unlockRain(e)};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&rainCtx?.state==='running')void rainCtx.suspend().catch(()=>{});else if(!document.hidden&&rainOn&&rainCtx?.state==='suspended')void rainCtx.resume().catch(()=>{})});
function frame(t){if(disposed)return;const dt=prev?Math.min(.1,(t-prev)/1000):0;if(prev){rafSamples.push(t-prev);if(rafSamples.length>120)rafSamples.shift()}prev=t;clock+=dt;updateFreedomSky();angle+=(targetAngle-angle)*smooth(14,dt);pitch+=(targetPitch-pitch)*smooth(14,dt);zoom+=(targetZoom-zoom)*smooth(14,dt);pan=pan.map((v,i)=>v+(targetPan[i]-v)*smooth(14,dt));
let dx=Number(keys.has('right'))-Number(keys.has('left')),dz=Number(keys.has('down'))-Number(keys.has('up'));if(!dx&&!dz)[dx,dz]=stick;const mag=Math.hypot(dx,dz);if(mag>1){dx/=mag;dz/=mag}const x=dx*Math.cos(angle)+dz*Math.sin(angle),z=-dx*Math.sin(angle)+dz*Math.cos(angle),before=[...pos];for(let a=dt;a>1e-8;){const h=Math.min(a,1/120);a-=h;const k=smooth(mag?22:35,h);vel[0]+=(x*2.7-vel[0])*k;vel[1]+=(z*2.7-vel[1])*k;if(!mag&&Math.hypot(...vel)<.035)vel=[0,0];if(walkable(pos[0]+vel[0]*h,pos[1]))pos[0]+=vel[0]*h;else vel[0]=0;if(walkable(pos[0],pos[1]+vel[1]*h))pos[1]+=vel[1]*h;else vel[1]=0}const distance=Math.hypot(pos[0]-before[0],pos[1]-before[1]);if(mag){const a=Math.atan2(x,z);yaw+=clamp(Math.atan2(Math.sin(a-yaw),Math.cos(a-yaw)),-16*dt,16*dt)}
player.position.set(pos[0],.045+height(...pos),pos[1]);player.rotation.y=yaw;rig.pose(dt,distance,clock,distance>.0005,height);
const a=reduced?0:clock;const bx=-5.7+2.2*Math.sin(a*.19);boatRoot.position.set(bx,-.07+.018*Math.sin(a*1.3),center(bx)+.12*Math.cos(a*.32));boatRoot.rotation.y=-Math.atan((center(bx+.01)-center(bx-.01))/.02);boatRoot.rotation.z=.018*Math.sin(a*1.2);polePivot.rotation.x=.45+.16*Math.sin(a*1.2);polePivot.rotation.z=.18*Math.sin(a*1.2);tourist1.rotation.y=.12*Math.sin(a*.8);tourist2.rotation.y=-.12*Math.sin(a*.7);
for(let i=0;i<glints.length;i++){const q=glints[i],x=-14+28*((i/glints.length+a*.023)%1);q.position.set(x,-.115,center(x)+Math.sin(i*4.9)*1.01);q.scaling.x=.38+.26*(1+Math.sin(a*.7+i));}
rippleTarget=!menuOpen&&!document.hidden&&Math.abs(bankQ(...pos))<3.7?clamp((3.7-Math.abs(bankQ(...pos)))/1.3,0,1):0;rippleBlend=reduced?rippleTarget:rippleBlend+(rippleTarget-rippleBlend)*smooth(3.4,dt);
for(let i=0;i<rings.length;i++){const q=rings[i],u=reduced?.5:(a*.55+i*.2)%1,rad=.12+.34*u;const xx=clamp(pos[0]+(i-2)*.82,-12,12),zz=center(xx)+Math.sign(bankQ(...pos)||1)*(.60+(i%2)*.13);q.position.set(xx,-.115,zz);q.scaling.set(rad,1,rad);q.material.alpha=rippleBlend*(reduced?.23:.65*Math.sin(Math.PI*u));q.setEnabled(q.material.alpha>.005)}
for(let i=0;i<rainCount;i++){const p=rainSeeds[i],u=(p.q+a*p.v)%1,y=.18+6*(1-u),x=p.x+.26*u,z=p.z+.08*u;rainLines[i][0].set(x,y,z);rainLines[i][1].set(x+.055,y-.22,z+.015)}rain=B.MeshBuilder.CreateLineSystem('JIANGNAN_DRIZZLE',{lines:rainLines,instance:rain});rain.setEnabled(!reduced);
const cw=Math.max(1,canvas.clientWidth),ch=Math.max(1,canvas.clientHeight);requestedScale=platform.scale(cw,ch,rafSamples);if(cw!==cw0||ch!==ch0||Math.abs(engine.getHardwareScalingLevel()-1/requestedScale)>.0001){cw0=cw;ch0=ch;engine.setHardwareScalingLevel(1/requestedScale);engine.resize()}followX+=(pos[0]-followX)*smooth(7,dt);followZ+=(pos[1]-followZ)*smooth(7,dt);
const dir=V(Math.sin(angle)*Math.cos(pitch),Math.sin(pitch),Math.cos(angle)*Math.cos(pitch)),target=V(followX-Math.sin(angle)*1.25+pan[0],height(...pos)+1.10+pan[1],followZ-Math.cos(angle)*1.25+pan[2]),rad=5.6/Math.sqrt(zoom);if(physicalGap(target.x,target.z)<.20){target.x=pos[0];target.z=pos[1];target.y=height(...pos)+1.10;}
camera.fov=.86/Math.sqrt(zoom);let safeRad=rad;
// Avoid putting the eye inside house volumes, retain full orbit rather than clipping through a wall.
for(let d=.65;d<=rad;d+=.10){const p=target.add(dir.scale(d));if(buildings.some(b=>Math.abs(p.x-b.x)<b.w/2+.30&&Math.abs(p.z-b.z)<b.d/2+.30&&p.y>0&&p.y<b.h+.25)||(p.y<height(p.x,p.z)+.53&&Math.abs(p.x)>=1.05&&Math.abs(p.x)<=1.39&&Math.abs(p.z)<bridgeEnd)){safeRad=Math.max(.55,d-.20);break}}
camera.position.copyFrom(target.add(dir.scale(safeRad)));camera.position.y=Math.max(.65,camera.position.y);camera.setTarget(target);
const label=zone();if(label!==location){location=label;$('location').textContent=label}const start=performance.now();scene.render();lastMS=performance.now()-start;frames++;raf=requestAnimationFrame(frame)}
const gl=engine._gl;
window.jiangnanState=()=>({audio:rainAudioState(),safety:{radius:playerRadius,bindRadius,clearance:clearance(...pos)},life:{boatman:boatman.getAbsolutePosition().asArray(),tourists:[tourist1.getAbsolutePosition().asArray(),tourist2.getAbsolutePosition().asArray()],pole:polePivot.rotation.asArray(),umbrella:[ux,uy,uz],shops:shopSigns.map(v=>v.kind)},bridgePeak,frames,clock,position:[...pos],velocity:[...vel],walkable:walkable(...pos),surface:height(...pos),bridge:bridgeAt(...pos),camera:{mode:camera.mode,fov:camera.fov,position:camera.position.asArray(),target:camera.getTarget().asArray(),clear:!buildings.some(b=>Math.abs(camera.position.x-b.x)<b.w/2&&Math.abs(camera.position.z-b.z)<b.d/2&&camera.position.y>0&&camera.position.y<b.h)},river:{center:center(pos[0]),half:waterHalf(pos[0]),q:bankQ(...pos)},playerY:player.position.y,sky,angle,pitch,zoom,targetZoom,pan:[...pan],viewPointers:pointers.size,joystick,stick:[...stick],menuOpen,dream,dreamCount,location,quality:platform.quality,scale:requestedScale,canvas:[canvas.width,canvas.height],glError:gl.getError(),webGL:engine.webGLVersion,envTriangles:[...staticMeshes,...boatMeshes,...signMeshes,...glints,...rings].reduce((n,m)=>n+m.getTotalIndices()/3,0),meshCount:scene.meshes.length,materials:scene.materials.length,playerParts:parts.length,rain:{count:rainCount,enabled:rain.isEnabled(),first:rainLines[0].map(v=>v.asArray())},boat:boatRoot.position.asArray(),ripples:{blend:rippleBlend,target:rippleTarget,rings:rings.map(q=>({position:q.position.asArray(),scale:q.scaling.asArray(),alpha:q.material.alpha}))},layout:platform.layout,raf:[...rafSamples],lastMS,reduced,disposed});
window.jiangnanProbe=(x,z)=>({x,z,walkable:walkable(x,z),surface:height(x,z),bridge:bridgeAt(x,z),q:bankQ(x,z),half:waterHalf(x),house:legacyFootprints.some(b=>Math.abs(x-b.x)<b.w/2+.24&&Math.abs(z-b.z)<b.d/2+.24),safety:clearance(x,z),radius:playerRadius});
window.jiangnanSafetyEvidence=()=>({radius:playerRadius,bindRadius,legacyFootprints:legacyFootprints.map(b=>({...b})),blockers:blockers.map(b=>({...b})),deck:Array.from({length:bridgeSegments+1},(_,i)=>{const z=-bridgeEnd+i*2*bridgeEnd/bridgeSegments;return [z,bridgeZ(z)]}),actual:parts.map(o=>{const m=o.mesh,p=m.getPositionData(true,false),matrix=m.computeWorldMatrix(true);let radial=0;for(let i=0;i<p.length;i+=3){const v=B.Vector3.TransformCoordinates(V(p[i],p[i+1],p[i+2]),matrix);radial=Math.max(radial,Math.hypot(v.x-pos[0],v.z-pos[1]))}return {name:o.name,radial}}),boat:boatMeshes.map(m=>{const q=m.getBoundingInfo().boundingBox;m.computeWorldMatrix(true);return {name:m.name,parent:m.parent?.name,min:q.minimumWorld.asArray(),max:q.maximumWorld.asArray()}})});
window.jiangnanGeometry=()=>[...staticMeshes,...boatMeshes,...signMeshes,...glints,...rings].map(m=>{const p=m.getVerticesData(B.VertexBuffer.PositionKind),idx=m.getIndices();return {name:m.name,vertices:p.length/3,triangles:idx.length/3,finite:p.every(Number.isFinite),valid:idx.every(i=>i>=0&&i<p.length/3)}});
addEventListener('pagehide',()=>{if(disposed)return;disposed=true;release();cancelAnimationFrame(raf);if(rainCtx){void rainCtx.close().catch(()=>{});rainCtx=null;rainSource=null;rainGain=null;rainAnalyser=null}scene.dispose();engine.dispose();window.jiangnanDisposed=true},{once:true});raf=requestAnimationFrame(frame);platform.ready();
}catch(e){console.error(e);platform.fail(e);scene?.dispose();engine?.dispose()}})();
