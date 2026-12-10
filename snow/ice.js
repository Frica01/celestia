/* LIVING ICE I — original geometry, no texture or external assets. */
'use strict';
function createLivingIce(B,scene,px,pz,rx,rz,angles,add){
 const TAU=2*Math.PI,C=h=>B.Color3.FromHexString(h),meshes=[],fish=[],events=[];
 const material=(name,hex)=>{const m=new B.StandardMaterial('SNOW_ICE_'+name,scene);m.diffuseColor=C(hex);m.specularColor=C('#151f24');m.emissiveColor=C(hex).scale(.10);return m};
 const bottomMat=material('depth','#568caa'),wallMat=material('edge-depth','#8bb7cc'),iceMat=material('veil','#c5e6ef'),shadowMat=material('swimmers','#253d54');
 iceMat.alpha=.44;iceMat.disableDepthWrite=true;iceMat.backFaceCulling=false;iceMat.specularColor=C('#8da9b8');iceMat.specularPower=64;
 shadowMat.disableLighting=true;shadowMat.backFaceCulling=false;shadowMat.emissiveColor=C('#304c62');wallMat.backFaceCulling=false;
 function mesh(name,p,idx,m,colors=null,up=false){const q=new B.Mesh(name,scene),d=new B.VertexData(),n=[];B.VertexData.ComputeNormals(p,idx,n);if(up&&n[1]<0){for(let i=0;i<idx.length;i+=3)[idx[i+1],idx[i+2]]=[idx[i+2],idx[i+1]];B.VertexData.ComputeNormals(p,idx,n)}d.positions=p;d.indices=idx;d.normals=n;d.uvs=new Float32Array(p.length/3*2);if(colors)d.colors=colors;d.applyToMesh(q,true);q.material=m;q.isPickable=false;q.receiveShadows=true;meshes.push(q);add(q);return q}
 const ring=(y,k)=>angles.flatMap(a=>[px+Math.cos(a)*rx*k,y,pz+Math.sin(a)*rz*k]);
 const n=angles.length,wallP=[...ring(0,1),...ring(-.32,1)],wallI=[];for(let i=0;i<n;i++){const j=(i+1)%n;wallI.push(i,j,n+i,j,n+j,n+i)}mesh('SNOW_ICE_basin_wall',wallP,wallI,wallMat);
 function fan(y,k){const p=[px,y,pz,...ring(y,k)],i=[];for(let j=0;j<n;j++)i.push(0,j+1,(j+1)%n+1);return [p,i]}
 const [bp,bi]=fan(-.32,1);mesh('SNOW_ICE_basin_bottom',bp,bi,bottomMat,null,true);
 const vp=[px,.021,pz,...ring(.021,.53),...ring(.021,1)],vi=[];for(let i=0;i<n;i++){const j=(i+1)%n;vi.push(0,i+1,j+1,i+1,n+i+1,j+1,j+1,n+i+1,n+j+1)}
 const col=new Float32Array(vp.length/3*4);for(let i=0;i<col.length;i+=4){const edge=i/4>n;col.set(edge?[.98,.99,1,1]:[.70,.86,.95,1],i)}
 const veil=mesh('SNOW_ICE_translucent_veil',vp,vi,iceMat,col,true);veil.alphaIndex=10;veil.hasVertexAlpha=false;
 // Bodies are closed, low-poly lofts in a real basin below the ice. Two small tail lobes bend with the swim.
 for(let k=0;k<3;k++){
  const scale=[1,.86,.72][k],p=[],idx=[],sections=[[-.31,.025,.023],[-.19,.066,.112],[.03,.080,.148],[.22,.058,.107],[.36,.009,.014]],seg=10;
  for(const [x,hy,w] of sections)for(let j=0;j<seg;j++){const a=j*TAU/seg;p.push(x*scale,Math.sin(a)*hy*scale,Math.cos(a)*w*scale)}
  for(let i=0;i<sections.length-1;i++)for(let j=0;j<seg;j++){const a=i*seg+j,b=i*seg+(j+1)%seg;idx.push(a,a+seg,b,b,a+seg,b+seg)}
  for(let j=1;j<seg-1;j++){idx.push(0,j+1,j);const a=(sections.length-1)*seg;idx.push(a,a+j,a+j+1)}
  const tailStart=p.length/3;p.push(-.25*scale,0,0,-.49*scale,.024*scale,.17*scale,-.43*scale,0,0,-.49*scale,.024*scale,-.17*scale,-.49*scale,-.024*scale,.17*scale,-.49*scale,-.024*scale,-.17*scale);idx.push(tailStart,tailStart+1,tailStart+2,tailStart,tailStart+2,tailStart+3,tailStart,tailStart+4,tailStart+1,tailStart,tailStart+3,tailStart+5,tailStart,tailStart+2,tailStart+4,tailStart,tailStart+5,tailStart+2,tailStart+1,tailStart+4,tailStart+2,tailStart+2,tailStart+5,tailStart+3);
  const q=mesh('SNOW_ICE_swimmer_'+k,p,idx,shadowMat);q.receiveShadows=false;fish.push({q,base:p.slice(),vertices:p.slice(),tailStart,phase:k*TAU/3,scale});
 }
 // Air inclusions are pale little closed ellipsoids, beneath the veil, fixed pool.
 const bubbleMat=material('air','#c5e1e8');bubbleMat.disableLighting=true;bubbleMat.emissiveColor=C('#9dc8da');const bubbles=[];for(let i=0;i<8;i++){const a=i*2.39996,r=.25+.09*(i%5),q=B.MeshBuilder.CreateSphere('ice-air-'+i,{diameter:1,segments:3},scene);q.position.set(px+rx*r*Math.cos(a),-.051,pz+rz*r*Math.sin(a));q.scaling.set(.05+.014*(i%3),.017,.039+.012*(i%3));bubbles.push(q)}const air=B.Mesh.MergeMeshes(bubbles,true,true);if(!air)throw Error('ice air merge');air.name='SNOW_ICE_air_inclusions';air.material=bubbleMat;air.isPickable=false;meshes.push(air);add(air);
 const iceTailEnabled=new URLSearchParams(window.location.search).get('iceTail')!=='0';let tailAmplitude=.065;
 let near=false,still=0,flee=0,mode='roam',time=0,lastThought=-30,thoughtUntil=0,seen=false,thoughts=true,thoughtCount=0;const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 function log(kind){events.push({kind,time});if(events.length>60)events.shift()}
 function clear(){thoughtUntil=0}function reset(){tailAmplitude=.065;near=false;still=0;flee=0;mode='roam';seen=false;clear();lastThought=time}function enable(v){thoughts=v;if(!v)clear()}
 function update(dt,t,pos,moving,paused,sky,reduced){
  if(!paused)time+=dt;else clear();const ax=(pos[0]-px)/rx,az=(pos[1]-pz)/rz,r=Math.hypot(ax,az),inside=r<=1.50;
  if(inside!==near){near=inside;still=0;seen=false;log(near?'approach':'leave');if(!near)clear()}
  if(near){if(moving)still=0;else still+=dt}else still=0;
  const goal=near&&still<2.7?1:0,old=mode;flee+=(goal-flee)*(1-Math.exp(-(goal?1.8:.85)*dt));mode=goal?'avoid':flee>.12?'return':near?'rest':'roam';if(mode!==old)log(mode);
  if(near&&!moving&&still>3.3&&!paused&&thoughts&&!seen&&time-lastThought>=24){seen=true;lastThought=time;thoughtUntil=time+3.3;thoughtCount++;log('thought')}
  const at=reduced?0:t,offset=reduced?0:flee;
  const tailTarget=iceTailEnabled?(reduced?0:sky==='night'?.032:mode==='rest'?.028:mode==='return'?.045:.065):.065;tailAmplitude=iceTailEnabled&&reduced?0:tailAmplitude+(tailTarget-tailAmplitude)*(1-Math.exp(-3*dt));
  for(let k=0;k<fish.length;k++){const f=fish[k],a=at*(.36+.025*k)+f.phase,ox=.60*Math.cos(a),oz=.48*Math.sin(a),awayX=-ax/Math.max(.1,r),awayZ=-az/Math.max(.1,r),u=ox+awayX*.27*offset,v=oz+awayZ*.27*offset,len=Math.hypot(u,v),cap=Math.min(1,.70/Math.max(.01,len));f.q.position.set(px+rx*u*cap,-.164-.015*k+.009*Math.sin(at*.8+k),pz+rz*v*cap);const vx=-rx*.60*Math.sin(a),vz=rz*.48*Math.cos(a);f.q.rotation.y=Math.atan2(-vz,vx);const bend=tailAmplitude*Math.sin(at*5.2+k*1.8);for(let j=f.tailStart;j<f.vertices.length/3;j++)f.vertices[j*3+2]=f.base[j*3+2]+bend*Math.max(0,(-f.base[j*3]-.25)/.24);f.q.updateVerticesData(B.VertexBuffer.PositionKind,f.vertices,true,false)}
  const glow=.075+.025*Math.sin(at*.58);iceMat.alpha=sky==='night'?.37:sky==='dusk'?.41:.44;iceMat.emissiveColor=C(sky==='night'?'#689fc9':'#b7dce7').scale(sky==='night'?.20+glow:glow);bottomMat.emissiveColor=C('#568caa').scale(sky==='night'?.24:.10);
  for(let i=0;i<col.length/4;i++){const edge=i>n,phase=.035*Math.sin(at*.6+(i%n)*.13);col[i*4]=edge?.97:.71+phase;col[i*4+1]=edge?.99:.87+phase;col[i*4+2]=1}veil.updateVerticesData(B.VertexBuffer.ColorKind,col,false,false);
 }
 function inspect(){return {near,still,flee,mode,time,tailAmplitude,iceTailEnabled,thought:thoughtUntil>time,thoughtCount,thoughts,events:events.slice(),surfaceY:.021,alpha:iceMat.alpha,depthWrite:!iceMat.disableDepthWrite,alphaIndex:veil.alphaIndex,iceColor:Array.from(col.slice(0,12)),fish:fish.map(f=>{f.q.computeWorldMatrix(true);const bb=f.q.getBoundingInfo().boundingBox;const world=f.q.getWorldMatrix();let radius=0;for(let j=0;j<f.vertices.length;j+=3){const p=B.Vector3.TransformCoordinates(B.Vector3.FromArray(f.vertices,j),world);radius=Math.max(radius,Math.hypot((p.x-px)/rx,(p.z-pz)/rz))}return {radius,pos:f.q.position.asArray(),yaw:f.q.rotation.y,tail:f.vertices.slice(f.tailStart*3),min:bb.minimumWorld.asArray(),max:bb.maximumWorld.asArray()}}),triangles:meshes.reduce((n,m)=>n+m.getTotalIndices()/3,0),meshes:meshes.length}}
 return {update,inspect,clear,reset,enable,meshes,get currentMode(){return mode},get thoughtVisible(){return thoughtUntil>time},get thoughtEnabled(){return thoughts}};
}
