/* PEACH LIVING CREEK I. Original closed loft bodies, open decorative fins.
   World Y up, local +X forward, no imported assets or changes to player collision. */
'use strict';
function createPeachFish(B,scene,river){
 const TAU=Math.PI*2,fish=[],meshes=[],materials=[],events=[],clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 function mat(name,color){const m=new B.StandardMaterial('PEACH_FISH_'+name,scene);m.diffuseColor=B.Color3.FromHexString(color);m.emissiveColor=m.diffuseColor.scale(.20);m.specularColor=new B.Color3(.09,.09,.09);m.backFaceCulling=false;materials.push(m);return m}
 const palette=[mat('gold','#D4A154'),mat('coral','#D7795D'),mat('ink','#456C70')];
 for(let k=0;k<6;k++){
  const size=[1,.88,.79,.96,.85,.74][k],p=[],idx=[],sections=[[-.16,.010,.013],[-.09,.036,.043],[.04,.044,.055],[.15,.026,.032],[.185,.008,.009]],n=8;
  for(const [x,y,z] of sections)for(let j=0;j<n;j++){const a=j*TAU/n;p.push(x*size,Math.sin(a)*y*size,Math.cos(a)*z*size)}
  for(let i=0;i<sections.length-1;i++)for(let j=0;j<n;j++){const a=i*n+j,b=i*n+(j+1)%n;idx.push(a,b,a+n,b,b+n,a+n)}
  for(let j=1;j<n-1;j++){idx.push(0,j+1,j);const a=(sections.length-1)*n;idx.push(a,a+j,a+j+1)}
  const tail=p.length/3;p.push(-.15*size,0,0,-.265*size,.018*size,.078*size,-.224*size,0,0,-.265*size,-.018*size,-.078*size);idx.push(tail,tail+1,tail+2,tail,tail+2,tail+3);
  const fin=p.length/3;p.push(.015*size,.036*size,0,-.075*size,.071*size,0,-.10*size,.025*size,0,.03*size,0,.034*size,-.045*size,-.013*size,.10*size,-.075*size,-.01*size,.036*size,.03*size,0,-.034*size,-.045*size,-.013*size,-.10*size,-.075*size,-.01*size,-.036*size);idx.push(fin,fin+1,fin+2,fin+3,fin+4,fin+5,fin+6,fin+7,fin+8);
  const q=new B.Mesh('PEACH_FISH_swimmer_'+k,scene),v=new B.VertexData(),normal=[];B.VertexData.ComputeNormals(p,idx,normal);v.positions=p;v.indices=idx;v.normals=normal;v.applyToMesh(q,true);q.material=palette[k%3];q.isPickable=false;fish.push({q,base:p.slice(),p:p.slice(),tail,fin,size,phase:(k%3)*.68+(k>=3?2.1:0),center:k<3?-1.85:1.85});meshes.push(q)
 }
 const gatherEnabled=new URLSearchParams(window.location.search).get('fishGather')!=='0';let gather=0,gatherTarget=0;
 const finMotionEnabled=new URLSearchParams(window.location.search).get('fishFin')!=='0';
 const tailCalmEnabled=new URLSearchParams(window.location.search).get('fishTail')!=='0';let tailAmplitude=.05;let time=0,speed=.65,mode='roam',near=false,still=0,scare=0,disposed=false;
 function log(kind){events.push({kind,time});if(events.length>80)events.shift()}
 function pose(dt,player,moving,paused,quiet,sky,reduced){
  if(disposed||paused)return;time+=dt;const r=river(player[0]),close=Math.abs(player[0])<3.65&&Math.abs(player[1]-r.c)<1.90;
  if(close&&!near){near=true;scare=moving?1.1:0;log('approach')}else if(!close&&near){near=false;log('leave')}
  if(close&&!moving)still+=dt;else still=0;scare=Math.max(0,scare-dt);
  const targetMode=quiet?'quiet':sky==='night'?'night':scare>0?'scatter':near&&still>1.4?'rest':'roam';
  if(targetMode!==mode){mode=targetMode;log(mode)}
  gatherTarget=gatherEnabled&&!reduced&&mode==='rest'?(player[1]>=r.c?1:-1):0;gather=reduced?0:gather+(gatherTarget-gather)*(1-Math.exp(-2*dt));
  const target={quiet:.26,night:.25,scatter:1.45,rest:.35,roam:.65}[mode];speed+=(target-speed)*(1-Math.exp(-2.4*dt));const tailTarget=tailCalmEnabled&&!reduced?{quiet:.022,night:.024,scatter:.05,rest:.028,roam:.05}[mode]:.05;tailAmplitude+=(tailTarget-tailAmplitude)*(1-Math.exp(-3*dt));
  for(let i=0;i<fish.length;i++){
   const f=fish[i],q=f.q;if(!reduced)f.phase+=dt*speed*(1+.025*(i%3));const a=f.phase,span=1.03+.10*(i%3),lateral=.21+.025*(i%3),x=f.center+span*Math.cos(a),r=river(x),z=r.c+lateral*Math.sin(a)+.22*gather,vx=-span*Math.sin(a),vz=lateral*Math.cos(a)+.38*.46*Math.cos(x*.46)*vx;
   q.position.set(x,-.225+.012*Math.sin(a*1.8+i)+.035*Math.abs(gather),z);q.rotation.y=Math.atan2(-vz,vx);
   for(let j=f.tail;j<f.fin;j++){const b=j*3,w=clamp((-f.base[b]-.15*f.size)/(.12*f.size),0,1);f.p[b+2]=f.base[b+2]+w*tailAmplitude*f.size*Math.sin(a*9+j%2*.12)}
   // Keep both pectoral roots fixed, swing each existing triangular fin about its local X axis.
   const finAngle=finMotionEnabled&&!reduced?.12*Math.sin(a*7+i*.4):0;
   for(const j of [f.fin+3,f.fin+6]){const b=j*3,sign=j===f.fin+3?1:-1,c=Math.cos(finAngle*sign),s=Math.sin(finAngle*sign),y=f.base[b+1],z=f.base[b+2];for(let k=0;k<3;k++){const n=b+k*3,dy=f.base[n+1]-y,dz=f.base[n+2]-z;f.p[n+1]=y+dy*c-dz*s;f.p[n+2]=z+dy*s+dz*c;}}
   q.updateVerticesData(B.VertexBuffer.PositionKind,f.p,false,false);
  }
 }
 function reset(){gather=gatherTarget=0;time=0;speed=.65;tailAmplitude=.05;mode='roam';near=false;still=scare=0;events.length=0;fish.forEach((f,k)=>f.phase=(k%3)*.68+(k>=3?2.1:0));pose(0,[0,4.55],false,false,false,'day',false)}
 function inspect(){return {gatherEnabled,gather,gatherTarget,mode,near,still,scare,time,speed,tailAmplitude,tailCalmEnabled,finMotionEnabled,disposed,count:disposed?0:fish.length,triangles:disposed?0:meshes.reduce((n,m)=>n+m.getTotalIndices()/3,0),events:events.slice(),fish:disposed?[]:fish.map(f=>{const m=f.q,w=m.computeWorldMatrix(true),p=m.getVerticesData(B.VertexBuffer.PositionKind),min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];let clearance=Infinity;for(let i=0;i<p.length;i+=3){const v=B.Vector3.TransformCoordinates(new B.Vector3(p[i],p[i+1],p[i+2]),w),a=v.asArray(),r=river(v.x);for(let j=0;j<3;j++){min[j]=Math.min(min[j],a[j]);max[j]=Math.max(max[j],a[j])}clearance=Math.min(clearance,r.half-Math.abs(v.z-r.c))}return {position:m.position.asArray(),yaw:m.rotation.y,phase:f.phase,min,max,clearance,finite:p.every(Number.isFinite),tail:f.p.slice(f.tail*3,f.fin*3),baseTail:f.base.slice(f.tail*3,f.fin*3),tailStart:f.tail,finStart:f.fin,baseFin:f.base.slice(f.fin*3),fin:f.p.slice(f.fin*3),size:f.size}})}}
 function dispose(){if(disposed)return;disposed=true;for(const m of meshes)m.dispose(false,false);for(const m of materials)m.dispose()}
 reset();return {meshes,update:pose,reset,inspect,dispose}
}
