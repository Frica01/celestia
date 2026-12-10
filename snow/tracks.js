/* Original CELESTIA snow footprints. One fixed mesh, no external resources.
   Decorative, never modifies terrain, collision, sound, rig or player state. */
'use strict';
function createSnowTracks(B,scene,walkable,height=()=>0){
 const softFadeEnabled=new URLSearchParams(window.location.search).get('trackFade')!=='0';
 const CAP=64,LIFE=18,HOLD=5,outline=[[-.043,-.108],[.043,-.108],[.064,-.064],[.072,.035],[.065,.105],[.037,.133],[-.037,.133],[-.065,.105],[-.072,.035],[-.064,-.064]],N=outline.length+1,positions=new Float32Array(CAP*N*3),colors=new Float32Array(CAP*N*4),normals=new Float32Array(CAP*N*3),indices=[],slots=Array.from({length:CAP},()=>null);
 let next=0,total=0,rejected=0,recycled=0,expired=0,time=0,disposed=false,prevStance=null,last=[null,null],active=0,enabled=true;
 const mesh=new B.Mesh('SNOW_footprint_pool',scene),material=new B.StandardMaterial('SNOW_footprint_tint',scene);
 material.diffuseColor=new B.Color3(.40,.51,.60);material.emissiveColor=new B.Color3(.018,.025,.035);material.specularColor=new B.Color3(0,0,0);material.backFaceCulling=false;material.transparencyMode=B.Material.MATERIAL_ALPHABLEND;material.disableDepthWrite=true;
 mesh.material=material;mesh.hasVertexAlpha=true;mesh.useVertexColors=true;mesh.isPickable=false;mesh.alwaysSelectAsActiveMesh=true;mesh.receiveShadows=true;
 function geometry(i,x,z,a){const c=Math.cos(a),s=Math.sin(a),o=i*N*3;positions[o]=x;positions[o+1]=height(x,z)+.019;positions[o+2]=z;for(let j=0;j<outline.length;j++){const [u,v]=outline[j],k=o+(j+1)*3;positions[k]=x+u*c+v*s;positions[k+2]=z-u*s+v*c;positions[k+1]=height(positions[k],positions[k+2])+.019}}
 for(let i=0;i<CAP;i++){geometry(i,0,0,0);for(let j=0;j<N;j++){const k=(i*N+j)*3,n=(i*N+j)*4;normals[k+1]=1;colors[n]=colors[n+1]=colors[n+2]=1;}for(let j=0;j<outline.length;j++)indices.push(i*N,i*N+1+j,i*N+1+(j+1)%outline.length)}
 const data=new B.VertexData();data.positions=positions;data.normals=normals;data.colors=colors;data.indices=indices;data.applyToMesh(mesh,true);mesh.setEnabled(false);
 function safe(x,z,a){const c=Math.cos(a),s=Math.sin(a);return walkable(x,z)&&outline.every(([u,v])=>walkable(x+u*c+v*s,z-u*s+v*c))}
 function stamp(x,z,a,side){if(!safe(x,z,a)){rejected++;return}if(last[side]&&Math.hypot(x-last[side][0],z-last[side][1])<.19)return;
  const i=next;next=(next+1)%CAP;if(slots[i])recycled++;slots[i]={x,z,a,side,born:time,y:height(x,z)};geometry(i,x,z,a);last[side]=[x,z];total++;mesh.updateVerticesData(B.VertexBuffer.PositionKind,positions,false,false);}
 function alphaAt(age){const u=Math.max(0,Math.min(1,(age-HOLD)/(LIFE-HOLD))),ease=x=>x*x*(3-2*x);if(!softFadeEnabled){const a=.70*(1-u)*(1-u);return [a,.62*a]}return [.70*(1-ease(u)),.70*.62*(1-ease(Math.min(1,u*1.38)))]}
 function render(){active=0;for(let i=0;i<CAP;i++){let q=slots[i];if(q&&time-q.born>=LIFE){slots[i]=null;q=null;expired++}if(q)active++;const [center,edge]=alphaAt(q?time-q.born:LIFE);for(let j=0;j<N;j++)colors[(i*N+j)*4+3]=j===0?center:edge}
  mesh.setEnabled(enabled&&active>0);mesh.updateVerticesData(B.VertexBuffer.ColorKind,colors,false,false);}
 function update(dt,pos,yaw,rig,moving,paused,quiet){if(disposed)return;if(paused){prevStance=null;return}time+=dt;const st=[!!rig.stanceL,!!rig.stanceR];
  if(enabled&&moving&&!quiet&&rig.blend>.22){for(let i=0;i<2;i++)if(st[i]&&(!prevStance||!prevStance[i])){const u=i===0?-.13:.13,v=.06+(i===0?rig.footL?.[0]:rig.footR?.[0]||0),c=Math.cos(yaw),s=Math.sin(yaw);if(Number.isFinite(v))stamp(pos[0]+u*c+v*s,pos[1]-u*s+v*c,yaw,i)}}
  prevStance=moving&&!quiet?st:null;render();}
 function reset(){slots.fill(null);next=total=rejected=recycled=expired=time=active=0;last=[null,null];prevStance=null;render()}
 function toggle(){enabled=!enabled;reset();return enabled}
 function inspect(){return {enabled,softFadeEnabled,capacity:CAP,life:LIFE,hold:HOLD,active,total,rejected,recycled,expired,time,meshCount:disposed?0:1,triangles:disposed?0:mesh.getTotalIndices()/3,disposed,finite:positions.every(Number.isFinite)&&colors.every(Number.isFinite),visible:!disposed&&mesh.isEnabled(),prints:slots.flatMap((q,i)=>q?[{...q,slot:i,age:time-q.born,alpha:alphaAt(time-q.born)[0],edgeAlpha:alphaAt(time-q.born)[1],safe:safe(q.x,q.z,q.a),contactError:Math.max(...Array.from({length:N},(_,j)=>{const k=(i*N+j)*3;return Math.abs(positions[k+1]-.019-height(positions[k],positions[k+2]))}))}]:[])}}
 function dispose(){if(disposed)return;disposed=true;slots.fill(null);active=0;mesh.dispose(false,false);material.dispose()}
 return {update,reset,toggle,inspect,dispose}
}
