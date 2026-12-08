// Original toy meshes, shared skeleton. Root motion remains owned by MINI III controller.
function createMiniRig(scene,parts,player){
 const B=BABYLON,V=B.Vector3,M=B.Matrix,S=B.Space.LOCAL,K=B.VertexBuffer;
 const skeleton=new B.Skeleton('Mini Taoist / articulated toy rig','mini4-rig',scene);
 const joints=[],rest=[];
 function joint(name,parent,x,y,z){const t=new V(x,y,z);const bone=new B.Bone(name,skeleton,parent===null?null:joints[parent],M.Translation(x,y,z));joints.push(bone);rest.push(t);return joints.length-1;}
 joint('Root',null,0,0,0);joint('Torso',0,0,.42,0);joint('Head',1,0,.30,0);
 joint('Shoulder.L',1,-.31,.25,0);joint('Shoulder.R',1,.31,.25,0);
 joint('Foot.L',0,-.13,.095,.06);joint('Foot.R',0,.13,.095,.06);
 const records=[];
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 for(const o of parts){const m=o.mesh,src=m.getVerticesData(K.PositionKind);const n=src.length/3,indices=new Float32Array(n*4),weights=new Float32Array(n*4);let avg=0;for(let i=0;i<src.length;i+=3)avg+=src[i];avg/=n;
  let bone=/Head|Hair cap|Top knot|Golden hair pin|Eye/.test(o.name)?2:/Sleeve|Hand/.test(o.name)?(avg<0?3:4):/Shoe/.test(o.name)?(avg<0?5:6):1;
  for(let i=0;i<n;i++){let k=i*4;if(o.name==='Robe'){let w=clamp((src[i*3+1]-.18)/.34,0,1);w=w*w*(3-2*w);indices[k]=0;indices[k+1]=1;weights[k]=1-w;weights[k+1]=w;}else{indices[k]=bone;weights[k]=1;}}
  m.setVerticesData(K.MatricesIndicesKind,indices,false,4);m.setVerticesData(K.MatricesWeightsKind,weights,false,4);m.numBoneInfluencers=o.name==='Robe'?2:1;m.skeleton=skeleton;
  records.push({name:o.name,mesh:m,src:Array.from(src),indices,weights,bone});
 }
 function set(i,x=0,y=0,z=0,rx=0,ry=0,rz=0){joints[i].setPosition(rest[i].add(new V(x,y,z)),S);joints[i].setRotation(new V(rx,ry,rz),S);}
 function neutral(){for(let i=0;i<joints.length;i++)set(i);skeleton.prepare(true);}
 neutral();
 let bindError=0,weightsError=0,vertices=0;
 for(const r of records){const p=r.mesh.getPositionData(true,false);for(let i=0;i<p.length;i++)bindError=Math.max(bindError,Math.abs(p[i]-r.src[i]));for(let i=0;i<r.weights.length;i+=4){vertices++;weightsError=Math.max(weightsError,Math.abs(r.weights[i]+r.weights[i+1]+r.weights[i+2]+r.weights[i+3]-1));}}
 if(bindError>1e-5||weightsError>1e-6)throw Error('rig bind mismatch '+bindError+' '+weightsError);
 let phase=0,blend=0,mode='B',last={};
 // Short toy gait: bounded shoe travel keeps the feet overlapping the robe; stride is deliberately shorter visually than root travel.
 const stride=1.05,stance=.60;
 function foot(p){p=(p%1+1)%1;if(p<stance)return {z:.175-.35*p/stance,y:0,stance:true};let t=(p-stance)/(1-stance);return {z:-.175+.35*(t*t*(3-2*t)),y:.065*Math.sin(Math.PI*t),stance:false};}
 function pose(dt,distance,clock,active,ground=null){if(mode==='A'){neutral();last={phase,blend:0,mode,footL:[0,0],footR:[0,0]};return;}
  const target=active?clamp(distance/Math.max(dt,1e-6)/1.2,0,1):0;blend+=(target-blend)*(1-Math.exp(-18*dt));if(distance>0)phase=(phase+distance/stride)%1;
  if(!active&&blend<.002){blend=0;phase=0;}
  const p=phase*Math.PI*2,fl=foot(phase),fr=foot(phase+.5),swing=Math.cos(p),breath=Math.sin(clock*2.4)*.012*(1-blend);
  set(0);set(1,0,.013*blend*(1-Math.cos(2*p))*.5+breath,0,-.055*blend,0,.035*swing*blend);set(2,0,0,0,.035*blend,0,-.022*swing*blend);
  // Opposing arm motion; rigid hands follow their sleeve via the same shoulder bone.
  set(3,0,0,0,.34*swing*blend+.018*Math.sin(clock*2),0,-.045);set(4,0,0,0,-.34*swing*blend-.018*Math.sin(clock*2),0,.045);
  // Local stair-only sole compensation: compare actual original shoe footprint to the root tread.
  const rootGround=ground?ground(player.position.x,player.position.z):0,world=ground?player.computeWorldMatrix(true):null;
  function correction(bone,dz){if(!ground)return 0;let highest=-Infinity;for(const rec of records.filter(r=>r.bone===bone)){let low=Infinity;for(let i=1;i<rec.src.length;i+=3)low=Math.min(low,rec.src[i]);for(let i=0;i<rec.src.length;i+=3){if(rec.src[i+1]>low+.012)continue;const p=V.TransformCoordinates(new V(rec.src[i],0,rec.src[i+2]+dz),world);highest=Math.max(highest,ground(p.x,p.z))}}return Number.isFinite(highest)?clamp(highest-rootGround,-.12,.12):0}
  const cl=correction(5,fl.z*blend),cr=correction(6,fr.z*blend);set(5,0,fl.y*blend+cl,fl.z*blend);set(6,0,fr.y*blend+cr,fr.z*blend);skeleton.prepare(true);
  last={phase,blend,mode,footL:[fl.z*blend,fl.y*blend+cl],footR:[fr.z*blend,fr.y*blend+cr],stairCorrection:[cl,cr],stanceL:fl.stance,stanceR:fr.stance};
 }
 function reset(){phase=0;blend=0;neutral();}
 function setMode(m){mode=m==='A'?'A':'B';reset();}
 function inspect(){skeleton.prepare(true);const out=[];for(const r of records){const p=r.mesh.getPositionData(true,false);let error=0,minY=Infinity;for(let i=0;i<p.length;i++){error=Math.max(error,Math.abs(p[i]-r.src[i]));if(i%3===1)minY=Math.min(minY,p[i]);}out.push({name:r.name,bone:r.bone,displacement:error,minY,finite:p.every(Number.isFinite)});}return {bones:joints.map((b,i)=>({name:b.name,parent:b.parent?.name??null,rest:rest[i].asArray()})),bindError,weightsError,vertices,parts:out,pose:last};}
 return {pose,reset,setMode,inspect,get mode(){return mode},get state(){return last}};
}
