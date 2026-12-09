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
 const changes={'Torso':[0,-.10,0,0,0,0],'Head':[0,0,0,-.035,0,0],'Shoulder.L':[-.08,.12,-.035,0,0,0],'Shoulder.R':[.08,.12,-.035,0,0,0],'Foot.L':[0,-.12,.40,0,0,0],'Foot.R':[0,-.12,.40,0,0,0]};
 let mode='idle',theta=0,phase=0,time=0,blend=0,anchor=null,anchorYaw=0,from=null,fromYaw=0,disposed=false,rides=0,exits=0;
 const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
 const angleDelta=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
 function localPose(a){for(const n of names){const d=changes[n],b=bones[n];b.setPosition(rest[n].add(V(d[0]*a,d[1]*a,d[2]*a)),B.Space.LOCAL);b.setRotation(V(d[3]*a,d[4]*a,d[5]*a),B.Space.LOCAL)}sk.prepare(true);blend=a}
 function target(){pivot.computeWorldMatrix(true);return B.Vector3.TransformCoordinates(V(0,-L+TOP-HEM,0),pivot.getWorldMatrix())}
 function place(a,p,yaw){const t=target();player.position.copyFrom(B.Vector3.Lerp(p,t,a));player.rotation.set(theta*a,yaw+angleDelta(yaw,0)*a,0);localPose(a)}
 function blocked(x,z){return Math.abs(x-X)<.96&&Math.abs(z-Z)<.76}
 function near(p){return Math.hypot(p[0]-X,p[1]-Z)<1.55&&!blocked(...p)}
 function start(p,yaw){if(disposed||mode!=='idle'||!near(p))return false;anchor=[...p];anchorYaw=yaw;from=player.position.clone();fromYaw=yaw;time=phase=theta=0;pivot.rotation.x=0;rig.reset();mode='boarding';rides++;return true}
 function leave(){if(mode==='boarding'||mode==='riding'){mode='settling';time=0;return true}return false}
 function cancel(){mode='idle';theta=phase=time=blend=0;pivot.rotation.x=0;anchor=null;player.rotation.x=0;rig.reset()}
 function update(dt,paused){if(disposed||mode==='idle'||paused)return false;time+=dt;
  if(mode==='boarding'){const a=ease(time/.60);place(a,from,fromYaw);if(a===1){mode='riding';time=0}return false}
  if(mode==='riding'){if(!reduced)phase+=dt*TAU/3.8;theta=reduced?0:.22*Math.sin(phase)*ease(time/1.4);pivot.rotation.x=theta;place(1,from,fromYaw);return false}
  if(mode==='settling'){theta*=Math.exp(-5*dt);pivot.rotation.x=theta;place(1,from,fromYaw);if(Math.abs(theta)<.004){theta=0;pivot.rotation.x=0;mode='landing';time=0}return false}
  if(mode==='landing'){const a=1-ease(time/.62);place(a,from,anchorYaw);if(a===0){exits++;cancel();return true}}
  return false
 }
 function inspect(){const active=mode!=='idle';const p=target(),inv=pivot.getWorldMatrix().clone().invert();let robeMin=Infinity,shoeMin=Infinity,handDistances=[],finite=true;
  if(active)for(const o of parts){if(!/Robe|Shoe|Hand/.test(o.name))continue;const a=o.mesh.getPositionData(true,false),w=o.mesh.computeWorldMatrix(true),center=V(0,0,0);for(let i=0;i<a.length;i+=3){const q=B.Vector3.TransformCoordinates(B.Vector3.TransformCoordinates(V(a[i],a[i+1],a[i+2]),w),inv);finite=finite&&Number.isFinite(q.x+q.y+q.z);if(o.name==='Robe')robeMin=Math.min(robeMin,q.y-(-L+TOP));if(o.name==='Shoe')shoeMin=Math.min(shoeMin,q.z);center.addInPlace(q)}if(o.name==='Hand'){center.scaleInPlace(3/a.length);handDistances.push(Math.hypot(Math.abs(center.x)-ROPE,center.z))}}
  return {mode,active,theta,phase,time,blend,site:[X,Z],anchor:anchor?.slice()||null,seatTarget:p.asArray(),rider:player.position.asArray(),riderRotation:player.rotation.asArray(),contact:active?robeMin:null,shoeForward:active?shoeMin:null,handDistances,finite,rides,exits,disposed,meshes:disposed?0:meshes.length,triangles:disposed?0:meshes.reduce((n,m)=>n+m.getTotalIndices()/3,0)}
 }
 function dispose(){if(disposed)return;cancel();disposed=true;for(const q of meshes)q.dispose(false,false);pivot.dispose();for(const m of materials)m.dispose()}
 const TAU=2*Math.PI;return {meshes,blocked,near,start,leave,cancel,update,inspect,dispose,get active(){return mode!=='idle'},get mode(){return mode}}
}
