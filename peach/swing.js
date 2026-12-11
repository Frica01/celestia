/* CELESTIA Peach Swing I. Original low-poly timber frame and local toy seated pose.
   Y up; +Z faces creek-side path; no shared rig edits, no new assets. */
'use strict';
function createPeachSwing(B,scene,player,parts,rig,reduced){
 const X=-2.65,Z=1.95,H=2.38,L=1.92,TOP=.06,HEM=.04,ROPE=.41,V=(x,y,z)=>new B.Vector3(x,y,z),meshes=[],materials=[];
 const pivot=new B.TransformNode('PEACH_SWING_pivot',scene);pivot.position.set(X,H,Z);
 function mat(n,h){const m=new B.StandardMaterial('PEACH_SWING_'+n,scene);m.diffuseColor=B.Color3.FromHexString(h);m.emissiveColor=m.diffuseColor.scale(.08);m.specularColor=new B.Color3(.08,.065,.05);materials.push(m);return m}
 const timber=mat('timber','#A57D59'),seatMat=mat('seat','#D6AC79'),ropeMat=mat('rope','#E8D4AD'),shoeMat=mat('stone','#A5ACA0');
 function box(n,w,h,d,x,y,z,m,parent=null){const q=B.MeshBuilder.CreateBox('PEACH_SWING_'+n,{width:w,height:h,depth:d},scene);q.parent=parent;q.position.set(x,y,z);q.material=m;q.isPickable=false;q.receiveShadows=true;meshes.push(q);return q}
 for(const s of [-1,1])for(const t of [-1,1]){
  const x=X+s*.78,za=Z+t*.56,zb=Z+t*.035,ya=.10,yb=H;
  const dy=yb-ya,dz=zb-za,q=box('leg_'+s+'_'+t,.13,Math.hypot(dy,dz),.15,x,(ya+yb)/2,(za+zb)/2,timber);q.rotation.x=Math.atan2(dz,dy);
  box('footing_'+s+'_'+t,.23,.11,.24,x,.055,za,shoeMat);
 }
 box('beam',1.85,.16,.20,X,H+.08,Z,timber);
 for(const s of [-1,1])box('brace_'+s,.13,.12,1.03,X+s*.78,.48,Z,timber);
 const board=box('seat',1.02,.12,.52,0,-L,0,seatMat,pivot);
 for(const s of [-1,1]){
  const q=B.MeshBuilder.CreateCylinder('PEACH_SWING_rope_'+s,{height:L-TOP,diameter:.027,tessellation:6},scene);
  q.parent=pivot;q.position.set(s*ROPE,-(L-TOP)/2,0);q.material=ropeMat;q.isPickable=false;meshes.push(q);
 }
 const sk=parts[0].mesh.skeleton,bones=Object.fromEntries(sk.bones.map(b=>[b.name,b]));
 const names=['Torso','Head','Shoulder.L','Shoulder.R','Foot.L','Foot.R'];rig.reset();const rest=Object.fromEntries(names.map(n=>[n,bones[n].getPosition(B.Space.LOCAL).clone()]));
 const changes={'Torso':[0,-.10,0,0,0,0],'Head':[0,0,0,-.035,0,0],'Shoulder.L':[-.08,.12,-.035,0,0,0],'Shoulder.R':[.08,.12,-.035,0,0,0],'Foot.L':[0,-.17,.46,0,0,0],'Foot.R':[0,-.17,.46,0,0,0]};
 let mode='idle',theta=0,phase=0,time=0,blend=0,anchor=null,anchorYaw=0,from=null,fromYaw=0,disposed=false,rides=0,exits=0,travel=0,landingFrom=1,settleRideTime=0,settleFromPhase=0;
 const calmEnabled=new URLSearchParams(window.location.search).get('swingCalm')!=='0';
 const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
 // The source toy has robe + two shoes, no leg geometry. Keep the existing rig and exact walking buffers.
 const K=B.VertexBuffer,robe=parts.find(o=>o.name==='Robe').mesh;robe.makeGeometryUnique();
 const restP=Float32Array.from(robe.getVerticesData(K.PositionKind)),restN=Float32Array.from(robe.getVerticesData(K.NormalKind)),robeIndices=Array.from(robe.getIndices()),seatedP=Float32Array.from(restP),scratchP=new Float32Array(restP.length),scratchN=new Float32Array(restN.length);
 for(let i=0;i<restP.length;i+=3){const y=restP[i+1],k=1-ease((y-.18)/.30);seatedP[i+1]=y-.72*(y-.04)*k;seatedP[i+2]=restP[i+2]+.19*k}
 robe.setVerticesData(K.PositionKind,restP.slice(),true);robe.setVerticesData(K.NormalKind,restN.slice(),true);
 const legs=[],rings=[[.125,.275,.075,.055],[.065,.360,.080,.070],[-.115,.465,.069,.059]],N=8;
 for(const side of [-1,1]){
  const p=[],idx=[];for(const [y,z,rx,rz] of rings)for(let i=0;i<N;i++){const a=2*Math.PI*i/N;p.push(side*.13+rx*Math.cos(a),y,z+rz*Math.sin(a))}
  for(let j=0;j<2;j++)for(let i=0;i<N;i++){const a=j*N+i,b=j*N+(i+1)%N,c=a+N,d=b+N;idx.push(a,b,c,b,d,c)}
  const top=p.length/3;p.push(side*.13,rings[0][0],rings[0][1]);const bottom=p.length/3;p.push(side*.13,rings[2][0],rings[2][1]);
  for(let i=0;i<N;i++){let n=(i+1)%N;idx.push(top,n,i,bottom,2*N+i,2*N+n)}
  const normals=[];B.VertexData.ComputeNormals(p,idx,normals);if(normals[0]<0){for(let i=0;i<idx.length;i+=3)[idx[i+1],idx[i+2]]=[idx[i+2],idx[i+1]];B.VertexData.ComputeNormals(p,idx,normals)}
  const q=new B.Mesh('PEACH_SWING_seated_leg_'+side,scene),v=new B.VertexData();v.positions=p;v.indices=idx;v.normals=normals;v.applyToMesh(q);q.parent=player;q.material=robe.material;q.isPickable=false;q.receiveShadows=true;q.setEnabled(false);meshes.push(q);legs.push({mesh:q,side,top,bottom});
 }
 let lastShape=-1;function shape(a){if(lastShape===a)return;lastShape=a;
  if(a===0){robe.updateVerticesData(K.PositionKind,restP,true);robe.updateVerticesData(K.NormalKind,restN)}
  else{for(let i=0;i<restP.length;i++)scratchP[i]=restP[i]+(seatedP[i]-restP[i])*a;B.VertexData.ComputeNormals(scratchP,robeIndices,scratchN);if(scratchN.reduce((n,v,i)=>n+v*restN[i],0)<0)for(let i=0;i<scratchN.length;i++)scratchN[i]*=-1;robe.updateVerticesData(K.PositionKind,scratchP,true);robe.updateVerticesData(K.NormalKind,scratchN)}
  for(const o of legs){const t=ease((a-.65)/.35);o.mesh.setEnabled(t>.001);o.mesh.scaling.set(t,t,t);const x=o.side*.13,y=.125,z=.275;o.mesh.position.set(x*(1-t),y*(1-t),z*(1-t))}
 }
 shape(0);
 // Triangle/box SAT in actual seat space. A 0.002 inset excludes intended surface contact only.
 function intersectsSeat(a,b,c){const center=[0,-L,0],half=[.508,.058,.258],v=[a,b,c].map(p=>[p[0]-center[0],p[1]-center[1],p[2]-center[2]]),sub=(x,y)=>x.map((n,i)=>n-y[i]),cross=(x,y)=>[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]],dot=(x,y)=>x.reduce((n,q,i)=>n+q*y[i],0),edges=[sub(v[1],v[0]),sub(v[2],v[1]),sub(v[0],v[2])],axes=[[1,0,0],[0,1,0],[0,0,1]];const tests=[...axes,cross(edges[0],edges[1]),...edges.flatMap(e=>axes.map(ax=>cross(e,ax)))];for(const ax of tests){if(dot(ax,ax)<1e-18)continue;const d=v.map(q=>dot(q,ax)),r=ax.reduce((n,q,i)=>n+Math.abs(q)*half[i],0);if(Math.min(...d)>r||Math.max(...d)<-r)return false}return true}
 // Ray parity, non-axis direction, unique crossing distances; actual cap centers must be inside corresponding meshes.
 function inside(p,m){const d=[.317,.573,.756],hits=[],sub=(a,b)=>a.map((v,i)=>v-b[i]),dot=(a,b)=>a.reduce((n,v,i)=>n+v*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];for(let i=0;i<m.indices.length;i+=3){const a=m.points[m.indices[i]],b=m.points[m.indices[i+1]],c=m.points[m.indices[i+2]],e1=sub(b,a),e2=sub(c,a),h=cross(d,e2),det=dot(e1,h);if(Math.abs(det)<1e-10)continue;const f=1/det,s=sub(p,a),u=f*dot(s,h);if(u<0||u>1)continue;const q=cross(s,e1),v=f*dot(d,q),t=f*dot(e2,q);if(v>=0&&u+v<=1&&t>1e-7&&!hits.some(x=>Math.abs(x-t)<1e-6))hits.push(t)}return hits.length%2===1}
 function actualGeometry(inv,raw=false){const rows=[...parts.filter(o=>/Robe|Shoe|Hand/.test(o.name)).map(o=>({name:o.name,mesh:o.mesh})),...legs.filter(o=>o.mesh.isEnabled()).map(o=>({name:'Leg',mesh:o.mesh,...o}))].map(o=>{const p=o.mesh.getPositionData(true,false),w=o.mesh.computeWorldMatrix(true),points=[];for(let i=0;i<p.length;i+=3)points.push(B.Vector3.TransformCoordinates(B.Vector3.TransformCoordinates(V(p[i],p[i+1],p[i+2]),w),inv).asArray());return {...o,points,indices:Array.from(o.mesh.getIndices())}});
 const robeRow=rows.find(o=>o.name==='Robe'),shoes=rows.filter(o=>o.name==='Shoe'),collisions=[];for(const o of rows){let count=0;for(let i=0;i<o.indices.length;i+=3)if(intersectsSeat(...o.indices.slice(i,i+3).map(j=>o.points[j])))count++;collisions.push({name:o.mesh.name,count})}
 const joints=rows.filter(o=>o.name==='Leg').map(o=>{const shoe=shoes.find(s=>Math.sign(s.points.reduce((n,p)=>n+p[0],0))===o.side);return {side:o.side,robe:inside(o.points[o.top],robeRow),shoe:!!shoe&&inside(o.points[o.bottom],shoe),top:o.points[o.top],bottom:o.points[o.bottom]}});
 const result={collisions,joints,finite:rows.every(o=>o.points.every(p=>p.every(Number.isFinite))),restExact:Array.from(robe.getVerticesData(K.PositionKind)).every((v,i)=>v===restP[i])&&Array.from(robe.getVerticesData(K.NormalKind)).every((v,i)=>v===restN[i]),shape:lastShape,legEnabled:legs.filter(o=>o.mesh.isEnabled()).length};
 if(raw)result.raw=rows.map(o=>({name:o.mesh.name,points:o.points,indices:o.indices,top:o.top??null,bottom:o.bottom??null,side:o.side??null}));return result
 }

 const angleDelta=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
 function localPose(a){for(const n of names){const d=changes[n],b=bones[n];b.setPosition(rest[n].add(V(d[0]*a,d[1]*a,d[2]*a)),B.Space.LOCAL);b.setRotation(V(d[3]*a,d[4]*a,d[5]*a),B.Space.LOCAL)}shape(a);sk.prepare(true);blend=a}
 function target(){pivot.computeWorldMatrix(true);return B.Vector3.TransformCoordinates(V(0,-L+TOP-HEM,0),pivot.getWorldMatrix())}
 function place(a,p,yaw){const t=target();player.position.copyFrom(B.Vector3.Lerp(p,t,a));player.rotation.set(theta*a,yaw+angleDelta(yaw,0)*a,0);localPose(a)}
 // Lift, travel over the board while forming the seated pose, then descend.
 // Reverse the same continuous path on exit; at no time translate a low shoe through the board.
 function transfer(progress){travel=Math.max(0,Math.min(1,progress));const t=target(),h=Math.max(from.y,t.y)+.30;
  const rise=ease(travel/.30),across=ease((travel-.30)/.42),down=ease((travel-.72)/.28);
  player.position.copyFrom(B.Vector3.Lerp(from,t,across));player.position.y=travel<=.30?from.y+(h-from.y)*rise:travel<=.72?h:h+(t.y-h)*down;
  player.rotation.set(0,fromYaw+angleDelta(fromYaw,0)*across,0);localPose(across)
 }
 function blocked(x,z){return Math.abs(x-X)<.96&&Math.abs(z-Z)<.76}
 function near(p){return Math.hypot(p[0]-X,p[1]-Z)<1.55&&!blocked(...p)}
 function start(p,yaw){if(disposed||mode!=='idle'||!near(p))return false;anchor=[...p];anchorYaw=yaw;from=player.position.clone();fromYaw=yaw;time=phase=theta=travel=0;landingFrom=1;pivot.rotation.x=0;rig.reset();mode='boarding';rides++;return true}
 function leave(){if(mode==='boarding'){landingFrom=travel;mode='landing';time=0;return true}if(mode==='riding'){settleRideTime=time;settleFromPhase=phase;mode='settling';time=0;return true}return false}
 function cancel(){mode='idle';theta=phase=time=blend=travel=0;landingFrom=1;pivot.rotation.x=0;anchor=null;player.rotation.x=0;shape(0);rig.reset()}
 function update(dt,paused){if(disposed||mode==='idle'||paused)return false;time+=dt;
  if(mode==='boarding'){transfer(time/1.15);if(travel===1){mode='riding';time=0}return false}
  if(mode==='riding'){if(!reduced)phase+=dt*TAU/3.8;theta=reduced?0:.22*Math.sin(phase)*ease(time/1.4);pivot.rotation.x=theta;place(1,from,fromYaw);return false}
  if(mode==='settling'){if(calmEnabled&&!reduced){phase=settleFromPhase+time*TAU/3.8;theta=.22*Math.sin(phase)*ease((settleRideTime+time)/1.4)*(1-ease(time/1.8))}else theta*=Math.exp(-5*dt);pivot.rotation.x=theta;place(1,from,fromYaw);if(calmEnabled&&!reduced?time>=1.8:Math.abs(theta)<.004){theta=0;pivot.rotation.x=0;transfer(1);landingFrom=1;mode='landing';time=0}return false}
  if(mode==='landing'){transfer(landingFrom-time/1.15);if(travel===0){exits++;cancel();return true}}
  return false
 }
 function inspect(raw=false){const active=mode!=='idle';const p=target(),inv=pivot.getWorldMatrix().clone().invert();let robeMin=Infinity,shoeMin=Infinity,handDistances=[],finite=true;
  if(active)for(const o of parts){if(!/Robe|Shoe|Hand/.test(o.name))continue;const a=o.mesh.getPositionData(true,false),w=o.mesh.computeWorldMatrix(true),center=V(0,0,0);for(let i=0;i<a.length;i+=3){const q=B.Vector3.TransformCoordinates(B.Vector3.TransformCoordinates(V(a[i],a[i+1],a[i+2]),w),inv);finite=finite&&Number.isFinite(q.x+q.y+q.z);if(o.name==='Robe')robeMin=Math.min(robeMin,q.y-(-L+TOP));if(o.name==='Shoe')shoeMin=Math.min(shoeMin,q.z);center.addInPlace(q)}if(o.name==='Hand'){center.scaleInPlace(3/a.length);handDistances.push(Math.hypot(Math.abs(center.x)-ROPE,center.z))}}
  return {mode,active,theta,phase,time,blend,travel,calmEnabled,settleRideTime,settleFromPhase,site:[X,Z],anchor:anchor?.slice()||null,seatTarget:p.asArray(),rider:player.position.asArray(),riderRotation:player.rotation.asArray(),contact:active?robeMin:null,shoeForward:active?shoeMin:null,handDistances,finite,rides,exits,disposed,art:disposed?null:actualGeometry(inv,raw===true),meshes:disposed?0:meshes.length,triangles:disposed?0:meshes.reduce((n,m)=>n+m.getTotalIndices()/3,0)}
 }
 function dispose(){if(disposed)return;cancel();disposed=true;for(const q of meshes)q.dispose(false,false);pivot.dispose();for(const m of materials)m.dispose()}
 const TAU=2*Math.PI;return {meshes,blocked,near,start,leave,cancel,update,inspect,dispose,get active(){return mode!=='idle'},get mode(){return mode},get soundPhase(){return phase}}
}
