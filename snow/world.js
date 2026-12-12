(async()=>{'use strict';
const B=BABYLON,$=id=>document.getElementById(id),canvas=$('view'),platform=window.CELESTIA_PLATFORM,V=(x,y,z)=>new B.Vector3(x,y,z),C=h=>B.Color3.FromHexString(h);let engine,scene,raf=0,disposed=false,sound=null,rabbit=null,tracks=null;
try{
engine=new B.Engine(canvas,true,{alpha:true,antialias:true,preserveDrawingBuffer:true,stencil:true,premultipliedAlpha:false},false);if(engine.webGLVersion!==2)throw Error('WebGL2 required');
scene=new B.Scene(engine);scene.useRightHandedSystem=true;scene.clearColor=new B.Color4(0,0,0,0);scene.ambientColor=C('#777a76').scale(.16);const camera=new B.FreeCamera('Snow Retreat orbit',V(7,11,14),scene);camera.mode=B.Camera.ORTHOGRAPHIC_CAMERA;camera.minZ=.1;camera.maxZ=180;scene.activeCamera=camera;
const hemi=new B.HemisphericLight('Winter sky',V(0,1,0),scene),sun=new B.DirectionalLight('Winter sunlight',V(-.55,-.85,-.4),scene);sun.position=V(9,17,7);sun.shadowMinZ=.1;sun.shadowMaxZ=46;sun.shadowOrthoScale=.12;
const shadow=new B.ShadowGenerator(1024,sun);shadow.usePercentageCloserFiltering=true;shadow.filteringQuality=B.ShadowGenerator.QUALITY_LOW;shadow.bias=.0008;shadow.normalBias=.018;
const mat=(name,hex,shine=.04,em=0)=>{const m=new B.StandardMaterial('SNOW_'+name,scene);m.diffuseColor=C(hex);m.specularColor=new B.Color3(shine,shine,shine);m.specularPower=28;m.emissiveColor=C(hex).scale(em);return m};
const mats={snow:mat('powder','#e9f2f3',.035,.045),snow2:mat('snow-cap','#f8fbf7',.03,.055),rock:mat('cliff','#7792a6'),rock2:mat('lower-cliff','#536f87'),path:mat('packed-snow','#b8ccd5'),ice:mat('frozen-lake','#91c7d6',.25,.045),iceEdge:mat('ice-edge','#c8e4e9',.16,.05),iceCrack:mat('ice-fissure','#b3dce4',.04,.08),bark:mat('timber','#83624f'),trim:mat('dark-timber','#524b4e'),plank:mat('cedar','#ac8162'),wall:mat('paper-wall','#f4e7d2'),roof:mat('roof-slate','#597486'),gold:mat('warm-light','#ffd294',.04,.6),bamboo:mat('bamboo-jade','#688d83'),joint:mat('bamboo-joint','#9ab4a0'),leaf:mat('winter-leaf','#739d98'),cloud:mat('cloud','#edf4f5',0,.18),stone:mat('hearth-stone','#8496a4'),ember:mat('ember','#ff9858',0,.8),flame:mat('warm-flame','#ffd38c',0,.9),flake:mat('snowflakes','#fffef7',0,.8)};
mats.flake.backFaceCulling=false;mats.leaf.backFaceCulling=false;
let seed=719031;const rand=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296};const groups=new Map(),dynamic=[],staticMeshes=[];
function group(m,material,cast=false){m.material=material;m.isPickable=false;const key=material.name+'|'+cast;if(!groups.has(key))groups.set(key,{material,cast,meshes:[]});groups.get(key).meshes.push(m);return m}
function box(name,x,y,z,w,h,d,m,cast=false,rot=0){const q=B.MeshBuilder.CreateBox(name,{width:w,height:h,depth:d},scene);q.position.set(x,y,z);q.rotation.y=rot;return group(q,m,cast)}
function orb(name,x,y,z,sx,sy,sz,m,cast=false,seg=6){const q=B.MeshBuilder.CreateSphere(name,{diameter:1,segments:seg},scene);q.scaling.set(sx*2,sy*2,sz*2);q.position.set(x,y,z);q.rotation.y=rand()*Math.PI*2;return group(q,m,cast)}
function custom(name,p,idx,material,cast=false,up=false){const n=[];B.VertexData.ComputeNormals(p,idx,n);if(up){let total=0;for(let i=1;i<n.length;i+=3)total+=n[i];if(total<0){for(let i=0;i<idx.length;i+=3)[idx[i+1],idx[i+2]]=[idx[i+2],idx[i+1]];B.VertexData.ComputeNormals(p,idx,n)}}const q=new B.Mesh(name,scene),v=new B.VertexData();v.positions=p;v.indices=idx;v.normals=n;v.uvs=new Float32Array(p.length/3*2);v.applyToMesh(q);return group(q,material,cast)}
function grid(name,rows,material,cast=false,up=true){const p=rows.flat(2),idx=[],w=rows[0].length;for(let j=0;j<rows.length-1;j++)for(let i=0;i<w-1;i++){const a=j*w+i,b=a+1,c=a+w,d=c+1;idx.push(a,c,b,b,c,d)}return custom(name,p,idx,material,cast,up)}

const rx=8.2,rz=6.3,TAU=Math.PI*2;
// Mode is configured before any scene-generation callback; expanded physics is activated only after the terrain exists.
const freedomEnabled=new URLSearchParams(window.location.search).get('freedom')!=='0';
let terrainMode='grounded',groundReady=false;
const expandedGround=()=>groundReady&&terrainMode==='grounded'&&freedomEnabled;
 const roamEnabled=new URLSearchParams(window.location.search).get('roam')!=='0';
 const wildEnabled=new URLSearchParams(window.location.search).get('wild')!=='0';
 const roamActive=()=>expandedGround()&&roamEnabled;
 const walkLimit=()=>expandedGround()?(roamEnabled?1.95:1.5):1;
 const pineSpecs=[[0,.27,1.72,.91],[1,.62,1.85,1.05],[2,1.24,1.79,.82],[3,2.18,1.78,1.12],[4,2.62,1.71,.88],[5,3.52,1.80,1.08],[6,4.58,1.78,.94],[7,5.43,1.78,1.10]];
 const birdSpecs=[[0,.94],[1,2.39]];
 const restEnabled=new URLSearchParams(window.location.search).get('rest')!=='0';
 const restSpecs=[{id:'listen',x:1.0,z:9.55,r:.75,title:'松间听雪',verse:'雪落无声，心自有归。'},{id:'mountain',x:-2.9,z:9.25,r:.75,title:'遥山有约',verse:'山远云轻，此刻便好。'}];
 const pineGuards=pineSpecs.map(([i,a,k,s])=>[rx*k*Math.cos(a),rz*k*Math.sin(a),.80*s+.23]);
 const birdGuards=birdSpecs.map(([i,a])=>[rx*1.59*Math.cos(a),rz*1.59*Math.sin(a),.75]);
const grove=[[-5.95,-2.4,1.05],[-5.95,2.25,1.05],[6.45,-2.6,1.0],[5.95,2.6,.9],[-1.1,-5.35,.85]];
const hx=2.75,hz=-2.75,px=-1.65,pz=-.05,prx=2.0,prz=1.43,seats=[[3.38,.1],[1.46,1.21],[2.50,1.38]],lanterns=[[-3.8,2.8],[5.15,1.5],[.3,-2.85]];
function bridgeAt(){return false}
function height(x,z){return expandedGround()?groundHeight(x,z):0}
function walkable(x,z){
 if(!Number.isFinite(x+z)||(x/(rx*walkLimit()-.40))**2+(z/(rz*walkLimit()-.40))**2>1)return false;
  if(roamActive()&&wildEnabled&&[pineGuards,birdGuards].some(g=>g.some(([a,b,r])=>Math.hypot(x-a,z-b)<r)))return false;
 if(restEnabled&&roamActive()&&restSpecs.some(p=>Math.hypot(x-p.x,z-p.z)<p.r))return false;
 if(((x-px)/(prx+.24))**2+((z-pz)/(prz+.24))**2<1)return false;
 if(Math.abs(x-hx)<1.88&&z>hz-1.58&&z<hz+1.7)return false;
 if(Math.hypot(x-2.1,z-.1)<.78||seats.some(([a,b])=>Math.hypot(x-a,z-b)<.48)||lanterns.some(([a,b])=>Math.hypot(x-a,z-b)<.35))return false;
 if(grove.some(([a,b,r])=>Math.hypot(x-a,z-b)<r+.18))return false;
 if(Math.abs(z-4.55)<.36&&Math.abs(Math.abs(x)-1.05)<.27)return false;
 return true;
}
function disk(name,x,y,z,a,b,material,segments=72){
 const p=[x,y,z],idx=[];for(let i=0;i<segments;i++){const q=i*TAU/segments;p.push(x+a*Math.cos(q),y,z+b*Math.sin(q))}for(let i=0;i<segments;i++)idx.push(0,1+i,1+(i+1)%segments);return custom(name,p,idx,material,false,true);
}
const iceAngles=Array.from({length:72},(_,i)=>Math.atan2((rz*Math.sin(i*TAU/72)-pz)/prz,(rx*Math.cos(i*TAU/72)-px)/prx));
{const p=[],idx=[],n=iceAngles.length;for(let i=0;i<n;i++){const a=i*TAU/n,b=iceAngles[i];p.push(rx*Math.cos(a),0,rz*Math.sin(a),px+(prx+.09)*Math.cos(b),0,pz+(prz+.09)*Math.sin(b))}for(let i=0;i<n;i++){const a=i*2,b=((i+1)%n)*2;idx.push(a,b,a+1,b,b+1,a+1)}custom('snow-deck-with-ice-basin',p,idx,mats.snow,false,true)}
// Continuous radial island side; open upper seam covered by the two banks. Bottom pole cap.
{const n=72,p=[],idx=[];for(let j=0;j<4;j++)for(let i=0;i<n;i++){const a=i*Math.PI*2/n,k=[1,.94,.72,.34][j],jitter=j===0?1:1+.06*Math.sin(i*2.9+j);p.push(Math.cos(a)*rx*k*jitter,[0,-.72,-1.72,-2.65][j]+(j?Math.sin(i*1.43)*.13:0),Math.sin(a)*rz*k*jitter)}for(let j=0;j<3;j++)for(let i=0;i<n;i++){const a=j*n+i,b=j*n+(i+1)%n,c=a+n,d=b+n;idx.push(a,b,c,b,d,c)}const pole=p.length/3;p.push(0,-3.1,0);for(let i=0;i<n;i++)idx.push(3*n+i,3*n+(i+1)%n,pole);const q=custom('island-cliff-shell',p,idx,mats.rock);q.material.backFaceCulling=false}

function limb(name,points,radii,m=mats.bark,cast=true,segments=8){const q=B.MeshBuilder.CreateTube(name,{path:points.map(p=>V(...p)),radiusFunction:i=>radii[i],tessellation:segments,cap:B.Mesh.CAP_ALL},scene);return group(q,m,cast)}
// A winding packed-snow loop around the lake, lodge and brazier: exact flat collision surface.
{const p=[],idx=[],n=100;for(let i=0;i<=n;i++){const a=i*TAU/n;for(const k of [-.36,.36])p.push((4.65+k)*Math.cos(a),.012,(3.8+k)*Math.sin(a))}for(let i=0;i<n;i++){const a=i*2;idx.push(a,a+2,a+1,a+1,a+2,a+3)}custom('snow-trail',p,idx,mats.path,false,true)}
{const p=[],idx=[],n=iceAngles.length;for(const a of iceAngles)p.push(px+(prx+.09)*Math.cos(a),0,pz+(prz+.09)*Math.sin(a),px+prx*Math.cos(a),.021,pz+prz*Math.sin(a));for(let i=0;i<n;i++){const a=i*2,b=((i+1)%n)*2;idx.push(a,b,a+1,b,b+1,a+1)}custom('ice-frost-rim',p,idx,mats.iceEdge,false,true)}
for(let i=0;i<7;i++){const a=i*TAU/7,r=.42+rand()*.35,points=[[px+Math.cos(a)*prx*.12,.024,pz+Math.sin(a)*prz*.12],[px+Math.cos(a+.16)*prx*r*.67,.024,pz+Math.sin(a+.16)*prz*r*.67],[px+Math.cos(a)*prx*r,.024,pz+Math.sin(a)*prz*r]];limb('ice-fine-crack',points,[.008,.012,.006],mats.iceCrack,false,5)}
// Sculpted segmented bamboo: tapered curved culms, pale joints, broad lanceolate leaves and snow caps.
function bamboo(x,z,h,lean){
 const n=5,pts=Array.from({length:n+1},(_,j)=>[x+lean*(j/n)**1.7,h*j/n,z+.12*(j/n)**2]);limb('snow-bamboo-culm',pts,pts.map((_,i)=>.078-.038*i/n),mats.bamboo,true,7);
 for(let j=1;j<n;j++){const [a,y,c]=pts[j];const q=B.MeshBuilder.CreateCylinder('bamboo-node',{height:.047,diameter:.17-.06*j/n,tessellation:7},scene);q.position.set(a,y,c);group(q,mats.joint,true)}
 for(let j=2;j<n+1;j++){const [a,y,c]=pts[j],theta=rand()*TAU,len=.45+rand()*.42,ex=a+Math.cos(theta)*len,ez=c+Math.sin(theta)*len;limb('bamboo-twig',[[a,y,c],[(a+ex)/2,y+.17,(c+ez)/2],[ex,y+.18,ez]],[.028,.02,.008],mats.bamboo,true,5);
  for(let k=0;k<3;k++){const u=.45+k*.2,ax=a+(ex-a)*u,az=c+(ez-c)*u,ay=y+.18*u,theta2=theta+(k%2?-.72:.82),lx=Math.cos(theta2)*.42,lz=Math.sin(theta2)*.42,wx=-Math.sin(theta2)*.08,wz=Math.cos(theta2)*.08;
  custom('bamboo-lance-leaf',[ax,ay,az,ax+lx*.52+wx,ay+.09,az+lz*.52+wz,ax+lx,ay+.04,az+lz,ax+lx*.5-wx,ay+.05,az+lz*.5-wz],[0,1,2,0,2,3],mats.leaf,true,true);}
  if(j%2===0)orb('bamboo-snow',ex,y+.26,ez,.24,.065,.15,mats.snow2,true,4);
 }
}
for(const [x,z,r] of grove){for(let i=0;i<6;i++){const a=i*2.39996,rr=.18+.4*(i%3)/3;bamboo(x+Math.cos(a)*rr,z+Math.sin(a)*rr,2.25+rand()*1.22,(rand()-.5)*.50)}orb('bamboo-root-snow',x,.055,z,r*.65,.08,r*.59,mats.snow2,false,5)}
// Warm focal point: cedar cottage, open porch edge, amber paper windows and snow-laden curved roof.
box('lodge-foundation',hx,.10,hz,3.16,.20,2.52,mats.stone,true);
// Existing wall: replace only its front quad with a three-quad doorway surround (+4 triangles).
const portalEnabled=new URLSearchParams(window.location.search).get('portal')!=='0';
const lodgeWall=box('lodge-wall',hx,.98,hz,2.90,1.76,2.26,mats.wall,true);
if(portalEnabled){const p=Array.from(lodgeWall.getVerticesData(B.VertexBuffer.PositionKind)),n=Array.from(lodgeWall.getVerticesData(B.VertexBuffer.NormalKind)),uv=Array.from(lodgeWall.getVerticesData(B.VertexBuffer.UVKind)),idx=Array.from(lodgeWall.getIndices()),kept=[];let sign=0;
 for(let i=0;i<idx.length;i+=3){const [a,b,c]=idx.slice(i,i+3);if([a,b,c].every(v=>n[3*v+2]>.9)){const ax=p[b*3]-p[a*3],ay=p[b*3+1]-p[a*3+1],bx=p[c*3]-p[a*3],by=p[c*3+1]-p[a*3+1];sign=Math.sign(ax*by-ay*bx)}else kept.push(a,b,c)}
 if(!sign||kept.length!==30)throw Error('lodge wall front');
 const quad=(x0,y0,x1,y1)=>{const i=p.length/3;p.push(x0,y0,1.13,x1,y0,1.13,x1,y1,1.13,x0,y1,1.13);n.push(0,0,1,0,0,1,0,0,1,0,0,1);uv.push(0,0,1,0,1,1,0,1);kept.push(...(sign>0?[i,i+1,i+2,i,i+2,i+3]:[i,i+2,i+1,i,i+3,i+2]))};
 quad(-1.45,-.88,-.385,.88);quad(.385,-.88,1.45,.88);quad(-.385,.48,.385,.88);const vd=new B.VertexData();vd.positions=p;vd.normals=n;vd.uvs=uv;vd.indices=kept;vd.applyToMesh(lodgeWall);
 // A warm plane inside the aperture, not a traversable room. Two triangles.
 const light=B.MeshBuilder.CreatePlane('lodge-portal-light',{width:.77,height:1.36},scene);light.position.set(hx,.78,hz+1.115);light.rotation.y=Math.PI;group(light,mats.gold,false);
}
for(const x of [-1,1])for(const z of [-1,1])box('lodge-post',hx+x*1.40,.98,hz+z*1.08,.14,1.76,.14,mats.trim,true);
box('lodge-beam',hx,1.79,hz+1.15,2.98,.13,.17,mats.trim,true);
const lodgeDoor=B.MeshBuilder.CreateBox('lodge-door',{width:.77,height:1.36,depth:.07},scene);lodgeDoor.position.set(hx,.78,hz+1.145);lodgeDoor.material=mats.plank;lodgeDoor.isPickable=false;lodgeDoor.receiveShadows=true;shadow.addShadowCaster(lodgeDoor);staticMeshes.push(lodgeDoor);
const hingeX=hx-.385,hingeZ=hz+1.145;let portalOpen=false,doorProgress=0;
const windowWelcomeEnabled=new URLSearchParams(window.location.search).get('windowWelcome')!=='0',windowMat=windowWelcomeEnabled?mats.gold.clone('SNOW_WINDOW_WELCOME'):mats.gold;let windowGlow=0,windowTarget=0;
for(const dx of [-.94,.94]){box('window-frame',hx+dx,1.1,hz+1.153,.69,.73,.07,mats.trim,true);box('warm-paper',hx+dx,1.1,hz+1.20,.57,.61,.05,windowMat,true);for(const v of [-.19,.19])box('paper-lattice',hx+dx+v,1.1,hz+1.235,.035,.63,.035,mats.trim,true);box('paper-lattice',hx+dx,1.10,hz+1.235,.58,.04,.035,mats.trim,true)}
for(const s of [-1,1]){const rows=Array.from({length:19},(_,i)=>{const x=hx-1.77+3.54*i/18;return Array.from({length:10},(_,j)=>{const t=j/9;return [x,2.78-.99*t+.24*t*t+.16*Math.pow(Math.abs((x-hx)/1.77),4)*t,hz+s*1.52*t]})});grid('cedar-curved-roof',rows,mats.roof,true).material.backFaceCulling=false;grid('snow-roof-blanket',rows.map(row=>row.map(([x,y,z],j)=>[hx+(x-hx)*.97,y+.079-.018*j/9,hz+(z-hz)*.97])),mats.snow2,true).material.backFaceCulling=false;limb('roof-eave',rows.map(row=>row.at(-1)),Array(19).fill(.055),mats.trim);for(let i=0;i<7;i++){const a=rows[i*3].at(-1);orb('roof-snow-lip',a[0],a[1]+.065,a[2],.24,.085,.14,mats.snow2,true,4)}}
limb('roof-ridge',[[hx-1.82,2.84,hz],[hx,2.85,hz],[hx+1.82,2.84,hz]],[.085,.085,.085],mats.trim);
box('chimney',hx+.82,2.73,hz-.56,.43,1.12,.45,mats.stone,true);box('chimney-cap',hx+.82,3.33,hz-.56,.61,.12,.61,mats.snow2,true);
box('porch-step',hx,.07,hz+1.39,2.1,.14,.45,mats.plank,true);
for(const dx of [-1.36,1.36]){limb('lantern-hanger',[[hx+dx,1.91,hz+1.18],[hx+dx,1.60,hz+1.18]],[.023,.023],mats.trim);orb('warm-lantern',hx+dx,1.49,hz+1.20,.13,.18,.13,mats.gold,true,5)}
// Outdoor brazier with visible ember, warm lanterns and seating. No enterable interior in Art I.
const fx=2.1,fz=.1;
const bowl=B.MeshBuilder.CreateCylinder('hearth-bowl',{height:.28,diameterTop:.85,diameterBottom:.56,tessellation:12},scene);bowl.position.set(fx,.20,fz);group(bowl,mats.stone,true);
const coal=B.MeshBuilder.CreateCylinder('hearth-coal',{height:.045,diameter:.72,tessellation:12},scene);coal.position.set(fx,.348,fz);group(coal,mats.ember);
for(let i=0;i<3;i++)box('hearth-log',fx,.37,fz,.61,.09,.10,mats.trim,true,i*1.05);
for(let i=0;i<seats.length;i++){const [x,z]=seats[i],a=Math.atan2(z-fz,x-fx);box('hearth-seat',x,.23,z,.58,.46,.43,mats.plank,true,a);orb('seat-snow',x,.48,z,.24,.045,.17,mats.snow2,true,4)}
// Gate and warm path accents.
for(const s of [-1,1]){const x=s*1.05;box('gate-snow-base',x,.09,4.55,.50,.18,.50,mats.stone,true);box('gate-pillar',x,.9,4.55,.19,1.60,.20,mats.trim,true);orb('gate-lantern',x+s*.25,1.28,4.55,.12,.22,.12,mats.gold,true,5)}
box('gate-crossbar',0,1.79,4.55,2.55,.16,.25,mats.bark,true);limb('gate-cap',[[-1.45,2.08,4.55],[-1.03,1.98,4.55],[0,1.94,4.55],[1.03,1.98,4.55],[1.45,2.08,4.55]],[.065,.08,.09,.08,.065],mats.snow2);
for(const [x,z] of lanterns){box('path-lantern-base',x,.14,z,.30,.28,.30,mats.stone,true);box('path-lantern-glow',x,.37,z,.19,.19,.19,mats.gold,true);box('path-lantern-cap',x,.51,z,.32,.10,.32,mats.snow2,true)}
for(let i=0;i<30;i++){const x=(rand()*2-1)*7.4,z=(rand()*2-1)*5.5;if(!walkable(x,z)||Math.abs(Math.hypot(x/4.65,z/3.8)-1)<.25||Math.hypot(x,z-4.55)<1.8||Math.hypot(x-fx,z-fz)<2.2)continue;orb('powder-drift',x,.035,z,.18+rand()*.32,.06+rand()*.04,.25+rand()*.3,mats.snow2,false,4)}
for(const [key,g] of groups){const kinds=g.meshes.map(m=>({name:m.name,kinds:m.getVerticesDataKinds().slice().sort().join('|')}));if(kinds.some(m=>m.kinds!==kinds[0].kinds))throw Error('vertex layout '+key+' '+JSON.stringify(kinds));const q=B.Mesh.MergeMeshes(g.meshes,true,true,undefined,false,true);if(!q)throw Error('merge '+key);q.name='SNOW_ART_'+key;q.material=g.material;q.isPickable=false;q.receiveShadows=true;if(g.cast)shadow.addShadowCaster(q);staticMeshes.push(q)}

const vista=createSnowVista(B,scene);window.snowVistaState=()=>vista.inspect();window.snowVistaToggle=v=>vista.enable(v);
const ice=createLivingIce(B,scene,px,pz,prx,prz,iceAngles,q=>staticMeshes.push(q));
const powderEnabled=new URLSearchParams(window.location.search).get('stepPowder')!=='0',POWDER_CAP=8,powder=Array.from({length:POWDER_CAP},()=>({age:1,x:0,z:0,dx:0,dz:0}));let powderNext=0,powderGap=0,powderTotal=0;
function clearPowder(){for(const p of powder)p.age=1;powderNext=powderGap=powderTotal=0;}
const snowCount=96,snowVerts=new Float32Array(snowCount*12),snowNormals=new Float32Array(snowVerts.length),snowIndices=[],snowSeed=[];
for(let i=0;i<snowCount;i++){let k=i*4; snowIndices.push(k,k+1,k+2,k,k+2,k+3);for(let j=0;j<4;j++)snowNormals[(k+j)*3+2]=1;const a=rand()*TAU,r=Math.sqrt(rand())*.94;snowSeed.push({x:Math.cos(a)*rx*r,z:Math.sin(a)*rz*r,h:rand(),s:.024+rand()*.018,v:.10+rand()*.07})}
const snowMesh=new B.Mesh('SNOW_fixed_96_flakes',scene),sv=new B.VertexData();sv.positions=snowVerts;sv.indices=snowIndices;sv.normals=snowNormals;sv.applyToMesh(snowMesh,true);snowMesh.material=mats.flake;snowMesh.isPickable=false;snowMesh.alwaysSelectAsActiveMesh=true;dynamic.push({q:snowMesh,kind:'snow'});
const fireMeshes=[];for(let i=0;i<3;i++){const q=B.MeshBuilder.CreateSphere('SNOW_flame_'+i,{diameter:1,segments:5},scene);q.material=i===0?mats.flame:mats.ember;q.isPickable=false;fireMeshes.push(q);dynamic.push({q,kind:'fire',phase:i})}
const hearthWelcomeEnabled=new URLSearchParams(window.location.search).get('hearthWelcome')!=='0';let hearthGlow=0,hearthTarget=0,hearthBase=.48;
const warm=new B.PointLight('hearth-warmth',V(fx,.85,fz),scene);warm.diffuse=C('#ffc488');warm.range=3.8;warm.intensity=.48;
for(const [i,p] of [[0,[-6.8,-2.1,4.4]],[1,[6.9,-2.45,3.0]],[2,[1.7,-3.05,-6.5]],[3,[-6.3,-2.7,-5.0]]]){const list=[];for(let j=0;j<5;j++){const q=B.MeshBuilder.CreateSphere('cloud-lobe',{diameter:1,segments:6},scene);q.position.set((j-2)*.62,.15*Math.sin(j*1.7),.13*Math.cos(j));q.scaling.set(1.6,.67+rand()*.18,1.15);list.push(q)}const q=B.Mesh.MergeMeshes(list,true,true);q.name='SNOW_CLOUD_'+i;q.material=mats.cloud;q.isPickable=false;q.position.set(...p);dynamic.push({q,base:p,kind:'cloud',phase:i})}
// SNOW GROUND LAB: a continuous, non-walkable snowfield from the exact original bank to the horizon.
// Preserve the old cliff and four lower cloud groups for reversible comparison only.
const oldCliff=staticMeshes.find(q=>q.name==='SNOW_ART_'+mats.rock.name+'|false');
if(!oldCliff)throw Error('ground lab: original cliff missing');
const oldClouds=dynamic.filter(o=>o.kind==='cloud').map(o=>o.q);
const groundRings=[1,1.045,1.13,1.26,1.48,1.8,freedomEnabled&&roamEnabled?2.2:2.4,3.2,4.6,6.5,9,12];
const groundHeights=[0,0,.36,.64,.40,freedomEnabled?1.10:-.18,freedomEnabled&&roamEnabled?1.65:-1.55,-4.4,-9.2,-16.3,-25.8,-39];
const groundN=72,groundP=[],groundI=[],groundC=[],groundUV=[];
for(let j=0;j<groundRings.length;j++)for(let i=0;i<groundN;i++){
 const a=i*TAU/groundN,k=groundRings[j],envelope=j<2?0:Math.min(1,(j-1)/3);
 const wave=(.40*Math.sin(3*a+.6)+.24*Math.sin(7*a-1)+.13*Math.sin(11*a+1.5));
 const y=groundHeights[j]+envelope*wave*(j<5?.7:Math.min(2.8,.8+j*.20));
 groundP.push(rx*k*Math.cos(a),y,rz*k*Math.sin(a));
 const q=j<2?1:Math.max(.78,1-.018*j+envelope*.035*Math.sin(5*a+j*.51));
 groundC.push(q,q+.015*(1-q),Math.min(1,q+.08*(1-q)),1);
 groundUV.push(i/groundN,j/(groundRings.length-1));
}
for(let j=0;j<groundRings.length-1;j++)for(let i=0;i<groundN;i++){
 const a=j*groundN+i,b=j*groundN+(i+1)%groundN,c=a+groundN,d=b+groundN;groundI.push(a,c,b,b,c,d)
}
// Exact triangle-plane interpolation of the rendered ground, restricted to the angular wedge.
const groundSectors=Array.from({length:groundN},()=>[]);for(let j=0;j<groundRings.length-1;j++)for(let i=0;i<groundN;i++){for(let k=0;k<2;k++){const o=(j*groundN+i)*6+k*3,[a,b,c]=groundI.slice(o,o+3).map(v=>v*3),ax=groundP[a],az=groundP[a+2],bx=groundP[b]-ax,bz=groundP[b+2]-az,cx=groundP[c]-ax,cz=groundP[c+2]-az,det=bx*cz-bz*cx;groundSectors[i].push({ax,az,bx,bz,cx,cz,det,ay:groundP[a+1],by:groundP[b+1]-groundP[a+1],cy:groundP[c+1]-groundP[a+1]})}}
function groundHeight(x,z){if(!Number.isFinite(x+z))return 0;if((x/rx)**2+(z/rz)**2<.995)return 0;const a=(Math.atan2(z/rz,x/rx)+TAU)%TAU,i=Math.floor(a/TAU*groundN)%groundN;for(const t of groundSectors[i]){const dx=x-t.ax,dz=z-t.az,u=(dx*t.cz-dz*t.cx)/t.det,v=(t.bx*dz-t.bz*dx)/t.det;if(u>=-1e-7&&v>=-1e-7&&u+v<=1+1e-7)return t.ay+u*t.by+v*t.cy}return 0}
const groundNormals=[];B.VertexData.ComputeNormals(groundP,groundI,groundNormals);
if(groundNormals.filter((_,i)=>i%3===1).reduce((a,b)=>a+b,0)<0){for(let i=0;i<groundI.length;i+=3)[groundI[i+1],groundI[i+2]]=[groundI[i+2],groundI[i+1]];B.VertexData.ComputeNormals(groundP,groundI,groundNormals)}
const groundMesh=new B.Mesh('SNOW_CONTINUOUS_VALLEY',scene),groundVD=new B.VertexData();
groundVD.positions=groundP;groundVD.indices=groundI;groundVD.normals=groundNormals;groundVD.colors=groundC;groundVD.uvs=groundUV;groundVD.applyToMesh(groundMesh);
groundMesh.material=mats.snow.clone('SNOW_ground_continuation');groundMesh.material.backFaceCulling=true;groundMesh.isPickable=false;groundMesh.checkCollisions=false;groundMesh.receiveShadows=false;
groundReady=true;
function setTerrainMode(mode){if(!['isolated','floating','grounded'].includes(mode))throw Error('unknown terrain mode');terrainMode=mode;const grounded=mode==='grounded';oldCliff.setEnabled(!grounded);for(const q of oldClouds)q.setEnabled(!grounded);groundMesh.setEnabled(grounded);vista.enable(mode!=='isolated');}
window.snowTerrainMode=setTerrainMode;window.snowGroundHeight=groundHeight;
window.snowTerrainState=()=>{const p=groundMesh.getVerticesData(B.VertexBuffer.PositionKind),n=groundMesh.getVerticesData(B.VertexBuffer.NormalKind),idx=groundMesh.getIndices();let seam=0,minArea=Infinity;
 for(let i=0;i<groundN;i++){const a=i*TAU/groundN;seam=Math.max(seam,Math.hypot(p[i*3]-rx*Math.cos(a),p[i*3+1],p[i*3+2]-rz*Math.sin(a)))}
 for(let i=0;i<idx.length;i+=3){const a=idx[i]*3,b=idx[i+1]*3,c=idx[i+2]*3,ux=p[b]-p[a],uy=p[b+1]-p[a+1],uz=p[b+2]-p[a+2],vx=p[c]-p[a],vy=p[c+1]-p[a+1],vz=p[c+2]-p[a+2];minArea=Math.min(minArea,.5*Math.hypot(uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx))}
 return {mode:terrainMode,ground:groundMesh.isEnabled(),cliff:oldCliff.isEnabled(),clouds:oldClouds.filter(q=>q.isEnabled()).length,vista:vista.inspect().enabled,triangles:idx.length/3,vertices:p.length/3,finite:p.every(Number.isFinite)&&n.every(Number.isFinite),validIndices:idx.every(i=>i>=0&&i<p.length/3),minArea,seamGap:seam,pickable:groundMesh.isPickable,collision:groundMesh.checkCollisions,outerBlocked:Array.from({length:72},(_,i)=>{const a=i*TAU/72,k=walkLimit();return !walkable(rx*k*Math.cos(a),rz*k*Math.sin(a))}).every(Boolean),bounds:{rx,rz,outerScale:groundRings.at(-1)},heightAtSpawn:height(0,4.55)}
};
const requestedTerrain=new URLSearchParams(window.location.search).get('terrain');
setTerrainMode(['isolated','floating','grounded'].includes(requestedTerrain)?requestedTerrain:'grounded');

// SNOW SOUL II: outer-slope ecology; movement authority unchanged.

const wildRoot=new B.TransformNode('SNOW_WILD_ROOT',scene),wildTrees=[],wildBirds=[],wildMeshes=[];
const wm={wood:mat('wild-wood','#79665a'),pine:mat('wild-pine','#426e69'),snow:mat('wild-snow','#f0f8fa',.025,.09),bird:mat('wild-bird','#58777d'),breast:mat('wild-breast','#c98a6b'),eye:mat('wild-eye','#283d46')};
function wildCone(r0,r1,h,y){const q=B.MeshBuilder.CreateCylinder('wild-cone',{height:h,diameterBottom:r0*2,diameterTop:r1*2,tessellation:6},scene);q.position.y=y;return q}
function wildPart(q,root,m){q.parent=root;q.material=m;q.isPickable=false;wildMeshes.push(q);return q}
function wildMerge(name,root,parts,m){const q=B.Mesh.MergeMeshes(parts,true,true);if(!q)throw Error(name);q.name=name;return wildPart(q,root,m)}
function wildShape(m,x,y,z,sx,sy,sz,segments=3){const q=B.MeshBuilder.CreateSphere('bunting',{diameter:1,segments},scene);q.position.set(x,y,z);q.scaling.set(2*sx,2*sy,2*sz);q.material=m;return q}
for(const [i,a,k,s] of pineSpecs){
 const x=rx*k*Math.cos(a),z=rz*k*Math.sin(a),y=groundHeight(x,z),root=new B.TransformNode('SNOW_PINE_'+i,scene);root.parent=wildRoot;root.position.set(x,y-.04,z);root.scaling.setAll(s);root.rotation.y=i*.83;wildPart(wildCone(.115,.065,1.65,.825),root,wm.wood);
 const crown=new B.TransformNode('SNOW_PINE_CROWN_'+i,scene);crown.parent=root;crown.position.y=.68;const greens=[],caps=[];
 for(let j=0;j<3;j++){const r=.80-j*.19,h=.94-j*.10,cy=.40+j*.49,g=wildCone(r,.035,h,cy),c=wildCone(r*.79,.023,h*.78,cy+h*.135);g.position.x=c.position.x=.055*Math.sin(i+j);g.position.z=c.position.z=.045*Math.cos(i-j);g.rotation.y=c.rotation.y=j*.28;greens.push(g);caps.push(c)}
 wildMerge('SNOW_PINE_NEEDLES_'+i,crown,greens,wm.pine);wildMerge('SNOW_PINE_CAP_'+i,crown,caps,wm.snow);wildTrees.push({root,crown,x,y,z,phase:i*1.71});
}
for(const [i,a] of birdSpecs){const k=1.59,x=rx*k*Math.cos(a),z=rz*k*Math.sin(a),root=new B.TransformNode('SNOW_BUNTING_'+i,scene);root.parent=wildRoot;
 const tail=wildShape(wm.bird,0,.15,-.21,.065,.047,.18);tail.rotation.x=-.32;
 wildMerge('SNOW_BUNTING_BODY_'+i,root,[wildShape(wm.bird,0,.16,0,.17,.14,.23),wildShape(wm.bird,0,.28,.13,.125,.115,.12),tail],wm.bird);
 wildPart(wildShape(wm.breast,0,.15,.10,.145,.12,.13),root,wm.breast);wildPart(wildShape(wm.wood,0,.25,.25,.045,.035,.07,2),root,wm.wood);
 wildMerge('SNOW_BUNTING_EYES_'+i,root,[-1,1].map(sign=>wildShape(wm.eye,sign*.105,.305,.18,.025,.025,.023,2)),wm.eye);
 wildBirds.push({root,x,z,phase:i*.49,y:0,lift:0,mode:'rest',elapsed:0,dx:0,dz:0,callDwell:0,called:false,turn:{before:0,target:0,dt:0,active:false}});}
const birdTurnEnabled=new URLSearchParams(window.location.search).get('birdTurn')!=='0';let wildClock=0;
function wildUpdate(dt,player,paused,dream,sky,reduced,moving){const enabled=wildEnabled&&expandedGround();if(wildRoot.isEnabled()!==enabled)wildRoot.setEnabled(enabled);if(!enabled)return;if(!paused)wildClock+=dt;const t=wildClock,calm=dream||sky==='night'||reduced;
 for(const v of wildTrees){const z=calm?0:.028*Math.sin(t*.78+v.phase)+.009*Math.sin(t*1.53+v.phase),x=calm?0:.018*Math.cos(t*.64+v.phase);if(!paused){v.crown.rotation.z+=(z-v.crown.rotation.z)*Math.min(1,dt*5);v.crown.rotation.x+=(x-v.crown.rotation.x)*Math.min(1,dt*5)}}
 for(const b of wildBirds){const d=Math.hypot(player[0]-b.x,player[1]-b.z);if(!paused&&!calm&&d>1.2)b.elapsed+=dt;const cycle=b.elapsed*.35+b.phase,q=cycle%1,hop=!calm&&d>1.2&&q<.28;const step=Math.floor(cycle),u=Math.min(1,q/.28),ease=u*u*(3-2*u),sign=step%2? -1:1;const dx=sign*(-.24+.48*ease),dz=.10*Math.sin(b.phase*6);if(!paused&&!calm&&d>1.2){b.dx=dx;b.dz=dz}b.lift=hop?.11*Math.sin(Math.PI*q/.28):0;b.y=groundHeight(b.x+b.dx,b.z+b.dz);b.mode=hop?'hop':d<1.2?'watch':'rest';
 if(d>1.65){b.called=false;b.callDwell=0}
 else if(!paused&&!dream&&sky!=='night'&&!moving&&d<1.2&&!portalOpen){b.callDwell+=dt;if(b.callDwell>=.55&&!b.called){b.called=true;sound.onLife('bird')}}else b.callDwell=0;
 b.root.position.set(b.x+b.dx,b.y+b.lift,b.z+b.dz);const before=b.root.rotation.y,target=d<2.5?Math.atan2(player[0]-b.root.position.x,player[1]-b.root.position.z):Math.PI/2*sign,active=!paused&&!reduced&&!dream;b.turn={before,target,dt,active};if(active){const delta=Math.atan2(Math.sin(target-before),Math.cos(target-before));b.root.rotation.y=birdTurnEnabled?before+delta*(1-Math.exp(-6*dt)):target;}}}
window.snowWildState=()=>({enabled:wildRoot.isEnabled(),trees:wildTrees.map(v=>({position:v.root.position.asArray(),ground:v.y,sway:v.crown.rotation.asArray(),blocked:!walkable(v.x,v.z)})),birds:wildBirds.map(b=>({position:b.root.position.asArray(),surface:b.y,lift:b.lift,mode:b.mode,callDwell:b.callDwell,called:b.called,yaw:b.root.rotation.y,turn:{...b.turn,enabled:birdTurnEnabled},blocked:!walkable(b.root.position.x,b.root.position.z)})),meshes:wildMeshes.length,triangles:wildMeshes.reduce((a,m)=>a+m.getTotalIndices()/3,0),finite:wildMeshes.every(m=>m.getVerticesData(B.VertexBuffer.PositionKind).every(Number.isFinite)&&Array.from(m.getIndices()).every(i=>i>=0&&i<m.getTotalVertices()))});

// SNOW REST I: two small stone lanterns, 66 triangles each; no new texture or camera move.
const restRoot=new B.TransformNode('SNOW_REST_ROOT',scene),restMeshes=[],restSites=[],restLightEnabled=new URLSearchParams(window.location.search).get('restLight')!=='0';
function restBox(root,name,y,w,h,d,m){const q=B.MeshBuilder.CreateBox(name,{width:w,height:h,depth:d},scene);q.parent=root;q.position.y=y;q.material=m;q.isPickable=false;q.receiveShadows=true;restMeshes.push(q);return q}
for(const p of restSpecs){
 const root=new B.TransformNode('SNOW_REST_'+p.id,scene);root.parent=restRoot;const y=groundHeight(p.x,p.z);
 const footprint=[[-.36,-.36],[-.36,.36],[.36,-.36],[.36,.36],[0,0]].map(([x,z])=>groundHeight(p.x+x,p.z+z));const baseY=Math.min(...footprint)-.025;
 root.position.set(p.x,baseY,p.z);const pedestalHeight=Math.max(...footprint)-baseY+.12;
 restBox(root,'rest-foot',pedestalHeight/2,.72,pedestalHeight,.72,mats.rock2);
 restBox(root,'rest-stem',pedestalHeight+.30,.24,.60,.24,mats.stone);
 restBox(root,'rest-platform',pedestalHeight+.64,.49,.09,.49,mats.rock);
 const lightMat=restLightEnabled?mats.gold.clone('SNOW_REST_LIGHT_'+p.id):mats.gold;const light=restBox(root,'rest-light',pedestalHeight+.82,.30,.27,.30,lightMat);
 restBox(root,'rest-roof-base',pedestalHeight+1.0,.58,.10,.58,mats.rock2);
 const q=new B.Mesh('rest-snow-roof',scene),vd=new B.VertexData(),v=[-.34,0,-.34,.34,0,-.34,.34,0,.34,-.34,0,.34,0,.20,0],idx=[0,2,1,0,3,2,0,1,4,1,2,4,2,3,4,3,0,4],n=[];B.VertexData.ComputeNormals(v,idx,n);vd.positions=v;vd.indices=idx;vd.normals=n;vd.applyToMesh(q);q.parent=root;q.position.y=pedestalHeight+1.045;q.material=mats.snow2;q.isPickable=false;restMeshes.push(q);
 restSites.push({...p,root,y,baseY,footprint,pedestalHeight,light,lightMat,glow:0,targetGlow:0});
}
restRoot.setEnabled(restEnabled&&roamActive());
const restVersesEnabled=new URLSearchParams(window.location.search).get('restVerses')!=='0',restVerses={"listen":{"day":"雪落无声，心自有归。","dusk":"松间暮雪，一盏余晖。","night":"风过松梢，星落无声。"},"mountain":{"day":"山远云轻，此刻便好。","dusk":"远山含暮，天地俱柔。","night":"万山静卧，月色知心。"}};
let nearRest=null,restVisit=null,restCount=0;
function restUpdate(dt=0){const on=restEnabled&&roamActive();if(restRoot.isEnabled()!==on)restRoot.setEnabled(on);const p=on?restSites.find(p=>Math.hypot(pos[0]-p.x,pos[1]-p.z)<1.95):null;nearRest=p||null;
 for(const site of restSites){if(!restLightEnabled)continue;const distance=Math.hypot(pos[0]-site.x,pos[1]-site.z),u=Math.max(0,Math.min(1,(3.6-distance)/1.9)),target=on?(dream&&restVisit?.id===site.id?1:.55*u*u*(3-2*u)):0;site.targetGlow=target;site.glow=reduced?target:site.glow+(target-site.glow)*(1-Math.exp(-3.4*dt));const base=sky==='night'?.85:.46;site.lightMat.emissiveColor=C('#ffd294').scale(base+site.glow*.65);}
 const show=!!p&&!menuOpen&&!dream&&!document.hidden&&Math.hypot(...vel)<.08;
 $('snowRest').hidden=!show;if(show)$('snowRest').textContent=p.title+' · 静心';
 $('snowRestVerse').hidden=!(dream&&restVisit);if(dream&&restVisit)$('snowRestVerse').textContent=restVisit.verse;
 $('snowRestJournal').hidden=!(dream&&restVisit&&on&&!document.hidden&&$('journalToggle'));
}
window.snowRestState=()=>({enabled:restRoot.isEnabled(),near:nearRest?.id??null,visit:restVisit?.id??null,verse:restVisit?.verse??null,versesEnabled:restVersesEnabled,lightEnabled:restLightEnabled,count:restCount,triangles:restMeshes.reduce((n,q)=>n+q.getTotalIndices()/3,0),meshes:restMeshes.length,finite:restMeshes.every(q=>q.getVerticesData(B.VertexBuffer.PositionKind).every(Number.isFinite)&&Array.from(q.getIndices()).every(i=>i>=0&&i<q.getTotalVertices())),sites:restSites.map(p=>({id:p.id,x:p.x,z:p.z,r:p.r,y:p.y,baseY:p.baseY,footprint:p.footprint,top:p.baseY+p.pedestalHeight,glow:p.glow,targetGlow:p.targetGlow,emissive:p.lightMat.emissiveColor.asArray(),blocked:!walkable(p.x,p.z)}))});
// Exact existing GLB player subset and original rig; no original world survives scene construction.
const raw=platform.raw,dv=new DataView(raw.buffer),d=JSON.parse(new TextDecoder().decode(raw.subarray(20,20+dv.getUint32(12,true))));
const result=await B.SceneLoader.ImportMeshAsync('','',raw,scene,undefined,'.glb'),nodes=new Map();for(const n of d.nodes){if(!nodes.has(n.name))nodes.set(n.name,[]);nodes.get(n.name).push(n)}
const loaded=result.meshes.filter(m=>m.getTotalVertices()>0),player=new B.TransformNode('Player runtime pivot',scene),parts=[];for(const m of loaded){const n=nodes.get(m.name)?.shift();if(!n)throw Error('missing original node '+m.name);if(n.extras.group==='PLAYER'){m.parent=player;m.position.set(0,0,0);m.receiveShadows=true;m.isPickable=false;parts.push({name:n.name,mesh:m,group:'PLAYER'});shadow.addShadowCaster(m)}else m.dispose(false,false)}
for(const m of result.meshes.filter(m=>!m.getTotalVertices()&&!m.isDisposed()))m.dispose(false,false);
if(!parts.length)throw Error('original player missing');const rig=createMiniRig(scene,parts,player);
const smoothCamera=!['legacy','off'].includes(new URLSearchParams(window.location.search).get('vista'));let priorSafePitch=null;
let follow=[0,0],cameraSafety={clearance:0,nearClearance:0,effectivePitch:.32,requestedPitch:.32},pos=[0,4.55],vel=[0,0],yaw=Math.PI,angle=.52,targetAngle=.52,pitch=.32,targetPitch=pitch,zoom=.85,targetZoom=.85,pan=[0,0,0],targetPan=[0,0,0],clock=0,prev=0,frames=0,rafSamples=[],requestedScale=1,cw0=0,ch0=0,lastMS=0,sky='day',menuOpen=false,joystick='floating',viewMode='orbit',stick=[0,0],stickId=null,stickOwner=null,stickOrigin=null,gesture=false,pinch=0;const pointers=new Map(),keys=new Set(),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),smooth=(k,dt)=>1-Math.exp(-k*dt);
const pad=$('pad'),knob=$('knob'),stage=$('stage');stage.dataset.joystick=joystick;

function setSky(v){sky=v;vista.setSky(v);stage.dataset.sky=v;hemi.intensity=v==='night'?.44:v==='dusk'?.56:.69;hemi.diffuse=C(v==='night'?'#b9cef8':v==='dusk'?'#e1d8eb':'#eff8ff');hemi.groundColor=C('#8197af');sun.intensity=v==='night'?.26:v==='dusk'?.46:.58;sun.diffuse=C(v==='night'?'#a4bff5':v==='dusk'?'#ffd3b1':'#f5fbff');mats.gold.emissiveColor=C('#ffd294').scale(v==='night'?.85:.46);$('skyMode').textContent={day:'晴昼',dusk:'黄昏',night:'星夜'}[v]}
setSky('day');
// WORLD FREEDOM II: portable, validated clock snapshot; no global persistent preference mutation.
const makeFreedomClock=(start)=>{const cycle=120,keys=['day','dusk','night'];let mode='auto',epoch=Date.now()-start*1000,fixed='day',held=start,last=Date.now();function restore(q){if(!q||q.cycle!==120||!['auto','fixed'].includes(q.mode)||!Number.isFinite(q.epoch)||q.epoch>Date.now()||Date.now()-q.epoch>86400000||!keys.includes(q.fixed)||!Number.isFinite(q.held)||q.held<0||q.held>=120)return false;mode=q.mode;epoch=q.epoch;fixed=q.fixed;held=q.held;return true}restore(window.CELESTIA_CLOCK_HANDOFF);function read(){const now=Date.now(),total=mode==='auto'?Math.max(0,(now-epoch)/1000):held,phase=total%120;return {cycle,mode,epoch,fixed,held,phase,total,dayCount:Math.floor(total/120),now}}function freeze(k){held=read().phase;fixed=k;mode='fixed'}function resume(){epoch=Date.now()-held*1000;mode='auto'}return {read,freeze,resume,restore}};
const worldClock=makeFreedomClock(40);window.celestiaClock=worldClock;
const cycleProfiles={},cycleBG=[["#a9c9de","#e1eff3","#c7d9eb"],["#9daecb","#eed3cf","#eed3cf"],["#1c304d","#536585","#536585"]];for(const v of ['day','dusk','night']){setSky(v);cycleProfiles[v]={h:hemi.intensity,s:sun.intensity,hemi:hemi.diffuse.clone(),sun:sun.diffuse.clone(),fog:scene.fogColor.clone(),gold:mats.gold.emissiveColor.clone(),bg:cycleBG[['day','dusk','night'].indexOf(v)].map(C)}}setSky('day');
const cycleAnchors=[[0,'night'],[22.5,'night'],[30,'dusk'],[40,'day'],[77.5,'day'],[92.5,'dusk'],[105,'night'],[120,'night']],rgbClock=c=>'rgb('+c.asArray().map(v=>Math.round(Math.max(0,Math.min(1,v))*255)).join(',')+')';let lastFixed=null;
function updateFreedomSky(){const q=worldClock.read();if(q.mode==='fixed'){if(lastFixed!==q.fixed||sky!==q.fixed){setSky(q.fixed);stage.style.background='';lastFixed=q.fixed}$('skyMode').textContent='固定 · '+({day:'晴昼',dusk:'暮色',night:'星夜'}[q.fixed]);return}lastFixed=null;let i=0;while(i<cycleAnchors.length-2&&q.phase>cycleAnchors[i+1][0])i++;const [a,ka]=cycleAnchors[i],[b,kb]=cycleAnchors[i+1],u=Math.max(0,Math.min(1,(q.phase-a)/(b-a))),v=u*u*(3-2*u),A=cycleProfiles[ka],D=cycleProfiles[kb],mix=(x,y)=>x+(y-x)*v,col=(x,y)=>B.Color3.Lerp(x,y,v),phaseSky=v<.5?ka:kb;if(sky!==phaseSky)setSky(phaseSky);hemi.intensity=mix(A.h,D.h);sun.intensity=mix(A.s,D.s);hemi.diffuse=col(A.hemi,D.hemi);sun.diffuse=col(A.sun,D.sun);scene.fogColor=col(A.fog,D.fog);mats.gold.emissiveColor=col(A.gold,D.gold);stage.style.background='linear-gradient(145deg,'+rgbClock(col(A.bg[0],D.bg[0]))+','+rgbClock(col(A.bg[1],D.bg[1]))+' 72%,'+rgbClock(col(A.bg[2],D.bg[2]))+')';$('skyMode').textContent='流转 · '+({day:'晴昼',dusk:'暮色',night:'星夜'}[sky])}
function clickFreedomSky(){const q=worldClock.read();if(q.mode==='auto')worldClock.freeze(sky);else if(q.fixed==='night')worldClock.resume();else worldClock.freeze(q.fixed==='day'?'dusk':'night');updateFreedomSky()}
window.freedomSkyState=()=>({...worldClock.read(),auto:worldClock.read().mode==='auto',cycleSeconds:120,elapsed:worldClock.read().phase,sky,hemi:hemi.intensity,sun:sun.intensity,sunColor:sun.diffuse.asArray(),background:stage.style.background});

function clearStick(){const id=stickId,owner=stickOwner;stickId=null;stickOwner=null;stickOrigin=null;stick=[0,0];knob.style.transform='';pad.classList.remove('engaged');pad.style.left='';pad.style.top='';pad.style.bottom='';if(id!==null&&owner?.hasPointerCapture(id))owner.releasePointerCapture(id)}
function release(){clearStick();const ids=[...pointers.keys()];pointers.clear();gesture=false;pinch=0;keys.clear();vel=[0,0];for(const id of ids)if(canvas.hasPointerCapture(id))canvas.releasePointerCapture(id)}
function moveStick(e){const p=platform.point(e.clientX,e.clientY),r=pad.clientWidth*.5-23,dx=(p[0]-stickOrigin[0])/r,dz=(p[1]-stickOrigin[1])/r,len=Math.hypot(dx,dz),m=Math.min(1,len),nx=len?dx/len:0,nz=len?dz/len:0,power=m<.12?0:(m-.12)/.88;knob.style.transform='translate('+nx*m*r+'px,'+nz*m*r+'px)';stick=[nx*power,nz*power]}
function inFloatingZone(p){const w=canvas.clientWidth,h=canvas.clientHeight;return p[0]>=0&&p[0]<Math.min(w*.32,220)&&p[1]>=Math.max(58,h-Math.min(h*.48,200))&&p[1]<=h}
function startStick(e,owner,p){if(stickId!==null||menuOpen||dream||portalOpen)return false;e.preventDefault();stickId=e.pointerId;stickOwner=owner;stickOrigin=p;if(joystick==='floating'){pad.style.left=(p[0]-pad.offsetWidth/2)+'px';pad.style.top=(p[1]-pad.offsetHeight/2)+'px';pad.style.bottom='auto';pad.classList.add('engaged')}owner.setPointerCapture(stickId);moveStick(e);return true}
pad.addEventListener('pointerdown',e=>{if(joystick!=='fixed'||e.button!==0)return;const r=pad.getBoundingClientRect();startStick(e,pad,platform.point(r.left+r.width/2,r.top+r.height/2))});
pad.addEventListener('pointermove',e=>{if(e.pointerId===stickId)moveStick(e)});for(const ev of ['pointerup','pointercancel','lostpointercapture'])pad.addEventListener(ev,e=>{if(e.pointerId===stickId)clearStick()});
const dist=()=>{const [a,b]=pointers.values();return a&&b?Math.hypot(a[0]-b[0],a[1]-b[1]):0},center=()=>{const [a,b]=pointers.values();return a&&b?[(a[0]+b[0])/2,(a[1]+b[1])/2]:null};
function panView(dx,dy){const s=(camera.orthoTop-camera.orthoBottom)/Math.max(1,canvas.clientHeight),ca=Math.cos(angle),sa=Math.sin(angle),sp=Math.sin(pitch),cp=Math.cos(pitch);targetPan[0]+=s*(-dx*ca-dy*sa*sp);targetPan[1]+=s*dy*cp;targetPan[2]+=s*(dx*sa-dy*ca*sp);if(terrainMode==='grounded'){targetPan[1]=clamp(targetPan[1],0,2.5);const n=Math.hypot(targetPan[0],targetPan[2]);if(n>5){targetPan[0]*=5/n;targetPan[2]*=5/n}}else{const n=Math.hypot(...targetPan);if(n>8)targetPan=targetPan.map(v=>v*8/n)}}
canvas.addEventListener('pointerdown',e=>{if(menuOpen||dream||portalOpen||pointers.size>=2||e.button!==0&&e.button!==2)return;e.preventDefault();const p=platform.point(e.clientX,e.clientY);if(joystick==='floating'&&e.button===0&&inFloatingZone(p)&&!pointers.size&&stickId===null&&startStick(e,canvas,p))return;if(!pointers.size)gesture=false;pointers.set(e.pointerId,p);canvas.setPointerCapture(e.pointerId);pinch=dist();if(pointers.size===2)gesture=true});
canvas.addEventListener('pointermove',e=>{if(e.pointerId===stickId){moveStick(e);return}const last=pointers.get(e.pointerId);if(!last)return;const p=platform.point(e.clientX,e.clientY),before=center();pointers.set(e.pointerId,p);if(pointers.size===2){const d=dist(),after=center();if(pinch>8&&d>8)targetZoom=clamp(targetZoom*d/pinch,.75,2.4);pinch=d;if(before&&after)panView(after[0]-before[0],after[1]-before[1]);return}if(gesture)return;if(viewMode==='pan'||e.buttons===2)panView(p[0]-last[0],p[1]-last[1]);else{targetAngle+=(last[0]-p[0])*.008;targetPitch=clamp(targetPitch+(p[1]-last[1])*.006,terrainMode==='grounded'?8*Math.PI/180:-18*Math.PI/180,terrainMode==='grounded'?70*Math.PI/180:78*Math.PI/180)}});
for(const ev of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(ev,e=>{if(e.pointerId===stickId)clearStick();pointers.delete(e.pointerId);if(!pointers.size){gesture=false;pinch=0}if(canvas.hasPointerCapture(e.pointerId))canvas.releasePointerCapture(e.pointerId)});
canvas.addEventListener('contextmenu',e=>e.preventDefault());canvas.addEventListener('wheel',e=>{e.preventDefault();if(dream||portalOpen)return;const d=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?canvas.clientHeight:1);targetZoom=clamp(targetZoom*Math.exp(-clamp(d,-600,600)*.0015),.75,2.4)},{passive:false});
const km={ArrowUp:'up',w:'up',W:'up',ArrowDown:'down',s:'down',S:'down',ArrowLeft:'left',a:'left',A:'left',ArrowRight:'right',d:'right',D:'right'};addEventListener('keydown',e=>{if(km[e.key]&&!menuOpen&&!dream&&!portalOpen){e.preventDefault();keys.add(km[e.key])}});addEventListener('keyup',e=>{if(km[e.key])keys.delete(km[e.key])});
addEventListener('blur',release);addEventListener('celestia-layout-change',release);document.addEventListener('visibilitychange',()=>{if(document.hidden){release();ice.clear();$('iceThought').hidden=true;prev=0}});
sound=createSnowSound();window.snowSoundState=()=>sound.inspect();rabbit=createSnowRabbit(B,scene,walkable,shadow);window.snowRabbitState=()=>rabbit.inspect();window.snowRabbitGeometry=()=>rabbit.geometry();tracks=createSnowTracks(B,scene,walkable,height);window.snowTrackState=()=>tracks.inspect();$('trackMode').onclick=()=>{const on=tracks.toggle();$('trackMode').textContent=on?'开启':'关闭';$('trackMode').setAttribute('aria-pressed',String(on))};
function showMenu(v){if(v)closePortal();sound.pauseMenu(v);if(v){release();ice.clear();$('iceThought').hidden=true;}menuOpen=v;$('settingsMenu').hidden=!v;$('menuOpen').setAttribute('aria-expanded',String(v))}
function resetView(){targetAngle=angle+Math.atan2(Math.sin(.52-angle),Math.cos(.52-angle));targetPitch=.32;targetZoom=.85;targetPan=[0,0,0];viewMode='orbit';$('panMode').textContent='旋转'}
$('framingMode').onclick=()=>{framing=framing==='immersive'?'panorama':'immersive';$('framingMode').textContent=framing==='immersive'?'沉浸':'全景';$('framingMode').setAttribute('aria-pressed',String(framing==='immersive'))};$('viewReset').onclick=resetView;$('menuOpen').onclick=()=>showMenu(true);$('menuClose').onclick=()=>showMenu(false);$('skyMode').onclick=clickFreedomSky;$('panMode').onclick=()=>{viewMode=viewMode==='orbit'?'pan':'orbit';$('panMode').textContent=viewMode==='orbit'?'旋转':'平移';$('panMode').setAttribute('aria-pressed',String(viewMode==='pan'))};$('joystickMode').onclick=()=>{release();joystick=joystick==='floating'?'fixed':'floating';stage.dataset.joystick=joystick;$('joystickMode').textContent=joystick==='fixed'?'固定':'跟手'};$('full').onclick=()=>{showMenu(false);void platform.fullscreen()};$('reset').onclick=()=>{release();pos=[0,4.55];follow=[0,0];yaw=Math.PI;ice.reset();sound.reset();rabbit.reset();tracks.reset();clearPowder();$('iceThought').hidden=true;rig.reset();restVisit=null;restCount=0;resetView();showMenu(false);restUpdate();};
function zone(){const [x,z]=pos;if(roamActive()&&(x/(rx*1.5-.4))**2+(z/(rz*1.5-.4))**2>1)return '雪林 · 雪径通幽';if(terrainMode==='grounded'&&freedomEnabled&&(x/rx)**2+(z/rz)**2>1)return '雪野 · 踏雪寻幽';if(Math.hypot(x-fx,z-fz)<1.8)return '暖炉 · 听雪';if(Math.hypot(x-hx,z-hz)<2.6)return '雪庐 · 暖灯';if(((x-px)/(prx+1))**2+((z-pz)/(prz+1))**2<1)return '冰湖 · 凝光';if(grove.some(([a,b])=>Math.hypot(x-a,z-b)<1.8))return '雪竹 · 清影';return z>3.2?'雪门 · 初见':'雪径 · 漫游'}
let location='',dream=false,dreamCount=0,framing='immersive',framingScale=1.23;
function setDream(v){if(dream===v)return;if(v)closePortal();release();if(!v)restVisit=null;if(v){showMenu(false);ice.clear();$('iceThought').hidden=true;dreamCount++}dream=v;stage.dataset.dream=String(v);$('dreamExit').hidden=!v;}
$('iceThoughtMode').onclick=()=>{const v=!ice.thoughtEnabled;ice.enable(v);$('iceThoughtMode').textContent=v?'开启':'关闭';$('iceThoughtMode').setAttribute('aria-pressed',String(v));if(!v)$('iceThought').hidden=true};$('snowRest').onclick=()=>{if(!nearRest||menuOpen||dream||document.hidden||Math.hypot(...vel)>=.08||!restRoot.isEnabled()||Math.hypot(pos[0]-nearRest.x,pos[1]-nearRest.z)>=1.95)return;restVisit={...nearRest,verse:restVersesEnabled?restVerses[nearRest.id][sky]||nearRest.verse:nearRest.verse};restCount++;setDream(true);restUpdate()};$('dreamMode').onclick=()=>{restVisit=null;setDream(true)};$('snowRestJournal').onclick=e=>{
 if(!e.isTrusted||!dream||!restVisit||menuOpen||document.hidden||!restRoot.isEnabled()||!$('journalToggle'))return;
 const p=restVisit;setDream(false);showMenu(true);
 // Reuse the original journal UI and its sole save path. No direct storage or implicit save.
 if($('quietJournal')?.hidden)$('journalToggle').click();
 const input=$('journalInput');if(!$('quietJournal')||$('quietJournal').hidden||!input){showMenu(false);restVisit=p;setDream(true);restUpdate();return}
 if(!input.value)input.value=p.title+' · '+p.verse;
 $('journalPreview')?.scrollIntoView({block:'nearest',behavior:'instant'});restUpdate();
 };$('dreamExit').onclick=()=>setDream(false);addEventListener('keydown',e=>{if(dream&&e.key==='Escape'){e.preventDefault();setDream(false)}});
function portalNear(){return portalEnabled&&walkable(...pos)&&Math.abs(pos[0]-hx)<=.88&&pos[1]>=hz+2.05&&pos[1]<=hz+3.38&&Math.hypot(...vel)<.08}
function closePortal(){if(!portalOpen)return;portalOpen=false;release();$('snowDoorChoices').hidden=true;stage.dataset.portal='false'}
function portalReady(){return portalNear()&&!menuOpen&&!dream&&!document.hidden&&$('loading').hidden&&$('rotatePrompt').hidden&&window.celestiaGateState?.().ready&&!window.celestiaGateState?.().passage.departing}
$('snowDoorOpen').onclick=e=>{if(!e.isTrusted||portalOpen||!portalReady())return;release();portalOpen=true;stage.dataset.portal='true';$('snowDoorChoices').hidden=false;sound.onLife('portal');};
$('snowDoorCancel').onclick=e=>{if(e.isTrusted&&!window.celestiaGateState?.().passage.departing)closePortal()};
addEventListener('keydown',e=>{if(e.key==='Escape'&&portalOpen&&!window.celestiaGateState?.().passage.departing){e.preventDefault();closePortal()}});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!window.celestiaGateState?.().passage.departing)closePortal()});
addEventListener('celestia-layout-change',()=>{if(portalOpen&&!window.celestiaGateState?.().passage.departing)closePortal()});
function portalUpdate(dt){if(portalOpen&&!portalNear()&&!window.celestiaGateState?.().passage.departing)closePortal();const goal=portalOpen?1:0;doorProgress=reduced?goal:clamp(doorProgress+Math.sign(goal-doorProgress)*Math.min(Math.abs(goal-doorProgress),dt/.72),0,1);const q=doorProgress*doorProgress*(3-2*doorProgress),a=q*70*Math.PI/180;lodgeDoor.rotation.y=-a;lodgeDoor.position.set(hingeX+.385*Math.cos(a),.78,hingeZ+.385*Math.sin(a));$('snowDoorOpen').hidden=portalOpen||!portalReady()||doorProgress>0;for(const id of ['snowDoor-home','snowDoor-peach'])$(id).disabled=!portalOpen||doorProgress<.999||!!window.celestiaGateState?.().passage.departing}
window.snowPortalState=()=>({enabled:portalEnabled,near:portalNear(),open:portalOpen,progress:doorProgress,angle:lodgeDoor.rotation.y,position:lodgeDoor.position.asArray(),hinge:[hingeX,.78,hingeZ],triangles:lodgeDoor.getTotalIndices()/3,walkable:walkable(hx,hz),doorCenter:[hx,hz+1.145],front:[hx,hz+2.05,hz+3.38],meshCount:scene.meshes.length});
function frame(t){if(disposed)return;const dt=prev?Math.min(.1,(t-prev)/1000):0;if(prev){rafSamples.push(t-prev);if(rafSamples.length>120)rafSamples.shift()}prev=t;clock+=dt;updateFreedomSky();angle+=(targetAngle-angle)*smooth(14,dt);pitch+=(targetPitch-pitch)*smooth(14,dt);zoom+=(targetZoom-zoom)*smooth(14,dt);pan=pan.map((v,i)=>v+(targetPan[i]-v)*smooth(14,dt));
let dx=Number(keys.has('right'))-Number(keys.has('left')),dz=Number(keys.has('down'))-Number(keys.has('up'));if(!dx&&!dz)[dx,dz]=stick;let mag=Math.hypot(dx,dz);if(mag>1){dx/=mag;dz/=mag;mag=1}const x=dx*Math.cos(angle)+dz*Math.sin(angle),z=-dx*Math.sin(angle)+dz*Math.cos(angle),before=[...pos];for(let a=dt;a>1e-8;){let h=Math.min(a,1/120);a-=h;const k=smooth(mag?22:35,h);const speed=terrainMode==='grounded'&&freedomEnabled?2.7+.60*clamp(((pos[0]/rx)**2+(pos[1]/rz)**2-.85)*3,0,1):2.7;vel[0]+=(x*speed-vel[0])*k;vel[1]+=(z*speed-vel[1])*k;if(!mag&&Math.hypot(...vel)<.035)vel=[0,0];if(walkable(pos[0]+vel[0]*h,pos[1]))pos[0]+=vel[0]*h;else vel[0]=0;if(walkable(pos[0],pos[1]+vel[1]*h))pos[1]+=vel[1]*h;else vel[1]=0}const distance=Math.hypot(pos[0]-before[0],pos[1]-before[1]);if(mag){const a=Math.atan2(x,z);yaw+=clamp(Math.atan2(Math.sin(a-yaw),Math.cos(a-yaw)),-16*dt,16*dt)}
player.position.set(pos[0],.045+height(...pos),pos[1]);player.rotation.y=yaw;rig.pose(dt,distance,clock,distance>.0005,height);tracks.update(dt,pos,yaw,rig.state,distance>.0005,menuOpen||document.hidden,dream);
const ambientTime=reduced?0:clock;
const powderOn=powderEnabled&&!reduced,allowed=powderOn&&!menuOpen&&!dream&&!document.hidden;
if(powderOn){for(const p of powder)p.age=Math.min(1,p.age+dt);powderGap=Math.max(0,powderGap-dt);if(allowed&&distance>.0005&&powderGap===0&&walkable(...pos)){const side=powderNext%2===0?-1:1,c=Math.cos(yaw),s=Math.sin(yaw),px=pos[0]+side*.14*c-.12*s,pz=pos[1]-side*.14*s-.12*c;if(walkable(px,pz)){const p=powder[powderNext];powderNext=(powderNext+1)%POWDER_CAP;Object.assign(p,{age:0,x:px,z:pz,dx:side*.20*c-.24*s,dz:-side*.20*s-.24*c});powderTotal++;powderGap=.095;}}}
for(const o of dynamic){if(o.kind==='cloud'){const [x,y,z]=o.base,a=o.phase;o.q.position.set(x+.27*Math.sin(ambientTime*.24+a),y+.08*Math.sin(ambientTime*.35+a),z+.13*Math.cos(ambientTime*.27+a))}else if(o.kind==='fire'){const a=o.phase,phase=ambientTime*4+a*2.2;o.q.position.set(fx+(a-1)*.12,.49+.06*Math.sin(phase),fz+.04*Math.cos(phase));o.q.scaling.set(.19-.025*a,.34+.08*Math.sin(phase),.17);}}
hearthBase=(sky==='night'?.73:sky==='dusk'?.57:.34)+.055*Math.sin(ambientTime*4);
const hearthU=Math.max(0,Math.min(1,(4.5-Math.hypot(pos[0]-fx,pos[1]-fz))/2.7));hearthTarget=hearthWelcomeEnabled&&!document.hidden?hearthU*hearthU*(3-2*hearthU):0;hearthGlow=reduced?hearthTarget:hearthGlow+(hearthTarget-hearthGlow)*(1-Math.exp(-3.4*dt));warm.intensity=hearthBase+.48*hearthGlow;
const ca=Math.cos(angle),sa=Math.sin(angle);
for(let i=0;i<snowCount;i++){const p=snowSeed[i],q=(p.h+ambientTime*p.v)%1,y=.09+(1-q)*5.7,x=p.x+.23*Math.sin(q*6+i),z=p.z+.13*Math.sin(q*7+i*1.3),s=p.s,k=i*12,dx=s*ca,dz=-s*sa;if(powderOn&&i>=snowCount-POWDER_CAP){const o=powder[i-(snowCount-POWDER_CAP)],u=Math.min(1,o.age/.72),xx=o.x+o.dx*u,zz=o.z+o.dz*u,yy=height(xx,zz)+.09+.27*Math.sin(Math.PI*u),size=walkable(xx,zz)&&u<1?.115*Math.sin(Math.PI*u):0,ax=size*ca,az=-size*sa;snowVerts.set([xx-ax,yy-size,zz-az,xx+ax,yy-size,zz+az,xx+ax,yy+size,zz+az,xx-ax,yy+size,zz-az],k)}else snowVerts.set([x-dx,y-s,z-dz,x+dx,y-s,z+dz,x+dx,y+s,z+dz,x-dx,y+s,z-dz],k)}
snowMesh.updateVerticesData(B.VertexBuffer.PositionKind,snowVerts,false,false);
const cw=Math.max(1,canvas.clientWidth),ch=Math.max(1,canvas.clientHeight);requestedScale=platform.scale(cw,ch,rafSamples);if(cw!==cw0||ch!==ch0||Math.abs(engine.getHardwareScalingLevel()-1/requestedScale)>.0001){cw0=cw;ch0=ch;engine.setHardwareScalingLevel(1/requestedScale);engine.resize()}const asp=engine.getRenderWidth()/engine.getRenderHeight(),framingTarget=framing==='immersive'?(asp>=1.25?1.23:1.0):1.0;framingScale+=(framingTarget-framingScale)*smooth(14,dt);const hh=Math.max(6.6,6.45/asp)/(zoom*framingScale),rad=Math.hypot(14,10.85);
const grounded=terrainMode==='grounded',outerBlend=roamActive()?clamp((Math.hypot(pos[0]/rx,pos[1]/rz)-1.4)/.25,0,1):0,followLag=4.55+(Math.min(4.55,hh*.62)-4.55)*outerBlend,followWeight=grounded&&freedomEnabled?Math.max(0,1-followLag/Math.max(followLag,Math.hypot(...pos))):0;
for(let i=0;i<2;i++)follow[i]+=(pos[i]*followWeight-follow[i])*smooth(7,dt);
const tx=pan[0]+follow[0],tz=pan[2]+follow[1],ty=.35+pan[1]+(grounded?Math.max(0,groundHeight(tx,tz)):0);
const target=V(tx,ty,tz);
let viewPitch=pitch,clearance=0,nearClearance=0;
if(grounded){
 const minPitch=8*Math.PI/180,maxPitch=70*Math.PI/180;
 viewPitch=clamp(viewPitch,minPitch,maxPitch);
 function measure(p){const sp=Math.sin(p),cp=Math.cos(p),ey=ty+rad*sp,ex=tx+sa*rad*cp,ez=tz+ca*rad*cp;
  let near=Infinity;for(const u of [-1,-.5,0,.5,1]){const nx=ex+sa*(sp*hh-cp*camera.minZ)+ca*u*hh*asp,nz=ez+ca*(sp*hh-cp*camera.minZ)-sa*u*hh*asp,ny=ey-cp*hh-sp*camera.minZ;near=Math.min(near,ny-groundHeight(nx,nz))}
  const eye=ey-groundHeight(ex,ez);return {eye,near,safe:eye>=.7&&near>=.25}
 }
 let m=measure(viewPitch),lo=viewPitch;
 for(let k=0;k<40&&!m.safe&&viewPitch<maxPitch-1e-6;k++){lo=viewPitch;viewPitch=Math.min(maxPitch,viewPitch+.035);m=measure(viewPitch)}
 if(smoothCamera){
  // Refine the original first-safe bracket without rounding to 2-degree increments.
  if(m.safe&&viewPitch>lo){let hi=viewPitch;for(let k=0;k<10;k++){const mid=(lo+hi)/2;if(measure(mid).safe)hi=mid;else lo=mid}viewPitch=hi;m=measure(viewPitch)}
  // Safety rises immediately; release smoothly only if the actual interpolated pose remains safe.
  if(priorSafePitch!==null&&priorSafePitch>viewPitch){const eased=viewPitch+(priorSafePitch-viewPitch)*Math.exp(-dt*5),e=measure(eased);if(e.safe){viewPitch=eased;m=e}}
  priorSafePitch=viewPitch;
 }
 clearance=m.eye;nearClearance=m.near;
}else priorSafePitch=null;
cameraSafety={clearance,nearClearance,effectivePitch:viewPitch,requestedPitch:pitch};
const horizontal=rad*Math.cos(viewPitch);camera.position.set(sa*horizontal+target.x,target.y+rad*Math.sin(viewPitch),ca*horizontal+target.z);camera.setTarget(target);camera.orthoLeft=-hh*asp;camera.orthoRight=hh*asp;camera.orthoTop=hh;camera.orthoBottom=-hh;vista.update(angle,viewPitch,[tx,ty-.35,tz]);const label=zone();if(label!==location){location=label;$('location').textContent=label}
ice.update(dt,clock,pos,distance>.0005,menuOpen||dream||document.hidden,sky,reduced);sound.update(pos,angle,sky,menuOpen,dream,distance,ice.currentMode,restEnabled&&roamActive()?restSpecs:[],restVisit?.id??null,reduced?null:rig.state);rabbit.update(dt,pos,distance>.0005,menuOpen||document.hidden,dream,sky,reduced);$('iceThought').hidden=!ice.thoughtVisible||menuOpen||dream||document.hidden;wildUpdate(dt,pos,menuOpen||document.hidden,dream,sky,reduced,distance>.0005);restUpdate(dt);if(windowWelcomeEnabled){const d=Math.hypot(pos[0]-hx,pos[1]-(hz+1.2)),u=Math.max(0,Math.min(1,(5-d)/2.8));windowTarget=pos[1]>hz+1.7&&!document.hidden?u*u*(3-2*u):0;windowGlow=reduced?windowTarget:windowGlow+(windowTarget-windowGlow)*(1-Math.exp(-3.4*dt));windowMat.emissiveColor=C('#ffd294').scale((sky==='night'?.85:.46)+.72*windowGlow);}portalUpdate(dt);const start=performance.now();scene.render();lastMS=performance.now()-start;frames++;raf=requestAnimationFrame(frame)}
const gl=engine._gl,ext=gl.getExtension('WEBGL_debug_renderer_info');
window.snowState=()=>({frames,clock,freedom:freedomEnabled,cameraSafety:{...cameraSafety},cameraPosition:camera.position.asArray(),follow:[...follow],position:[...pos],velocity:[...vel],walkable:walkable(...pos),surface:height(...pos),bridge:bridgeAt(...pos),playerY:player.position.y,rig:rig.state,sky,angle,pitch,zoom,targetZoom,framing,framingScale,orthoHeight:camera.orthoTop-camera.orthoBottom,pan:[...pan],viewPointers:pointers.size,joystick,stick:[...stick],menuOpen,dream,dreamCount,location,quality:platform.quality,scale:requestedScale,css:[canvas.clientWidth,canvas.clientHeight],canvas:[canvas.width,canvas.height],dpr:devicePixelRatio,msaa:gl.getParameter(gl.SAMPLES),glError:gl.getError(),renderer:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER),ice:ice.inspect(),snow:{count:snowCount,sample:Array.from(snowVerts.slice(0,24)),finite:snowVerts.every(Number.isFinite),fire:fireMeshes.map(q=>q.position.asArray()),warmth:warm.intensity,reduced},envMeshes:staticMeshes.length+dynamic.length,envTriangles:[...staticMeshes,...dynamic.map(o=>o.q)].reduce((n,m)=>n+m.getTotalIndices()/3,0),playerParts:parts.length,activeMeshes:scene.getActiveMeshes().length,meshCount:scene.meshes.length,materials:scene.materials.length,textures:scene.textures.length,shadowCasters:shadow.getShadowMap().renderList.length,lastMS,layout:platform.layout,disposed});
window.snowHearthState=()=>({enabled:hearthWelcomeEnabled,glow:hearthGlow,target:hearthTarget,base:hearthBase,intensity:warm.intensity,range:warm.range,position:warm.position.asArray()});
window.snowWindowState=()=>({enabled:windowWelcomeEnabled,glow:windowGlow,target:windowTarget,emissive:windowMat.emissiveColor.asArray(),shared:mats.gold.emissiveColor.asArray(),material:windowMat.name});
window.snowPowderState=()=>({enabled:powderEnabled,active:powderEnabled&&!reduced,total:powderTotal,capacity:POWDER_CAP,ambientCount:powderEnabled&&!reduced?snowCount-POWDER_CAP:snowCount,slots:powder.map(p=>({...p})),vertices:Array.from(snowVerts.slice((snowCount-POWDER_CAP)*12))});
window.snowRoamInspect=()=>({active:roamActive(),limit:walkLimit(),radii:[rx*walkLimit()-.4,rz*walkLimit()-.4],guards:wildEnabled&&roamActive()?[...pineGuards,...birdGuards].map(([x,z,r])=>({x,z,r,blocked:!walkable(x,z)})):[],samples:Array.from({length:72},(_,i)=>{const a=i*TAU/72,x=rx*1.7*Math.cos(a),z=rz*1.7*Math.sin(a);return {x,z,y:height(x,z),walkable:walkable(x,z)}})});
 window.snowRoamProbe=(x,z)=>({x,z,y:height(x,z),walkable:walkable(x,z)});
 window.snowFreedomInspect=()=>({enabled:freedomEnabled,mode:terrainMode,limit:walkLimit(),samples:Array.from({length:24},(_,i)=>{const a=i*TAU/24,x=rx*1.25*Math.cos(a),z=rz*1.25*Math.sin(a);return {x,z,y:height(x,z),walkable:walkable(x,z)}})});
 window.snowInspect=()=>({rig:rig.inspect(),meshes:[...staticMeshes,...dynamic.map(o=>o.q)].map(m=>{const p=m.getVerticesData(B.VertexBuffer.PositionKind),idx=m.getIndices(),n=m.getVerticesData(B.VertexBuffer.NormalKind);return {name:m.name,vertices:p.length/3,triangles:idx.length/3,finite:p.every(Number.isFinite)&&n.every(Number.isFinite),validIndices:idx.every(i=>i>=0&&i<p.length/3)}})});
addEventListener('pagehide',()=>{if(disposed)return;disposed=true;release();cancelAnimationFrame(raf);sound.dispose();rabbit.dispose();tracks.dispose();scene.dispose();engine.dispose();window.snowDisposed=true},{once:true});raf=requestAnimationFrame(frame);platform.ready();
}catch(e){console.error(e);platform.fail(e);tracks?.dispose();rabbit?.dispose();sound?.dispose();scene?.dispose();engine?.dispose()}})();
