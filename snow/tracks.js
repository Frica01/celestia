/* Snow Tracks I: bounded footprint mesh and original articulated miniature snow hare. */
'use strict';
function createSnowTracks(B,scene,walkable,add){
 const C=h=>B.Color3.FromHexString(h),mat=(name,hex,em=.04)=>{const m=new B.StandardMaterial('SNOW_TRACKS_'+name,scene);m.diffuseColor=C(hex);m.emissiveColor=C(hex).scale(em);m.specularColor=C('#26333b');return m};
 const fur=mat('fur','#f2f5ef',.10),ears=mat('inner-ear','#d5abb7',.11),feet=mat('paw','#c8d6dd'),eyes=mat('eyes','#354452',.12),nose=mat('nose','#887585');
 const root=new B.TransformNode('SNOW_HARE_root',scene),body=new B.TransformNode('SNOW_HARE_body',scene),head=new B.TransformNode('SNOW_HARE_head',scene);body.parent=root;head.parent=body;head.position.set(0,.34,.20);
 const meshes=[],paws=[],earNodes=[];function orb(name,parent,x,y,z,rx,ry,rz,m,seg=4){const q=B.MeshBuilder.CreateSphere('SNOW_HARE_'+name,{diameter:1,segments:seg},scene);q.parent=parent;q.position.set(x,y,z);q.scaling.set(rx*2,ry*2,rz*2);q.material=m;q.isPickable=false;q.receiveShadows=true;meshes.push(q);add(q);return q}
 orb('body',body,0,.25,-.045,.205,.20,.285,fur,5);orb('head',head,0,.11,.05,.193,.181,.182,fur,5);orb('tail',body,0,.27,-.292,.103,.098,.099,fur);
 for(const side of [-1,1]){const ear=new B.TransformNode('SNOW_HARE_ear_'+side,scene);ear.parent=head;ear.position.set(side*.095,.23,.015);ear.rotation.z=side*-.18;earNodes.push(ear);orb('ear_outer_'+side,ear,0,.168,0,.069,.206,.055,fur);orb('ear_inner_'+side,ear,0,.172,.042,.039,.152,.021,ears,3);orb('eye_'+side,head,side*.141,.145,.155,.027,.037,.025,eyes,3);
 for(const [z,label] of [[.155,'front'],[-.155,'back']]){const q=orb(label+'_paw_'+side,root,side*.108,.064,z,.081,.055,.111,feet,4);paws.push(q)}}
 orb('nose',head,0,.067,.217,.038,.026,.028,nose,3);
 // One transparent mesh, fixed capacity, per-vertex opacity; fade without allocating meshes.
 const capacity=40,segments=10,positions=new Float32Array(capacity*(segments+1)*3),normals=new Float32Array(positions.length),colors=new Float32Array(capacity*(segments+1)*4),indices=[],marks=Array(capacity).fill(null);for(let i=0;i<capacity;i++){const a=i*(segments+1);for(let j=0;j<segments;j++)indices.push(a,a+(j+1)%segments+1,a+j+1);for(let j=0;j<=segments;j++){normals[(a+j)*3+1]=1;colors.set([.38,.53,.63,0],(a+j)*4)}}
 const track=new B.Mesh('SNOW_TRACKS_fixed_40',scene),vd=new B.VertexData();vd.positions=positions;vd.normals=normals;vd.indices=indices;vd.colors=colors;vd.uvs=new Float32Array(positions.length/3*2);vd.applyToMesh(track,true);const tm=mat('impression','#ffffff',0);tm.disableLighting=true;tm.emissiveColor=C('#ffffff');tm.alpha=1;tm.transparencyMode=B.Material.MATERIAL_ALPHABLEND;tm.disableDepthWrite=true;tm.backFaceCulling=false;track.material=tm;track.hasVertexAlpha=true;track.alphaIndex=5;track.isPickable=false;track.alwaysSelectAsActiveMesh=true;meshes.push(track);add(track);
 const center=[-2.65,3.13],nodes=Array.from({length:6},(_,i)=>[center[0]+.53*Math.cos(i*Math.PI/3),center[1]+.34*Math.sin(i*Math.PI/3)]),safe=(x,z,r=.23)=>walkable(x,z)&&Array.from({length:8},(_,i)=>i*Math.PI/4).every(a=>walkable(x+r*Math.cos(a),z+r*Math.sin(a)));
 for(const a of nodes)for(const b of nodes)for(let i=0;i<=12;i++){const u=i/12;if(!safe(a[0]*(1-u)+b[0]*u,a[1]*(1-u)+b[1]*u))throw Error('snow hare patch clearance')}
 let cursor=0,stampCount=0,expired=0,time=0,stance=[false,false],lastStamp=[null,null],events=[],at=0,from=nodes[0],to=nodes[0],hop=1,wait=.6,near=false,mode='rest',yaw=0,still=0,step=0;root.position.set(...[from[0],0,from[1]]);
 function event(kind,extra={}){events.push({kind,time,...extra});if(events.length>80)events.shift()}
 function clear(){marks.fill(null);for(let i=3;i<colors.length;i+=4)colors[i]=0;track.updateVerticesData(B.VertexBuffer.ColorKind,colors,false,false);lastStamp=[null,null];stance=[false,false];event('clear')}
 function stamp(x,z,a,side){if(!safe(x,z,.14)||lastStamp[side]&&Math.hypot(x-lastStamp[side][0],z-lastStamp[side][1])<.28)return;const j=cursor;cursor=(cursor+1)%capacity;lastStamp[side]=[x,z];marks[j]={x,z,a,side,born:time};stampCount++;const i=j*(segments+1),ca=Math.cos(a),sa=Math.sin(a);positions.set([x,.026,z],i*3);for(let k=0;k<segments;k++){const q=k*2*Math.PI/segments,lx=.074*Math.cos(q),lz=.132*Math.sin(q);positions.set([x+lx*ca+lz*sa,.026,z-lx*sa+lz*ca],(i+k+1)*3)}event('stamp',{x,z,side})}
 function update(dt,pos,yawPlayer,rig,moving,paused,reduced){
  time+=dt;let dirty=false;
  const s=[!!rig.stanceL,!!rig.stanceR];
  if(!paused&&moving&&rig.blend>.18){for(let i=0;i<2;i++)if(s[i]&&!stance[i]){const lx=i?.13:-.13,lz=.06+(i?rig.footR:rig.footL)[0],ca=Math.cos(yawPlayer),sa=Math.sin(yawPlayer);const before=stampCount;stamp(pos[0]+lx*ca+lz*sa,pos[1]-lx*sa+lz*ca,yawPlayer,i);dirty=dirty||stampCount!==before}}
  stance=s;if(!moving)stance=[false,false];if(dirty)track.updateVerticesData(B.VertexBuffer.PositionKind,positions,false,false);
  let active=false;for(let i=0;i<capacity;i++){const m=marks[i];let a=0;if(m){const age=time-m.born;if(age>=18){marks[i]=null;expired++;event('fade',{side:m.side})}else{a=.32*Math.min(1,(18-age)/6);active=true}}for(let k=0;k<=segments;k++)colors[(i*(segments+1)+k)*4+3]=a}
  if(active||dirty||marks.every(m=>!m))track.updateVerticesData(B.VertexBuffer.ColorKind,colors,false,false);
  const d=Math.hypot(pos[0]-root.position.x,pos[1]-root.position.z),close=d<1.9;
  if(close!==near){near=close;still=0;event(close?'hare-approach':'hare-leave')}if(near&&!moving)still+=dt;else still=0;
  if(!reduced){if(hop<1){hop=Math.min(1,hop+dt/.57);const u=hop*hop*(3-2*hop);root.position.set(from[0]+(to[0]-from[0])*u,.13*Math.sin(Math.PI*hop),from[1]+(to[1]-from[1])*u);if(hop===1){root.position.y=0;wait=near?.65:2.1;event('hare-land')}}else{wait-=dt;if(wait<=0){from=[root.position.x,root.position.z];if(near&&still<2.7){to=nodes.reduce((a,b)=>Math.hypot(b[0]-pos[0],b[1]-pos[1])>Math.hypot(a[0]-pos[0],a[1]-pos[1])?b:a,nodes[0]);mode='retreat'}else if(near){to=from;mode='rest';wait=1.2}else{step=(step+1)%nodes.length;to=nodes[step];mode='hop'}if(Math.hypot(to[0]-from[0],to[1]-from[1])>.1){hop=0;const target=Math.atan2(to[0]-from[0],to[1]-from[1]);yaw=target;event('hare-hop',{mode})}else wait=.8}}}
  else {mode='rest';root.position.y=0}
  root.rotation.y=yaw;body.scaling.y=1+(reduced?0:.016*Math.sin(time*2.8));head.rotation.x=reduced?0:.055*Math.sin(time*2.1);for(let i=0;i<earNodes.length;i++){earNodes[i].rotation.x=near&&still<2.7?-.16:reduced?0:.14+.045*Math.sin(time*1.7+i);earNodes[i].rotation.z=(i?1:-1)*(-.18-.045*Math.sin(reduced?0:time*1.9))}
  if(hop>=1&&near&&still>=2.7)mode='rest';
 }
 function inspect(){root.computeWorldMatrix(true);for(const p of paws)p.computeWorldMatrix(true);return {capacity,stampCount,expired,time,marks:marks.filter(Boolean).map(m=>({...m,age:time-m.born,opacity:.32*Math.min(1,(18-(time-m.born))/6)})),hare:{pos:root.position.asArray(),yaw,near,still,mode,hop,ears:earNodes.map(n=>n.rotation.asArray()),pawMin:paws.map(p=>p.getBoundingInfo().boundingBox.minimumWorld.y),safe:safe(root.position.x,root.position.z)},events:events.slice(),triangles:meshes.reduce((n,m)=>n+m.getTotalIndices()/3,0),meshes:meshes.length,finite:positions.every(Number.isFinite)&&colors.every(Number.isFinite)}}
 return {update,inspect,clear,meshes};
}
